---
title: "Embedding Typst Expressions in Markdown"
description: "How Typst code blocks are transformed into self-contained vector SVGs during the Astro SSG build."
pubDate: 2026-10-23
tags: ["Typst", "SVG", "Math"]
---

[Typst](https://typst.app/) is a modern markup-based typesetting system designed to be powerful, fast, and intuitive.

Through a custom Astro build-time plugin, any code block tagged with `typst` is passed directly to the local Typst compiler and transformed into an inline SVG.

### Typst Summation Formula

Here is a summation equation authored using Typst syntax:

```typst
$ sum_(k=1)^n k^2 = (n(n+1)(2n+1)) / 6 $
```

### Typst Matrix Equation

Typst makes writing matrices and linear algebra clean and readable:

```typst
$ mat(
  1, 2, 3;
  0, 1, 4;
  5, 6, 0;
) $
```

### Typst Integrals & Fractions

Another example featuring definite integration and fractional powers:

```typst
$ F(x) = integral_0^x (1 + t^2)^(1/2) dif t $
```

The output is vector SVG with no client-side runtime dependency, sharp at any display resolution.
