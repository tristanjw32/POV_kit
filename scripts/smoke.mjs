#!/usr/bin/env node
/**
 * Walk every view in the active POV and render it, without a browser.
 *
 *   npm run smoke
 *
 * The validator checks the manifest. This checks that the manifest actually
 * renders — a field of the wrong shape passes validation and then throws, or
 * worse, renders an empty panel that nobody notices until it is on a screen in
 * front of a client.
 *
 * Vite's SSR loader is used rather than a headless browser: it handles JSX and
 * import.meta.glob, needs no extra dependency, and runs in about a second.
 * Charts render as empty containers under SSR — that is expected and is not what
 * this is looking for. It is looking for throws and for suspiciously empty pages.
 */
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
// React is CommonJS. Import it natively — Vite externalises node_modules for SSR,
// so the app's own `import React` resolves to this same instance.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const C = {
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

/** Below this many characters of markup, a page is almost certainly not rendering. */
const THIN_PAGE = 400;

const vite = await createServer({
  root,
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
});

let failed = false;

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
  const { useStore } = await vite.ssrLoadModule('/src/store.js');
  const { buildNav } = await vite.ssrLoadModule('/src/lib/nav.js');
  const { pov } = await vite.ssrLoadModule('/src/lib/pov.js');

  const views = buildNav().flatMap((g) => g.items.map((i) => ({ ...i, act: g.act })));

  console.log(`\n${C.bold(pov.meta.id)} ${C.dim(`— ${views.length} views`)}\n`);

  // Under SSR, React reads useSyncExternalStore's *server* snapshot, and zustand v5
  // serves that from getInitialState() — so setState alone leaves every page
  // rendering the first view. Reassigning the hook's getInitialState does not help
  // either: the hook carries a copy of the api methods, while the internals call
  // the original. Mutating the initial-state object itself is what the render
  // actually reads. Confined to this harness; the app never does this.
  const ssrState = useStore.getInitialState();

  for (const v of views) {
    useStore.setState({ activeView: v.id });
    ssrState.activeView = v.id;
    try {
      const html = renderToStaticMarkup(React.createElement(App));
      // The chrome (header + sidebar) renders on every page, so measure the main
      // element only — otherwise an entirely blank page still looks substantial.
      const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/)?.[1] ?? '';
      const thin = main.length < THIN_PAGE;
      const unknown = main.includes('No renderer for view');

      if (unknown) {
        failed = true;
        console.log(`  ${C.red('✗')} ${C.bold(v.id.padEnd(12))} ${C.dim(`act ${v.act}`)}  no renderer for this kind`);
      } else if (thin) {
        console.log(`  ${C.yellow('!')} ${C.bold(v.id.padEnd(12))} ${C.dim(`act ${v.act}`)}  ${C.yellow(`only ${main.length} chars of markup — check it is not empty`)}`);
      } else {
        console.log(`  ${C.green('✓')} ${C.bold(v.id.padEnd(12))} ${C.dim(`act ${v.act}`)}  ${C.dim(`${main.length} chars`)}`);
      }
    } catch (err) {
      failed = true;
      console.log(`  ${C.red('✗')} ${C.bold(v.id.padEnd(12))} ${C.dim(`act ${v.act}`)}  ${C.red(err.message)}`);
      if (process.env.SMOKE_TRACE) console.log(C.dim(err.stack));
    }
  }

  // The value model is the one place the manifest ships executable code. A compute
  // function that throws on the defaults takes the whole page down.
  console.log('');
  for (const [i, o] of (pov.move.valueModel.outputs ?? []).entries()) {
    const inputs = Object.fromEntries(pov.move.valueModel.inputs.map((x) => [x.id, x.value]));
    try {
      const result = o.compute(inputs);
      if (typeof result !== 'number' || Number.isNaN(result)) {
        failed = true;
        console.log(`  ${C.red('✗')} valueModel.outputs[${i}] ${C.dim(o.label)}  returned ${C.red(String(result))}`);
      } else {
        console.log(`  ${C.green('✓')} valueModel.outputs[${i}] ${C.dim(o.label)}  ${C.dim(`= ${Math.round(result).toLocaleString()} ${o.unit ?? ''}`)}`);
      }
    } catch (err) {
      failed = true;
      console.log(`  ${C.red('✗')} valueModel.outputs[${i}] ${C.dim(o.label)}  ${C.red(err.message)}`);
    }
  }
} finally {
  await vite.close();
}

console.log(failed ? C.red('\n✗ smoke failed\n') : C.green('\n✓ every view rendered\n'));
process.exit(failed ? 1 : 0);
