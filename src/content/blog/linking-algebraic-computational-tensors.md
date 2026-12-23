---
title: "Linking Algebraic Tensors and Computational Tensors"
description: "How bases turn tensors into arrays, how unfoldings group their factors, and why contraction becomes matrix multiplication."
pubDate: 2026-12-21
tags: [
  "Tensors",
  "Multilinear Algebra",
  "Scientific Computing",
  "Linear Algebra",
]
---

> _Note:_ This post adapts the opening of Chapter 1 of my Bachelor's thesis,
> with an added section on tensor contractions. The emphasis is on intuition
> rather than formal proofs.

A vector is not a column of numbers. Choose a basis, though, and a column tells
you everything about it. A tensor is no different, except that there is a basis
to choose in each of its factor spaces. The result is not a column but a grid.

There are two more steps between the algebra and the computation. We have to
decide how to lay that grid out in memory, and we have to decide which
directions to group or pair when we operate on it. These are different
decisions: _choosing bases gives us entries, choosing strides gives those
entries addresses, and choosing a contraction tells us which indices disappear._

## 1. A tensor and its coordinate grid

Let $A$, $B$, and $C$ be finite-dimensional vector spaces over
$\mathbb{K}=\mathbb{R}$ or $\mathbb{C}$. One way to understand a tensor
$T\in A\otimes B\otimes C$ is to ask how we can _probe_ it. Give it one linear
functional from each factor's dual space, and it returns a scalar:

$$
T:A^*\times B^*\times C^*\longrightarrow\mathbb{K}.
$$

The result depends linearly on each probe when the other two are fixed. For a
_pure tensor_ $a\otimes b\otimes c$, the probes act independently:

$$
(a\otimes b\otimes c)(\alpha,\beta,\gamma)
=\alpha(a)\,\beta(b)\,\gamma(c).
$$

Think of a pure tensor as a separable pattern. In a grayscale video, for
instance, it could describe a fixed image whose brightness changes from frame to
frame, with the image itself given by the product of a vertical profile and a
horizontal one. All three directions can vary, but each has its own profile. A
general tensor is a sum of such patterns.

Now choose bases $(e_i)$, $(g_j)$, and $(h_k)$ in the three factors. The
corresponding dual basis functionals are coordinate probes: $e_i^*$ picks out
the $i$-th coefficient of a vector in $A$, and similarly for the other factors.
Applying three such probes picks out one entry of $T$:

$$
T_{ijk}=T(e_i^*,g_j^*,h_k^*),
\qquad
T=\sum_{i,j,k}T_{ijk}\,e_i\otimes g_j\otimes h_k.
$$

The array is the record of all these measurements. Change the bases and you
change the grid of numbers, not the tensor it describes.

The same picture works for any number of factors. An _order-$d$ tensor_ has $d$
modes, one per factor. A pure tensor has entries
$a^{(1)}_{i_1}\cdots a^{(d)}_{i_d}$. With two factors, this is the familiar
outer product $ab^\top$. Even over $\mathbb{C}$, there's no conjugation here:
the tensor product is bilinear.

## 2. Laying out the grid, then unfolding it

Imagine the coordinate grid as a stack of sheets. We can number the entries by
walking down each column first or across each row first. For a dense, contiguous
array of shape $m\times n\times p$, those two walks give the following one-based
positions:

$$
\begin{aligned}
\text{column-major:}\quad & i+m(j-1)+mn(k-1),\\
\text{row-major:}\quad & k+p(j-1)+pn(i-1).
\end{aligned}
$$

The _stride_ of an axis is the number of positions we jump when we take one step
along it. Neither walk changes the meaning of $T_{ijk}$; it only changes where
we find it.

Write $\operatorname{vec}(T)$ for the list of entries in column-major order. A
_reshape_ in that order keeps the list and changes where we draw the boundaries
between rows, columns, and sheets. If the strides are compatible, this is just a
change of metadata. A transposed or sliced array may instead need a copy.

### Unfolding means grouping factors

A _fiber_ is a line through the grid: hold every index fixed except one. A
_slice_ is a sheet: let two indices vary. The _mode-$k$ unfolding_ $T_{(k)}$
takes every fiber in direction $k$ and puts it into a column of a matrix.

For example, the mode-2 unfolding of an $m\times n\times p$ array has $n$ rows
and $mp$ columns. If $i$ varies fastest among the column labels, then

$$
(T_{(2)})_{j,\,i+m(k-1)}=T_{ijk}.
$$

