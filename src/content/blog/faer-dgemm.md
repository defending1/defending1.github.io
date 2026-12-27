---
title: "Matrix multiplication in Rust: faer vs. MKL dgemm"
description: "A benchmark of faer's matmul against Intel MKL dgemm in Rust, and how the choice of base GEMM affects Strassen's algorithm in sequential and parallel execution."
pubDate: 2026-12-21
tags: [
  "HPC",
  "Matrix Multiplication",
  "Scientific Computing",
  "Linear Algebra",
]
---

How does a native Rust matrix multiplication routine compare with an optimized
vendor library? In our [fast-matmul](https://github.com/defending1/fast-matmul)
project, we compare faer’s `matmul` with Intel MKL’s `dgemm`, called from Rust
through a foreign function interface (FFI). We benchmark both routines on their
own and then use them as the base case for the same implementation of Strassen’s
algorithm, following Benson and Ballard’s framework [1].

We ran the benchmarks on an AMD EPYC 7763 server, multiplying random
$N \times N$ matrices in double precision up to $N = 65{,}536$. We used faer
`0.24` [2] with the `rand` and `nightly` features enabled, and the Rust
toolchain `nightly-2026-06-23`, as recorded in the report. MKL’s `dgemm` [3] was
provided by the cluster’s `intel-oneapi-mkl` module; the report does not specify
the MKL version.

## Comparing the two GEMM routines

In sequential execution, faer reaches high throughput at smaller matrix sizes,
but MKL leads at the largest size tested. At $N = 65{,}536$, MKL achieves
**45.48 effective GFLOPS**, compared with **40.05** for faer. We use _effective
GFLOPS_ throughout: we divide the classical operation count, $2N^3 - N^2$, by
the measured runtime in seconds and by $10^9$. This gives us a common scale even
when Strassen performs fewer operations.

With 16 threads, the ranking depends on the matrix size. At $N = 2{,}048$, faer
achieves **21.24 effective GFLOPS per core**, compared with **14.32** for MKL.
Faer peaks at $N = 4{,}096$, but MKL overtakes it at $N = 8{,}192$. At the
largest size, MKL sustains **18.84 effective GFLOPS per core**, compared with
**13.62** for faer.

<figure class="report-figure">
  <img src="/assets/plots/mkl_faer_comparison.svg" alt="Figure 2: Sequential and parallel performance of MKL dgemm and faer." loading="lazy" />
  <figcaption>Figure 2: Comparison between MKL and faer in sequential and parallel execution. MKL dgemm is shown for both the native C++ and the Rust FFI call.</figcaption>
</figure>

## What changes with Strassen?

Strassen replaces eight block multiplications with seven at each recursive step,
at the expense of more matrix additions. We stop the recursion before the blocks
get too small and hand the remaining products to MKL or faer. The question is
whether the multiplications we save offset the cost of the extra additions and
allocations.

In our tests, Strassen starts to improve on standalone GEMM around $N = 8{,}192$
in sequential execution and around $N = 32{,}768$ in parallel. At
$N = 65{,}536$, two levels of sequential recursion improve throughput by about
**28%** with either backend. With three levels of parallel recursion and
breadth-first scheduling, throughput increases by about **41%** over standalone
MKL and **75%** over standalone faer. Faer gains more relative to its own
baseline, but MKL still gives the higher absolute throughput: **26.48** versus
**23.87 effective GFLOPS per core**.

<figure class="report-figure">
  <img src="/assets/plots/parallel_grid_plot_dgemm.svg" alt="Figure 4a: Parallel Strassen variants against the MKL dgemm base." loading="lazy" />
  <figcaption>4a. Parallel Strassen variants against the MKL dgemm base.</figcaption>
</figure>

<figure class="report-figure">
  <img src="/assets/plots/parallel_grid_plot_faer.svg" alt="Figure 4b: Parallel Strassen variants against the faer base." loading="lazy" />
  <figcaption>4b. Parallel Strassen variants against the faer base.</figcaption>
</figure>

*Figure 4: Parallel performance (normalized per core) of the Strassen variants (DFS, BFS, Hybrid) against each backend's standalone GEMM, across cutoff sizes (top row) and recursion levels (bottom row).*

For a Rust project, faer is worth benchmarking before taking on the linking work
of MKL. In our tests it was easier to integrate and faster at some intermediate
sizes, while MKL had the edge on the largest matrices. With Strassen, the
backend is only part of the decision: when we stop recursing and how we schedule
the subproblems also affect the result.

[Read the full project report](https://github.com/defending1/fast-matmul/blob/master/report/report.pdf) ·
[Source code and benchmarks](https://github.com/defending1/fast-matmul)

## Acknowledgments

The computations were carried out during a semester project supervised by
[Prof. Leonardo Robol](https://web.dm.unipi.it/robol/). We thank the Department
of Mathematics at the University of Pisa for providing access to its
[HPC cluster](https://www.dm.unipi.it/risorse-informatiche/risorse-informatiche-del-dipartimento/cluster-di-calcolo-scientifico/).

## References

1. Austin R. Benson and Grey Ballard. “A Framework for Practical Parallel Fast
   Matrix Multiplication.” _PPoPP_, 2015, pp. 42–53.
2. [faer: linear algebra in Rust](https://docs.rs/faer/0.24/faer/).
3. [Intel oneAPI Math Kernel Library: `cblas_dgemm`](https://www.intel.com/content/www/us/en/docs/onemkl/developer-reference-c/2025-0/cblas-gemm-001.html).
