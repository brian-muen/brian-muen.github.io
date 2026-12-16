// MAT 320 proof moves, distilled from the final review problems and the course solutions.
// Math is LaTeX inside \( \) (inline) or $$ $$ (display); rendered with KaTeX at build time.

export type Move = {
  id: string;
  name: string;
  /** When to reach for it: the pattern in the problem that should trigger the move. */
  when: string;
  /** The move itself. */
  how: string;
  /** Where it shows up in the course, kept short. */
  seen?: string;
};

export type Section = {
  id: string;
  title: string;
  blurb: string;
  moves: Move[];
};

export const sections: Section[] = [
  {
    id: 'epsilon',
    title: 'Making an ε appear',
    blurb: 'Most existence proofs are an ε budget: split it, spend it, and show the total stays under ε.',
    moves: [
      {
        id: 'geometric-budget',
        name: 'The ε/2ᵏ budget',
        when: String.raw`Countably many pieces, and each needs its own small error (cover each point, each set, each step).`,
        how: String.raw`Give piece \(k\) the error \(\varepsilon/2^k\). The total is still at most \(\varepsilon\):
$$\sum_{k=1}^\infty \frac{\varepsilon}{2^k}=\varepsilon.$$`,
        seen: String.raw`Countable sets have measure zero: put \(c_k\) in an interval of length \(\varepsilon/2^{k}\). Also Riesz: pick \(n_k\) with \(m(\{\lvert f_{n_k}-f\rvert\ge 1/k\})<2^{-k}\).`,
      },
      {
        id: 'half-half',
        name: 'ε/2 + ε/2, then N = max',
        when: String.raw`Two things must both be small: two terms in a triangle inequality, or two sets in a union.`,
        how: String.raw`Make each \(<\varepsilon/2\) with its own \(N_1, N_2\), and take \(N=\max\{N_1,N_2\}\). With \(k\) pieces, use \(\varepsilon/k\).`,
        seen: String.raw`\(f_n^2\to f^2\) in measure; Egoroff ⇒ Lusin (\(\varepsilon/2\) for the closed set, \(\varepsilon/2\) for the uniform part).`,
      },
      {
        id: 'inf-approx',
        name: 'Use the inf/sup definition',
        when: String.raw`The thing is defined as an infimum or supremum: outer measure, \(\operatorname{dist}(h,M)\), \(\int f=\sup\int\varphi\), \(\sup E\).`,
        how: String.raw`An inf has elements within \(\varepsilon\) of it. Grab one:
$$\exists\text{ cover }\{I_k\}:\ \sum_k\ell(I_k)<m^*(E)+\varepsilon.$$
Then use \(\varepsilon=1/n\) to build a <em>sequence</em> (minimizing sequence, \(O_n\supseteq E\) with \(m^*(O_n)<m^*(E)+\tfrac1n\)) and intersect or take a limit.`,
        seen: String.raw`\(G_\delta\) set \(G=\bigcap_n O_n\supseteq E\) with \(m^*(G)=m^*(E)\); nearest-point theorem (minimizing sequence).`,
      },
      {
        id: 'arbitrary-eps',
        name: '“≤ ε for every ε” means 0',
        when: String.raw`You want an equality or \(=0\) but can only bound things.`,
        how: String.raw`Show \(a\le b+\varepsilon\) for every \(\varepsilon>0\). Then \(a\le b\). For equality, prove \(\le\) both ways. For limits, the same shape is
$$\limsup_n x_n\le L\le\liminf_n x_n\ \Rightarrow\ \lim_n x_n=L.$$`,
        seen: String.raw`DCT proof, \(\int\lvert f_n\rvert\to\int\lvert f\rvert\iff\lVert f_n-f\rVert_1\to0\).`,
      },
      {
        id: 'series-tail',
        name: 'Tails of a convergent series are small',
        when: String.raw`You have \(\sum_n m(E_n)<\infty\) (often from \(m(E)<\infty\) split into disjoint pieces).`,
        how: String.raw`Pick \(N\) with \(\sum_{n>N}m(E_n)<\varepsilon\). Keep the first \(N\) pieces and throw away a set of measure \(<\varepsilon\).`,
        seen: String.raw`Measurable \(f\), finite a.e., is bounded off a set of measure \(<\varepsilon\): use \(E_n=\{n-1\le\lvert f\rvert<n\}\).`,
      },
    ],
  },
  {
    id: 'sets',
    title: 'Building the right set',
    blurb: 'Half of measure theory is writing a set in terms of sets you already control.',
    moves: [
      {
        id: 'disjointify',
        name: 'Disjointify',
        when: String.raw`You need countable additivity but your sets overlap or are nested.`,
        how: String.raw`Peel off the new part each time:
$$F_k=E_k\setminus\bigcup_{j<k}E_j\quad\text{or, if nested,}\quad C_n=A_n\setminus A_{n-1}.$$
Same union, now disjoint, so \(m\big(\bigcup E_k\big)=\sum_k m(F_k)\).`,
        seen: String.raw`Continuity from below (telescoping \(\sum(m(A_i)-m(A_{i-1}))\)); finitely additive + continuous ⇒ countably additive.`,
      },
      {
        id: 'level-sets',
        name: 'Slice by value',
        when: String.raw`A function is unbounded, infinite somewhere, or you need “where is it big?”.`,
        how: String.raw`Use level sets:
$$E_n=\{n-1\le\lvert f\rvert<n\},\qquad\{\lvert f\rvert>m\},\qquad\{\lvert f_n-f\rvert\ge\eta\}.$$
They're measurable (preimages), and disjoint shells add up: \(\int\lvert f\rvert^p\approx\sum_n n^p\,\mu(E_n)\).`,
        seen: String.raw`Review Problem 4 (\(f\in L^p\iff\sum n^p\mu(E_n)<\infty\)); Chebychev.`,
      },
      {
        id: 'good-bad',
        name: 'Split into a good set and a bad set',
        when: String.raw`A bound holds except where something blows up.`,
        how: String.raw`Either a point is bad (\(\lvert g\rvert>m\)) or the bound works there:
$$\{\lvert f_ng-fg\rvert\ge\eta\}\subseteq\{\lvert g\rvert>m\}\cup\{\lvert f_n-f\rvert\ge\eta/m\}.$$
Choose \(m\) so the bad set has measure \(<\varepsilon/2\), then \(N\) for the other.`,
        seen: String.raw`Royden 5.2 #7: \(f_n\to f\) in measure ⇒ \(f_ng\to fg\) in measure.`,
      },
      {
        id: 'null-set',
        name: 'WLOG off a null set',
        when: String.raw`A hypothesis holds only a.e. (convergence a.e., \(f=g\) a.e., finite a.e.).`,
        how: String.raw`Name the bad set, e.g. \(E_0=\{x:f_n(x)\not\to f(x)\}\) with \(m(E_0)=0\), and work on \(E\setminus E_0\). Measurability and integrals don't see null sets:
$$\int_E h\,dm=\int_{E\setminus E_0}h\,dm.$$`,
        seen: String.raw`Start of the DCT proof; “pointwise limit a.e. is measurable”.`,
      },
      {
        id: 'exhaust',
        name: 'Exhaust by finite-measure pieces',
        when: String.raw`A theorem needs \(m(E)<\infty\) (Egoroff, continuity from above, pointwise ⇒ in measure) but \(E\) is big.`,
        how: String.raw`Write \(E=\bigcup_j E\cap[-j,j]\). Apply the theorem on each piece with error \(1/m\), then take countable unions; the leftover has measure zero.`,
        seen: String.raw`Royden 3.3 #31: on any \(E\), a.e. convergence is uniform on each of countably many sets covering \(E\) up to a null set.`,
      },
      {
        id: 'infinitely-often',
        name: '“Infinitely often” is ∩∪',
        when: String.raw`Points that land in infinitely many \(A_k\), or that eventually stay in them.`,
        how: String.raw`Translate quantifiers into set operations: \(\forall\to\bigcap\), \(\exists\to\bigcup\).
$$\limsup_k A_k=\bigcap_{k}\bigcup_{j\ge k}A_j,\qquad \liminf_k A_k=\bigcup_k\bigcap_{j\ge k}A_j.$$
If \(\sum m(A_k)<\infty\), Borel–Cantelli says \(m(\limsup A_k)=0\).`,
        seen: String.raw`Riesz's theorem, Egoroff's proof.`,
      },
      {
        id: 'quantifiers-to-sets',
        name: 'Write {f > c} with countable operations',
        when: String.raw`Proving a set or a limit function is measurable.`,
        how: String.raw`Turn “\(f(x)>c\)” into “for some \(n\), eventually \(f_j(x)>c+1/n\)”:
$$\{f>c\}=\bigcup_{n}\bigcup_{k}\bigcap_{j\ge k}\{f_j>c+\tfrac1n\}.$$
Countable unions and intersections of measurable sets are measurable.`,
        seen: String.raw`Pointwise limits of measurable functions are measurable.`,
      },
      {
        id: 'good-sets',
        name: 'The good-sets principle',
        when: String.raw`Show something holds for every set in \(\sigma(\mathcal C)\) (e.g. all Borel sets) but you can only check it on generators.`,
        how: String.raw`Let \(\mathcal G=\{\text{sets where it works}\}\). Show \(\mathcal G\) is a σ-algebra and \(\mathcal C\subseteq\mathcal G\). Then \(\sigma(\mathcal C)\subseteq\mathcal G\).`,
        seen: String.raw`“Enough to check \(f^{-1}((c,\infty])\)”; continuous ⇒ Borel measurable.`,
      },
    ],
  },
  {
    id: 'integrals',
    title: 'Integral moves',
    blurb: 'Know which theorem to call, and build every integral identity in the same order.',
    moves: [
      {
        id: 'ladder',
        name: 'The ladder: indicators → simple → f ≥ 0 → general',
        when: String.raw`Proving any identity of the form \(\int h\,d\lambda=\ldots\) for all \(h\).`,
        how: String.raw`1) \(h=\chi_A\): it's the definition of the measure.<br>2) Simple: linearity.<br>3) \(h\ge0\): simple \(\varphi_n\uparrow h\) and MCT on both sides.<br>4) General: \(h=h^+-h^-\).`,
        seen: String.raw`Review Problem 1(b): \(\int h\,d\lambda=\sum_j2^{-j}\int h\,d\mu_j\); \(\lambda_f(E)=\int_E f\) is a measure.`,
      },
      {
        id: 'which-theorem',
        name: 'MCT, Fatou or DCT?',
        when: String.raw`You want to swap a limit and an integral.`,
        how: String.raw`<b>Increasing and \(\ge0\)</b> → MCT, equality.<br><b>Only \(\ge0\)</b>, no convergence → Fatou, gives \(\int\liminf\le\liminf\int\).<br><b>\(\lvert f_n\rvert\le g\in L^1\)</b> → DCT, equality.<br>None apply? Expect a counterexample (mass escaping).`,
      },
      {
        id: 'g-plus-minus',
        name: 'Fatou on g ± fₙ',
        when: String.raw`You have a dominating \(g\) (or \(g_n\to g\) with \(\int g_n\to\int g\)) and need equality, not just one inequality.`,
        how: String.raw`\(\lvert f_n\rvert\le g\) means \(g+f_n\ge0\) and \(g-f_n\ge0\). Fatou on each gives
$$\int f\le\liminf\int f_n\quad\text{and}\quad\limsup\int f_n\le\int f.$$`,
        seen: String.raw`Proof of DCT; generalized DCT (Royden 4.4 #32).`,
      },
      {
        id: 'chebychev',
        name: 'Chebychev / Markov',
        when: String.raw`You need a set where \(f\) is big to have small measure, from an integral or norm bound.`,
        how: String.raw`$$\mu(\{\lvert f\rvert\ge t\})\le\frac{1}{t^p}\int\lvert f\rvert^p\,d\mu=\frac{\lVert f\rVert_p^p}{t^p}.$$
Consequences: \(\int f<\infty\Rightarrow f\) finite a.e.; \(\int\lvert f\rvert=0\Rightarrow f=0\) a.e.; \(L^p\) convergence ⇒ convergence in measure (apply to \(f_n-f\)).`,
        seen: String.raw`Review Problem 3; completeness of \(L^p\) (Cauchy in \(L^p\) ⇒ Cauchy in measure).`,
      },
      {
        id: 'nonneg-swap',
        name: 'Nonnegative terms swap freely',
        when: String.raw`Two infinite sums, or a sum and an integral, need to change order.`,
        how: String.raw`If every term is \(\ge0\), the order doesn't matter (Tonelli for counting measure / MCT for series):
$$\sum_j\sum_k a_{jk}=\sum_k\sum_j a_{jk},\qquad\int\sum_n f_n=\sum_n\int f_n.$$
Say “nonnegative” out loud when you use it. That is the justification.`,
        seen: String.raw`Review Problem 1(a): \(\lambda=\sum_j2^{-j}\mu_j\) is countably additive.`,
      },
      {
        id: 'riesz-bridge',
        name: 'Riesz bridge: measure → a.e. along a subsequence',
        when: String.raw`You have convergence in measure (or in \(L^p\)) but your tool needs pointwise a.e. convergence (DCT, Fatou, identifying a limit).`,
        how: String.raw`Pass to a subsequence \(f_{n_k}\to f\) a.e., use the pointwise tool there, then come back to the whole sequence with the next move.`,
        seen: String.raw`\(L^p\) completeness; limit of \(\chi_{A_n}\) is an indicator (Review Problem 15c).`,
      },
      {
        id: 'subsequence',
        name: 'Every subsequence has a good sub-subsequence',
        when: String.raw`You can only prove convergence along subsequences.`,
        how: String.raw`If every subsequence of \((x_n)\) has a further subsequence converging to \(x\), then \(x_n\to x\). Apply it to \(x_n=\int f_n\) or \(\lVert f_n-f\rVert_p\).`,
        seen: String.raw`DCT for convergence in measure; Review Problem 17.`,
      },
    ],
  },
  {
    id: 'inequalities',
    title: 'Inequalities to keep in your pocket',
    blurb: 'Short, and they close most estimates.',
    moves: [
      {
        id: 'triangle',
        name: 'Triangle and reverse triangle',
        when: String.raw`Comparing \(\lvert f_n\rvert\) with \(\lvert f\rvert\), or norms of nearby things.`,
        how: String.raw`$$\big\lvert\lvert a\rvert-\lvert b\rvert\big\rvert\le\lvert a-b\rvert,\qquad \big\lvert\lVert u\rVert-\lVert v\rVert\big\rvert\le\lVert u-v\rVert.$$`,
        seen: String.raw`\(\lVert f_n-f\rVert_1\to0\Rightarrow\int\lvert f_n\rvert\to\int\lvert f\rvert\); nearest-point proof.`,
      },
      {
        id: 'power-bound',
        name: '|a + b|ᵖ ≤ 2ᵖ(|a|ᵖ + |b|ᵖ)',
        when: String.raw`Showing a sum stays in \(L^p\), or bounding \(\lvert f_n-f\rvert^p\) by something integrable.`,
        how: String.raw`\(\lvert a+b\rvert\le2\max\{\lvert a\rvert,\lvert b\rvert\}\), raise to the \(p\). With \(\lvert f_n\rvert,\lvert f\rvert\le g\):
$$\lvert f_n-f\rvert^p\le 2^p\cdot 2g^p\in L^1.$$`,
        seen: String.raw`\(L^p\) is a vector space; DCT in \(L^p\) (Review Problem 17a).`,
      },
      {
        id: 'holder-one',
        name: 'Hölder against 1 (finite measure)',
        when: String.raw`\(\mu(X)<\infty\) and you want to compare \(L^r\) and \(L^p\) norms, \(r<p\).`,
        how: String.raw`Apply Hölder to \(\lvert f\rvert^r\cdot1\) with exponent \(p/r\):
$$\lVert f\rVert_r\le\mu(X)^{\frac1r-\frac1p}\lVert f\rVert_p.$$
So \(L^p\subseteq L^r\) and \(L^p\) convergence ⇒ \(L^r\) convergence. On a probability space, \(\lVert f\rVert_r\le\lVert f\rVert_p\).`,
        seen: String.raw`Review Problem 5. On \(\ell^p\) it flips: \(\ell^p\subseteq\ell^q\) for \(p<q\).`,
      },
      {
        id: 'cs-limits',
        name: 'Cauchy–Schwarz to pass to the limit',
        when: String.raw`Showing a set defined by inner products is closed, or that \(\langle u_n,s\rangle\to\langle u,s\rangle\).`,
        how: String.raw`$$\lvert\langle s,u\rangle-\langle s,u_n\rangle\rvert=\lvert\langle s,u-u_n\rangle\rvert\le\lVert s\rVert\,\lVert u-u_n\rVert\to0.$$`,
        seen: String.raw`\(S^\perp\) is closed (Review Problem 12); \(M_h=\{f:\int fh=0\}\) is closed.`,
      },
      {
        id: 'parallelogram',
        name: 'Parallelogram law: test it or use it',
        when: String.raw`“Is this norm from an inner product?” or you need a minimizing sequence to be Cauchy.`,
        how: String.raw`$$\lVert u+v\rVert^2+\lVert u-v\rVert^2=2\lVert u\rVert^2+2\lVert v\rVert^2.$$
To disprove: plug in two simple vectors (e.g. \(e_1,e_2\) in \(\ell^1\), or \(1\) and \(x\) under the sup norm) and watch it fail.`,
        seen: String.raw`Review Problem 11; nearest-point theorem.`,
      },
      {
        id: 'inner-with-b',
        name: 'Pair with the leftover to kill it',
        when: String.raw`You've written \(v=a+b\) with \(a\in M\), \(b\in M^\perp\) and want \(b=0\).`,
        how: String.raw`Take the inner product with \(b\): \(\langle v,b\rangle=\langle a,b\rangle+\lVert b\rVert^2=\lVert b\rVert^2\). If the left side is \(0\), then \(b=0\).`,
        seen: String.raw`\((S^\perp)^\perp=S\) for closed subspaces (Review Problem 13); uniqueness in the projection theorem.`,
      },
    ],
  },
  {
    id: 'counterexamples',
    title: 'Counterexample bank',
    blurb: 'When a statement smells false, one of these usually breaks it.',
    moves: [
      {
        id: 'escape',
        name: 'Mass escapes to infinity',
        when: String.raw`Infinite measure is allowed. Breaks: pointwise ⇒ in measure, Egoroff, MCT without monotonicity.`,
        how: String.raw`$$\chi_{[n,n+1]}\to0\text{ pointwise},\quad\lVert\cdot\rVert_p=1.\qquad n^{-1/p}\chi_{[0,n]}\to0\text{ uniformly},\quad\lVert\cdot\rVert_p=1.$$`,
        seen: String.raw`Review Problems 8, 9.`,
      },
      {
        id: 'spike',
        name: 'The spike',
        when: String.raw`Finite measure, and you want a.e. or in-measure convergence without \(L^p\) convergence.`,
        how: String.raw`$$v_n=n\,\chi_{[1/n,\,2/n]}\to0\text{ everywhere and in measure, but }\lVert v_n\rVert_1=1.$$
For \(L^p\), use height \(n^{1/p}\) to keep \(\lVert v_n\rVert_p=1\).`,
        seen: String.raw`Review Problem 8(d).`,
      },
      {
        id: 'typewriter',
        name: 'The typewriter',
        when: String.raw`Convergence in measure (or \(L^p\)) that is not a.e. convergence.`,
        how: String.raw`Indicators of \([0,1],[0,\tfrac12],[\tfrac12,1],[0,\tfrac14],\ldots\) sweeping across \([0,1]\): widths \(\to0\), so \(\to0\) in measure and in \(L^p\), yet \(f_n(x)\not\to0\) for every \(x\).`,
      },
      {
        id: 'power',
        name: 'Powers x⁻ᵅ',
        when: String.raw`You need \(f\in L^r\setminus L^p\), or to test integrability.`,
        how: String.raw`$$\int_0^1x^{-a}\,dx<\infty\iff a<1,\qquad \int_1^\infty x^{-a}\,dx<\infty\iff a>1.$$
So \(x^{-\alpha}\in L^p(0,1)\iff\alpha p<1\). Example: \(x^{-1/2}\in L^1(0,1)\setminus L^2(0,1)\).`,
        seen: String.raw`Review Problems 5(c), 7.`,
      },
      {
        id: 'ramp',
        name: 'Steep ramp → step',
        when: String.raw`Showing \(C[0,1]\) is not complete under an integral norm.`,
        how: String.raw`Continuous ramps \(r_n\) rising from 0 to 1 near \(x=\tfrac12\) are Cauchy in \(L^1\) and \(L^2\) but converge to a step. No continuous function equals a step a.e., so there's no limit in \(C[0,1]\).`,
        seen: String.raw`Review Problem 10.`,
      },
      {
        id: 'misc',
        name: 'Quick kills',
        when: String.raw`A one-line counterexample is enough.`,
        how: String.raw`\(\chi_{\mathbb Q}\): \(\lVert\chi_{\mathbb Q}\rVert_p=0\) but \(\ne0\) (only a semi-norm on \(\mathcal L^p\)); not Riemann integrable.<br>\(x^n\) on \([0,1]\): pointwise limit of continuous functions is discontinuous.<br>\(\tfrac{\sin x}{x}\): improper Riemann integral exists but it is not in \(L^1(1,\infty)\).<br>\(A_n=[n,\infty)\): continuity from above fails without \(m(A_1)<\infty\).`,
      },
    ],
  },
];

/** The short list to memorize first. Ids refer to moves above. */
export const essentials = [
  'geometric-budget',
  'half-half',
  'inf-approx',
  'level-sets',
  'null-set',
  'ladder',
  'which-theorem',
  'chebychev',
  'riesz-bridge',
  'holder-one',
];