![An order-3 tensor, its mode unfoldings, and its vectorization.](/assets/tensors/unfoldings.svg)

Algebraically, we have put $B$ on one side and grouped $A$ and $C$ on the other.
The unfolding is the matrix of the map $(A\otimes C)^*\to B$ obtained by probing
the first and third factors and leaving the second alone. Its column space tells
us which directions in $B$ those probes can reveal. For a nonzero pure tensor
$a\otimes b\otimes c$, every probe leaves a multiple of $b$: the unfolding has
rank one.

So an unfolding doesn't just make a tensor easier to store or compute with. It
lets us ask a matrix question about the tensor: _how many independent directions
in one group of factors can the other group see?_

## 3. Contraction: plug one slot into another

A vector belongs to $V$. A functional in $V^*$ knows how to read it.
_Contraction_ plugs the vector into the functional:

$$
v\otimes\alpha\longmapsto\alpha(v).
$$

In coordinates, the connection between the two slots is a shared index:
$\alpha(v)=\sum_k\alpha_kv_k$. Once we have made the connection, neither slot is
exposed in the result. Contract the two slots of an endomorphism in
$V\otimes V^*$ and we get its trace.

The same picture works across two tensors. Suppose $A$ has shape
$I\times J\times K$ and $B$ has shape $K\times L\times M$. Connect the last slot
of $A$ to the first slot of $B$. The shared index becomes internal, while the
four free indices label the output:

$$
C_{ij\ell m}=\sum_{k=1}^K A_{ijk}B_{k\ell m}.
$$

Equal dimensions let us write the sum. What makes it a _coordinate-free pairing_
is that the slots carry $V$ and $V^*$, with coordinates taken in dual bases. Two
copies of $V$ don't come with such a pairing on their own. An inner product
supplies one; over $\mathbb{C}$, this is why the Frobenius inner product
conjugates one array, whereas a plain contraction does not.

Several familiar operations differ only in what we connect:

- _Outer product:_ Connect nothing. Every slot remains free.
- _Matrix multiplication:_ Connect the output of one linear map to the input of
  the next. The intermediate index is summed out.
- _Full pairing:_ Connect every slot to a matching dual slot. Nothing remains
  but a scalar.

The general sum above is already matrix multiplication in disguise. Group
$(i,j)$ into one row index and $(\ell,m)$ into one column index. Then $k$ is
exactly the inner dimension of a matrix product. With several contracted pairs,
group them into one inner index. The recipe is _permute if needed, reshape,
multiply, and reshape back_.

## 4. A mode product changes one factor

Suppose $T$ has shape $m\times n\times p$ and $U$ is an $r\times n$ matrix. The
_mode-2 product_ $Y=T\times_2 U$ applies $U$ in the second direction and leaves
the others alone:

$$
Y_{i\alpha k}=\sum_{j=1}^n U_{\alpha j}T_{ijk}.
$$

On a pure tensor, the operation is easy to see:

$$
(a\otimes b\otimes c)\times_2 U
=a\otimes(Ub)\otimes c.
$$

Every tensor is a sum of pure tensors, so this tells us what the operation does
in general. In the grid picture, $U$ takes each length-$n$ fiber and replaces it
with a length-$r$ fiber. In the unfolding, those fibers are already lined up as
columns, so the entire operation becomes

$$
Y_{(2)}=U T_{(2)}.
$$

There's a useful special case. If $T\in A^*\otimes B^*\otimes C$, we can plug in
vectors $u\in A$ and $v\in B$. The first two slots disappear, leaving a vector
in $C$:

$$
y_k=\sum_{i,j}T_{ijk}u_i v_j
=u^\top T_{:,:,k}v.
$$

Read one way, $T$ is an array of slices, each giving one output coordinate. Read
the other way, it's the _structure tensor_ of a bilinear map $A\times B\to C$.
Its entries record what the map does to pairs of basis vectors; contraction
extends those answers to arbitrary inputs.

## Wrapping up

The grid is a coordinate picture of the tensor, not the tensor itself. An
unfolding redraws that picture to put one group of factors on either side of a
matrix. A contraction does something different: it pairs two slots and removes
them. Once those distinctions are clear, the route from algebra to code is
short: _choose bases to get the entries, group indices to get matrices, and
multiply to perform the pairing._

## References

- Grey Ballard and Tamara G. Kolda, _Tensor Decompositions for Data Science_.
  Cambridge University Press.
- J. M. Landsberg, _Tensors: Geometry and Applications_. American Mathematical
  Society.
