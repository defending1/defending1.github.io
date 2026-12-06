---
title: "Pre-rendering LaTeX Mathematics at Build Time"
description: "A showcase of mathematical notation rendered with remark-math and KaTeX into pure HTML and CSS."
pubDate: 2026-10-24
tags: ["LaTeX", "Math", "KaTeX"]
---

Technical writing frequently demands precise mathematical notation. Traditionally, websites load heavy client-side JavaScript engines like MathJax, which delay rendering and cause layout shifts.

In this architecture, formulas are pre-compiled into static HTML and CSS structures at build time via KaTeX. When you load this page, equations are already rendered.

### Inline Equations

Euler's elegant identity connects five fundamental mathematical constants: $e^{i\pi} + 1 = 0$.

Similarly, the energy-momentum relation in special relativity is expressed as $E^2 = (pc)^2 + (m_0 c^2)^2$.

### Display Equations

The celebrated Gaussian integral:

$$
\int_{-\infty}^{\infty} e^{-x^2} \, dx = \sqrt{\pi}
$$

The definition of the Riemann zeta function for $\Re(s) > 1$:

$$
\zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^s} = \prod_{p \text{ prime}} \frac{1}{1 - p^{-s}}
$$

### Matrix Equations

We can also express transformations and state matrices cleanly:

$$
\begin{pmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{pmatrix}
\begin{pmatrix}
x \\
y
\end{pmatrix}
=
\begin{pmatrix}
x' \\
y'
\end{pmatrix}
$$

Notice that all equations scale crisply with page zoom and integrate seamlessly with both light and dark themes.
