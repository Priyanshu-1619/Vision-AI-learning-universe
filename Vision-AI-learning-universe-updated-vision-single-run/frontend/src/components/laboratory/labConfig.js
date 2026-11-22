// Configuration registry for AI Laboratory modules (Phase 4 Upgrade)

export const LAB_DOMAINS = [
  { id: 'ds', domainKey: 'data-science', title: 'Data Science Laboratory' },
  { id: 'ml', domainKey: 'machine-learning', title: 'Machine Learning Laboratory' },
  { id: 'dl', domainKey: 'deep-learning', title: 'Deep Learning Laboratory' },
];

export const LABS = [
  // ── DATA SCIENCE LABORATORY ─────────────────────────────────────────
  {
    id: 'statistics-playground',
    domain: 'data-science',
    category: 'Statistics & Exploration',
    title: 'Statistics Playground (Mean vs Median)',
    icon: '📊',
    badge: 'Descriptive Stats · Outliers',
    description:
      'Interact with live observations, drag an outlier across the continuum, and discover why Mean is sensitive while Median is robust.',
    conceptId: 'mean',
    steps: [
      'Load or enter numerical observations along the scale',
      'Compute Mean (μ), Median (M), Mode, and Interquartile Range (IQR)',
      'Identify Tukey outliers via Q1 - 1.5·IQR and Q3 + 1.5·IQR bounds',
      'Drag the extreme outlier slider and observe diverging central tendencies',
    ],
    math: {
      formulas: [
        'Mean: μ = (1/n) Σ xᵢ',
        'Median: M = x₍ₙ₊₁₎/₂ (odd) or (xₙ/₂ + xₙ/₂₊₁)/2 (even)',
        'Sample Variance: s² = (1/(n-1)) Σ (xᵢ - μ)²',
        'Tukey Outlier: x < Q₁ - 1.5·IQR or x > Q₃ + 1.5·IQR',
      ],
      explanation:
        'Mean minimizes squared Euclidean deviations and gives equal weight to all points, making it highly susceptible to extreme leverage. Median minimizes absolute deviations (L1), ignoring distance magnitudes at the tails.',
    },
  },
  {
    id: 'probability-distributions',
    domain: 'data-science',
    category: 'Probability & Distributions',
    title: 'Probability Distributions & CLT',
    icon: '🎲',
    badge: 'Continuous & Discrete Distributions',
    description:
      'Explore Normal (Gaussian), Binomial, Poisson probability curves, and simulate Central Limit Theorem convergence from non-normal populations.',
    conceptId: 'normal-distribution',
    steps: [
      'Select distribution type (Normal, Binomial, Poisson, or CLT)',
      'Adjust mean, variance, sample size, and trial probability parameters',
      'Compare Probability Density / Mass (PDF/PMF) against Cumulative Distribution (CDF)',
      'Simulate repeated batch sampling to observe Gaussian limit convergence',
    ],
    math: {
      formulas: [
        'Normal PDF: f(x) = (1 / (σ√(2π))) · exp(- (x - μ)² / (2σ²))',
        'Binomial PMF: P(X = k) = (n choose k) · pᵏ · (1-p)ⁿ⁻ᵏ',
        'Poisson PMF: P(X = k) = (λᵏ · e⁻λ) / k!',
        'CLT: √n (X̄ₙ - μ) → N(0, σ²)',
      ],
      explanation:
        'The Central Limit Theorem guarantees that the sum or average of independent random variables tends toward a Gaussian distribution, regardless of the underlying population shape.',
    },
  },
  {
    id: 'correlation-regression',
    domain: 'data-science',
    category: 'Regression & Optimization',
    title: 'Polynomial & Regularized Regression',
    icon: '📉',
    badge: 'Polynomial · Ridge · Lasso · 3D Loss',
    description:
      'Fit polynomial curves of arbitrary degree, diagnose underfitting vs overfitting, compare L1/L2 penalties, and inspect the 3D MSE convex error bowl.',
    conceptId: 'polynomial-regression',
    steps: [
      'Project features into higher-order polynomial space (1 to 6 degrees)',
      'Calculate OLS, Ridge (L2 penalty), or Lasso (L1 penalty) estimates',
      'Inspect vertical residual deviation lines for every observation',
      'Toggle 3D MSE bowl surface to view parameter gradients toward minimum',
    ],
    math: {
      formulas: [
        'OLS: min_w ||y - Xw||²',
        'Ridge (L2): min_w ||y - Xw||² + α ||w||₂²',
        'Lasso (L1): min_w ||y - Xw||² + α ||w||₁',
        'Loss Bowl: MSE(w, b) = (1/n) Σ (wxᵢ + b - yᵢ)²',
      ],
      explanation:
        'High-degree polynomials have high capacity and easily overfit noise. Ridge shrinks coefficients toward zero to reduce variance, while Lasso enforces sparsity by driving non-essential coefficients exactly to zero.',
    },
  },
  {
    id: 'linear-regression',
    domain: 'data-science',
    category: 'Regression & Optimization',
    title: 'Linear Regression & OLS',
    icon: '📈',
    badge: 'Supervised · Regression',
    description:
      'Fit an optimal linear hyperplane y = mx + b minimizing Mean Squared Error via scikit-learn OLS, inspect residuals, and watch Gradient Descent converge.',
    conceptId: 'linear-regression',
    defaultDataset: 'linear',
    datasets: [
      { value: 'linear', label: 'Linear Cloud (y = 0.85x + 0.35 + ε)' },
      { value: 'outliers', label: 'Noisy with Outliers (8% extreme)' },
    ],
    steps: [
      'Generate/select 2-D continuous sample pairs (xᵢ, yᵢ)',
      'Solve Normal Equations / SVD via sklearn LinearRegression',
      'Predict ŷ = mx + b and measure residuals rᵢ = yᵢ - ŷᵢ',
      'Optionally trace iterative Gradient Descent toward OLS optimum',
      'Evaluate MSE, MAE, and explained variance R²',
    ],
    math: {
      formulas: [
        'ŷ = m·x + b',
        'MSE = (1 / n) · Σ (yᵢ - ŷᵢ)²',
        'MAE = (1 / n) · Σ |yᵢ - ŷᵢ|',
        'R² = 1 - Σ(yᵢ - ŷᵢ)² / Σ(yᵢ - ȳ)²',
      ],
      explanation:
        'Ordinary Least Squares finds the unique slope m and intercept b that minimize squared vertical distances (residuals) between observations and the regression line.',
    },
  },

  // ── MACHINE LEARNING LABORATORY ─────────────────────────────────────
  {
    id: 'logistic-regression',
    domain: 'machine-learning',
    category: 'Supervised Learning',
    title: 'Logistic Regression',
    icon: '⚡',
    badge: 'Supervised · Classification',
    description:
      'Fit a smooth sigmoid probability boundary P(y=1|x) via scikit-learn LogisticRegression, inspect decision contours, and evaluate Log Loss.',
    conceptId: 'logistic-regression',
    defaultDataset: 'moons',
    datasets: [
      { value: 'moons', label: 'Two Moons (non-linear)' },
      { value: 'circles', label: 'Concentric Circles' },
      { value: 'linear', label: 'Linearly Separable' },
      { value: 'blobs', label: 'Gaussian Blobs' },
    ],
    steps: [
      'Compute linear log-odds: z = w₁x₁ + w₂x₂ + b',
      'Map logits to probability via standard sigmoid: σ(z) = 1 / (1 + e⁻ᶻ)',
      'Fit weights via L-BFGS minimizing Binary Cross-Entropy (Log Loss)',
      'Determine decision boundary at classification threshold p = 0.5',
    ],
    math: {
      formulas: [
        'σ(z) = 1 / (1 + e⁻ᶻ)',
        'Log Loss = - (1/n) Σ [yᵢ log(pᵢ) + (1 - yᵢ) log(1 - pᵢ)]',
        'Decision Boundary: w₁x₁ + w₂x₂ + b = 0',
      ],
      explanation:
        'Logistic Regression models the posterior class probability using a logistic sigmoid transform over a linear decision plane.',
    },
  },
  {
    id: 'kmeans',
    domain: 'machine-learning',
    category: 'Unsupervised Learning',
    title: 'K-Means Clustering',
    icon: '🎯',
    badge: 'Unsupervised · Clustering',
    description:
      'Partition unlabeled data into K Voronoi regions with scikit-learn KMeans and animate centroid updates iteration-by-iteration.',
    conceptId: 'k-means',
    defaultDataset: 'blobs',
    datasets: [
      { value: 'blobs', label: 'Gaussian Blobs (3 isotropic clusters)' },
      { value: 'moons', label: 'Two Interleaved Moons (non-convex)' },
      { value: 'circles', label: 'Concentric Circles (non-convex)' },
    ],
    steps: [
      'Initialize K centroids via k-means++ or random sampling',
      'Assign each observation xᵢ to its nearest centroid μₖ',
      'Update each centroid μₖ to the mean of its assigned points',
      'Repeat assignment and update until convergence',
    ],
    math: {
      formulas: [
        'J = WCSS = Σₖ₌₁ᴷ Σₓ∈Cₖ ||x - μₖ||²₂',
        'Assign: cᵢ = argminₖ ||xᵢ - μₖ||²',
        'Update: μₖ = (1 / |Cₖ|) Σₓ∈Cₖ x',
      ],
      explanation:
        'K-Means minimizes Within-Cluster Sum of Squares (Inertia) by alternating assignment and centroid mean updates.',
    },
  },
  {
    id: 'knn',
    domain: 'machine-learning',
    category: 'Supervised Learning',
    title: 'K-Nearest Neighbors',
    icon: '👥',
    badge: 'Instance-Based · Classification',
    description:
      'Click anywhere on the 2-D surface to place a query point, explore real scikit-learn decision boundaries, and see how K and distance metrics reshape regions.',
    conceptId: 'knn',
    defaultDataset: 'moons',
    datasets: [
      { value: 'moons', label: 'Two Moons (non-linear boundary)' },
      { value: 'circles', label: 'Concentric Circles (radial boundary)' },
      { value: 'linear', label: 'Linearly Separable Cloud' },
      { value: 'blobs', label: 'Multi-Class Blobs (3 classes)' },
    ],
    steps: [
      'Store all labeled training samples in feature space',
      'Place or click a query coordinate q = (x₁, x₂)',
      'Measure distance d(q, xᵢ) using Euclidean or Manhattan metric',
      'Majority vote among the K closest neighbors yields class',
    ],
    math: {
      formulas: [
        'Euclidean (L₂): d(q, x) = √( Σⱼ (qⱼ - xⱼ)² )',
        'Manhattan (L₁): d(q, x) = Σⱼ |qⱼ - xⱼ|',
        'ŷ(q) = argmax_c (1 / K) Σᵢ∈N_K(q) 𝟙(yᵢ = c)',
      ],
      explanation:
        'KNN makes zero parametric assumptions: the decision surface emerges purely from local training neighborhoods.',
    },
  },
  {
    id: 'decision-tree',
    domain: 'machine-learning',
    category: 'Supervised Learning',
    title: 'Decision Tree Classifier',
    icon: '🌳',
    badge: 'Non-Parametric · Tree Induction',
    description:
      'Induce recursive axis-aligned splits via scikit-learn DecisionTreeClassifier, inspect tree depth, and evaluate Gini Impurity reduction.',
    conceptId: 'decision-trees',
    defaultDataset: 'moons',
    datasets: [
      { value: 'moons', label: 'Two Moons' },
      { value: 'circles', label: 'Concentric Circles' },
      { value: 'blobs', label: 'Gaussian Blobs' },
    ],
    steps: [
      'Evaluate all candidate feature threshold splits (xⱼ ≤ θ)',
      'Select the split maximizing Information Gain / Gini Impurity reduction',
      'Recursively partition subsets until max_depth or pure leaves are reached',
    ],
    math: {
      formulas: [
        'Gini: G(S) = 1 - Σᵢ pᵢ²',
        'Entropy: H(S) = - Σᵢ pᵢ log₂(pᵢ)',
        'ΔG = G(parent) - [ (|L|/|S|)·G(L) + (|R|/|S|)·G(R) ]',
      ],
      explanation:
        'Decision trees partition feature space into orthogonal hyper-rectangles using greedy recursive splitting.',
    },
  },
  {
    id: 'random-forest',
    domain: 'machine-learning',
    category: 'Supervised Learning',
    title: 'Random Forest Ensemble',
    icon: '🌲',
    badge: 'Ensemble · Bagging',
    description:
      'Train an ensemble of bootstrap-aggregated trees with random feature sub-sampling to reduce variance and smooth jagged decision surfaces.',
    conceptId: 'random-forests',
    defaultDataset: 'moons',
    datasets: [
      { value: 'moons', label: 'Two Moons' },
      { value: 'circles', label: 'Concentric Circles' },
    ],
    steps: [
      'Draw B bootstrap samples with replacement from training data',
      'Fit deep unpruned decision trees with random feature subsets at each split',
      'Aggregate individual predictions via majority voting',
    ],
    math: {
      formulas: [
        'Ensemble Var: Var(X̄) = ρσ² + ((1 - ρ)/B) σ²',
        'ŷ_RF(x) = mode( {T₁(x), T₂(x), ..., T_B(x)} )',
      ],
      explanation:
        'Bagging uncorrelated trees reduces overall variance by factor 1/B while maintaining the low bias of deep individual trees.',
    },
  },
  {
    id: 'svm',
    domain: 'machine-learning',
    category: 'Supervised Learning',
    title: 'Support Vector Machine (SVM)',
    icon: '⚔️',
    badge: 'Kernel Machine · Maximum Margin',
    description:
      'Maximize margin separation between classes using linear, RBF, and polynomial kernels, and inspect active support vectors.',
    conceptId: 'support-vector-machines',
    defaultDataset: 'moons',
    datasets: [
      { value: 'moons', label: 'Two Moons' },
      { value: 'circles', label: 'Concentric Circles' },
      { value: 'linear', label: 'Linearly Separable' },
    ],
    steps: [
      'Formulate dual quadratic program maximizing margin 2/||w||',
      'Identify sparse support vectors lying exactly on the margin hyperplanes',
      'Apply kernel trick K(x, x\') to map data into infinite-dimensional Hilbert space',
    ],
    math: {
      formulas: [
        'Linear: K(x, x\') = xᵀ x\'',
        'RBF: K(x, x\') = exp(- γ ||x - x\'||²)',
        'Dual: max_α Σ αᵢ - (1/2) Σᵢⱼ αᵢ αⱼ yᵢ yⱼ K(xᵢ, xⱼ)',
      ],
      explanation:
        'SVM finds the maximum-margin hyperplane that separates classes with minimal risk of overfitting.',
    },
  },
  {
    id: 'naive-bayes',
    domain: 'machine-learning',
    category: 'Supervised Learning',
    title: 'Gaussian Naive Bayes',
    icon: '🧮',
    badge: 'Probabilistic · Bayes Theorem',
    description:
      'Classify features assuming conditional feature independence using Gaussian likelihood estimation.',
    conceptId: 'naive-bayes',
    defaultDataset: 'blobs',
    datasets: [
      { value: 'blobs', label: 'Gaussian Blobs' },
      { value: 'moons', label: 'Two Moons' },
    ],
    steps: [
      'Estimate class priors P(y=c) from training frequency',
      'Fit Gaussian mean μ_jc and variance σ²_jc for each feature and class',
      'Compute posterior via Bayes theorem assuming feature independence',
    ],
    math: {
      formulas: [
        'P(y|x) ∝ P(y) · Πⱼ P(xⱼ|y)',
        'P(xⱼ|y=c) = (1 / √(2πσ²_jc)) · exp( - (xⱼ - μ_jc)² / (2σ²_jc) )',
      ],
      explanation:
        'Naive Bayes relies on the conditional independence assumption P(x|y) = Π P(xⱼ|y), offering fast O(N·D) closed-form parameter estimation.',
    },
  },
  {
    id: 'pca',
    domain: 'machine-learning',
    category: 'Unsupervised Learning',
    title: 'Principal Component Analysis (PCA)',
    icon: '📐',
    badge: 'Dimensionality Reduction · SVD',
    description:
      'Project high-dimensional observations onto maximal variance orthogonal eigenvectors, inspect eigenvalues, and explore 2D/3D projections.',
    conceptId: 'pca',
    defaultDataset: 'blobs',
    datasets: [
      { value: 'blobs', label: 'Multi-Class Blobs' },
      { value: 'iris', label: 'Iris Multi-Feature Cloud' },
    ],
    steps: [
      'Center data matrix by subtracting empirical mean: X_centered = X - μ',
      'Compute covariance matrix Σ = (1/n) Xᵀ X or compute Singular Value Decomposition',
      'Extract top principal eigenvectors corresponding to largest eigenvalues',
      'Project data onto principal components PC1, PC2',
    ],
    math: {
      formulas: [
        'Covariance: Σ = (1/n) Xᵀ X',
        'Eigen-decomposition: Σ v = λ v',
        'Projection: Z = X · V_k',
      ],
      explanation:
        'PCA projects observations onto orthogonal directions that maximize variance, minimizing squared reconstruction errors.',
    },
  },
  {
    id: 'rl-gridworld',
    domain: 'machine-learning',
    category: 'Reinforcement Learning',
    title: 'Gridworld Q-Learning & Policy',
    icon: '🕹️',
    badge: 'Reinforcement Learning · MDP',
    description:
      'Train an autonomous agent using tabular Q-learning in a custom Gridworld, inspect state-values V(s), and watch policy arrows converge to optimal paths.',
    conceptId: 'reinforcement-learning',
    steps: [
      'Initialize Q(s, a) matrix across grid cells and 4 cardinal actions',
      'Sample actions using epsilon-greedy exploration vs exploitation balance',
      'Update Q values via Bellman equation: Q := Q + α [R + γ max Q\' - Q]',
      'Extract optimal policy arrows: π*(s) = argmax_a Q(s, a)',
    ],
    math: {
      formulas: [
        'Bellman: Q(s, a) ← Q(s, a) + α [r + γ max_a\' Q(s\', a\') - Q(s, a)]',
        'State-Value: V*(s) = max_a Q*(s, a)',
        'Policy: π*(s) = argmax_a Q*(s, a)',
      ],
      explanation:
        'Model-free tabular Q-learning iteratively learns the expected discounted future reward of executing action a in state s without knowing environment transition dynamics.',
    },
  },
  {
    id: 'gradient-descent',
    domain: 'machine-learning',
    category: 'Optimization',
    title: 'Gradient Descent Simulator',
    icon: '🧭',
    badge: 'Optimization · First-Order',
    description:
      'Trace gradient descent trajectories across 2D/3D non-convex landscapes, test momentum, and observe learning rate divergence.',
    conceptId: 'gradient-descent',
    steps: [
      'Compute analytical gradient ∇f(w) at current parameter position',
      'Step in opposite direction of gradient scaled by learning rate α',
      'Optionally apply momentum velocity: v := β v + α ∇f',
    ],
    math: {
      formulas: [
        'Standard: w ← w - α ∇f(w)',
        'Momentum: v ← β·v + α·∇f(w); w ← w - v',
      ],
      explanation:
        'First-order optimization adjusts parameters opposite the directional gradient vector to minimize objective loss.',
    },
  },

  // ── DEEP LEARNING LABORATORY ────────────────────────────────────────
  {
    id: 'mlp-backprop',
    domain: 'deep-learning',
    category: 'Feedforward & Foundations',
    title: 'MLP Forward & Backward Propagation',
    icon: '🧠',
    badge: 'Deep Networks · Backpropagation',
    description:
      'Step through neural forward activations and reverse backpropagation gradients, compare ReLU vs Sigmoid, and demonstrate vanishing gradients.',
    conceptId: 'backpropagation',
    steps: [
      'Compute forward activations layer-by-layer: aˡ = σ(Wˡ aˡ⁻¹ + bˡ)',
      'Calculate squared error loss against target output',
      'Backpropagate error delta via chain rule: δˡ = (Wˡ⁺¹ᵀ δˡ⁺¹) ⊙ σ\'(zˡ)',
      'Compute parameter gradients: ∂L/∂Wˡ = δˡ (aˡ⁻¹)ᵀ',
    ],
    math: {
      formulas: [
        'Forward: zˡ = Wˡ aˡ⁻¹ + bˡ;  aˡ = σ(zˡ)',
        'Output Delta: δᴸ = ∇_a L ⊙ σ\'(zᴸ)',
        'Backprop: δˡ = ((Wˡ⁺¹)ᵀ δˡ⁺¹) ⊙ σ\'(zˡ)',
        'Gradient: ∂L/∂Wˡ = δˡ (aˡ⁻¹)ᵀ',
      ],
      explanation:
        'Backpropagation uses the calculus chain rule to distribute output loss backwards through all network layers, computing exact parameter gradients.',
    },
  },
  {
    id: 'perceptron',
    domain: 'deep-learning',
    category: 'Feedforward & Foundations',
    title: 'Single-Layer Perceptron',
    icon: '🔴',
    badge: 'Neural Foundations · Perceptron',
    description:
      'Train Frank Rosenblatt’s 1958 binary perceptron and observe decision boundary rotation on linearly separable vs XOR datasets.',
    conceptId: 'perceptron',
    steps: [
      'Initialize weights w and bias b to small random values',
      'Compute linear score: z = w₁x₁ + w₂x₂ + b',
      'Update weights on misclassified points: w := w + η(y - ŷ)x',
    ],
    math: {
      formulas: [
        'ŷ = step(wᵀx + b) = {1 if wᵀx + b ≥ 0 else 0}',
        'Update: w ← w + η (yᵢ - ŷᵢ) xᵢ',
      ],
      explanation:
        'The Perceptron Convergence Theorem guarantees exact convergence if and only if the data is linearly separable.',
    },
  },
  {
    id: 'cnn',
    domain: 'deep-learning',
    category: 'Computer Vision',
    title: 'CNN Convolutions & Feature Maps',
    icon: '👁️',
    badge: 'Computer Vision · Spatial Feature Extraction',
    description:
      'Slide Sobel, edge-detect, and Gaussian blur 2D convolution kernels across image matrices and inspect resulting feature maps and pooling reductions.',
    conceptId: 'convolutional-neural-networks',
    steps: [
      'Position 3x3 kernel matrix over 2D input image patch',
      'Compute element-wise dot product and sum to yield output pixel',
      'Slide kernel by specified stride and apply padding',
      'Apply Max or Average 2x2 pooling for spatial down-sampling',
    ],
    math: {
      formulas: [
        '(I * K)(i, j) = Σ_m Σ_n I(i + m, j + n) · K(m, n)',
        'Output Dim: O = floor((W - K + 2P)/S) + 1',
        'Max Pooling: P(i, j) = max_{m,n} X(2i + m, 2j + n)',
      ],
      explanation:
        'Discrete 2D convolution enforces translation equivariance, detecting low-level spatial patterns (edges, corners) regardless of their absolute position.',
    },
  },
  {
    id: 'autoencoder',
    domain: 'deep-learning',
    category: 'Generative & Compression',
    title: 'Autoencoder Bottleneck & Latent Space',
    icon: '⏳',
    badge: 'Unsupervised · Representation Learning',
    description:
      'Compress high-dimensional data through a narrow bottleneck layer and reconstruct it, inspecting latent coordinates and reconstruction loss.',
    conceptId: 'autoencoders',
    steps: [
      'Encode high-dimensional input x into lower-dimensional bottleneck latent representation z',
      'Decode latent representation z back into reconstructed output space x̂',
      'Compute reconstruction error loss ||x - x̂||²',
      'Compare compressed variance against uncompressed dimensionality',
    ],
    math: {
      formulas: [
        'Encoder: z = f(W_e·x + b_e)',
        'Decoder: x̂ = g(W_d·z + b_d)',
        'Reconstruction MSE = (1/n) Σ ||xᵢ - x̂ᵢ||²',
      ],
      explanation:
        'Autoencoders learn low-dimensional manifold representations constrained by a bottleneck layer that forces the network to retain dominant data features.',
    },
  },
  {
    id: 'transformer-attention',
    domain: 'deep-learning',
    category: 'Transformers & LLMs',
    title: 'Transformer Multi-Head Self-Attention',
    icon: '🔮',
    badge: 'Attention Mechanism · LLM Architecture',
    description:
      'Enter any sentence, project Query, Key, Value vectors, inspect multi-head attention score heatmaps, and test causal autoregressive masking.',
    conceptId: 'transformers',
    steps: [
      'Decompose input sentence into discrete token embeddings',
      'Project tokens into Query (Q), Key (K), and Value (V) subspaces',
      'Calculate scaled dot-product attention scores: Softmax(Q Kᵀ / √d_k)',
      'Inspect token-to-token contextual attention affinities',
    ],
    math: {
      formulas: [
        'Attention(Q, K, V) = softmax( (Q Kᵀ) / √d_k + M ) V',
        'MultiHead(Q, K, V) = Concat(head₁, ..., head_h) Wᴼ',
        'head_i = Attention(Q W_iᵠ, K W_iᴷ, V W_iⱽ)',
      ],
      explanation:
        'Self-attention calculates pairwise token affinities simultaneously without recurrent loops, enabling direct modeling of long-range linguistic context.',
    },
  },
];

export function getLabById(id) {
  return LABS.find((lab) => lab.id === id) || LABS[0];
}

export function getLabsByDomain(domain) {
  if (domain === 'ds' || domain === 'data-science') {
    return LABS.filter((l) => l.domain === 'data-science');
  }
  if (domain === 'ml' || domain === 'machine-learning') {
    return LABS.filter((l) => l.domain === 'machine-learning');
  }
  if (domain === 'dl' || domain === 'deep-learning') {
    return LABS.filter((l) => l.domain === 'deep-learning');
  }
  return LABS;
}
