# `tstr/list-item-children`

Require the children of `<ul>` and `<ol>` to be `<li>`, in every branch of an item component.

| Linter | Supported |
| ------ | --------- |
| oxlint | ✅ |
| ESLint | ✅ |
| Type-aware | No |

## Why

Screen readers announce a list with its number of items, and count only `<li>`. A link, a divider or a decorative `<span>` directly in the list is invalid HTML and falls out of that count. It looks the same on screen, so nobody notices when a change drops the `<li>`, least of all when only one branch of the component loses it.

## ❌ Incorrect

```tsx
<ol>
  <span className="line" />
  {steps.map((step) => <li key={step}>{step}</li>)}
</ol>;

function ProjectItem({ project }: Props) {
  if (project.href === undefined) return <li>{project.name}</li>;
  return <a href={project.href}>{project.name}</a>;
}
```

## ✅ Correct

```tsx
<div>
  <span className="line" />
  <ol>
    {steps.map((step) => <li key={step}>{step}</li>)}
  </ol>
</div>;

function ProjectItem({ project }: Props) {
  if (project.href === undefined) return <li>{project.name}</li>;
  return (
    <li>
      <a href={project.href}>{project.name}</a>
    </li>
  );
}
```

## Details

The rule reports two things:

- An element that isn't `<li>`, `<script>` or `<template>` directly in a list, also behind a condition, in a fragment, or returned by an inline `.map` or `.flatMap` callback.
- An element that a component returns while another of its branches returns `<li>`.

An element in the `render` prop takes the place of the component, so `<Column render={<ul />}>` is a list and `<Item render={<li />}>` an item. `m.li` and `motion.li` count as `<li>`.

The rule reads one file at a time. Another component in a list, like `<ProjectItem />`, is not reported, because it may render its own `<li>`. In a `render` prop, components named `*Link` or `*Button` are reported, since they never do.

The rule has no options. The `explicit-behavior` preset turns it on.
