// title: Foundations of Wave Mechanics
// date: 2026-10-22
// description: A complete standalone document authored in Typst, compiled to vector SVGs and PDF.
// tags: Typst, Physics, Quantum

#set document(title: "Foundations of Wave Mechanics", author: "Alberto Defendi")
#set page(paper: "a4", margin: (x: 2cm, y: 2.5cm))
#set text(font: "New Computer Modern", size: 11pt)
#set par(justify: true)

#align(center)[
  #text(18pt, weight: "bold")[Foundations of Wave Mechanics] \
  #v(0.5em)
  #text(12pt, style: "italic")[Alberto Defendi] \
  #text(10pt, fill: luma(100))[October 2026]
]

#v(1.5em)

= Introduction

Wave mechanics emerged in the early twentieth century as an attempt to describe the dual wave-particle nature of matter. Proposed by Louis de Broglie in 1924, any moving entity with momentum $p$ is accompanied by a matter wave with wavelength:

$ lambda = h / p $

where $h$ is Planck's constant ($approx 6.626 times 10^(-34) "J" dot "s"$).

= The Schrödinger Equation

The non-relativistic time-dependent Schrödinger equation governs the evolution of the quantum state function $Psi(bold(r), t)$:

$ i ℏ (partial Psi) / (partial t) = hat(H) Psi $

Here, the Hamiltonian operator $hat(H)$ in three dimensions is represented by:

$ hat(H) = - (ℏ^2) / (2 m) nabla^2 + V(bold(r), t) $

== Separation of Variables

When the potential $V(bold(r))$ is time-independent, we search for stationary states of the form:

$ Psi(bold(r), t) = psi(bold(r)) e^(-i E t / ℏ) $

This simplifies the relation to the time-independent Schrödinger eigenvalue problem:

$ hat(H) psi(bold(r)) = E psi(bold(r)) $

= Conclusion

This document demonstrates the typesetting capabilities of Typst, rendering complex mathematical notation, structured sections, and document headers into both publication-ready PDFs and responsive vector graphics.
