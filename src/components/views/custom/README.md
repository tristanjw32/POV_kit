# Custom views

Bespoke Act III surfaces, for the cases the seven built-in kinds genuinely can't
carry. Drop a component here and it is picked up automatically — there is no
registration step in `App.jsx`.

```jsx
// src/components/views/custom/CapacityCurve.jsx
export default function CapacityCurve({ view }) {
  return <div>…</div>;
}
```

```js
// povs/<slug>/proof.js
{
  id: 'capacity', label: 'Capacity curve', icon: 'Activity', kind: 'custom',
  heading: '…', sub: '…', questions: ['…'],
  config: { component: 'CapacityCurve' },   // matches the filename
}
```

The component receives the whole `view` object as a prop, `config` included.

## Before you add one

Check the built-ins first — `summary`, `records`, `clusters`, `lineage`,
`interactive`, `compliance`, `modules`. They render straight from `domain.js`,
which means they stay correct as the data changes and they carry the provenance
tags and accent tokens for free. A custom view opts out of all of that.

**The one rule still applies here.** A custom component may own layout, charts
and interaction. It may not own a sentence the client reads — that lives in
`povs/<slug>/`, reaching the component through `view.config`. A paragraph typed
into JSX is the exact thing this kit exists to prevent, and a custom view is the
easiest place to do it by accident.
