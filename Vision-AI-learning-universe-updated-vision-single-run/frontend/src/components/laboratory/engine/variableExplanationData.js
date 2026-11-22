/**
 * variableExplanationData.js
 * Dictionary of educational explanations for variables across Data Science,
 * Machine Learning, and Deep Learning graphs.
 * Provides intuitive descriptions, mathematical roles, and increase/decrease effects.
 */

export const VARIABLE_EXPLANATIONS = {
  // ── Sample Count / Observations ──
  n_samples: {
    name: 'Sample Count',
    symbol: 'n',
    category: 'Dataset Size',
    definition:
      'The total number of individual observation pairs (xᵢ, yᵢ) drawn from the underlying distribution.',
    role:
      'Dictates statistical sample power. Larger n reduces sample variance and makes parameter estimates tighter, while smaller n reveals high variance and sensitivity to individual points.',
    increaseEffect:
      'More data points appear on the graph. Outlier influence is diluted, law of large numbers takes effect, and model fitting becomes more stable.',
    decreaseEffect:
      'Fewer data points remain. The fitted line or curve becomes sensitive to random fluctuations, increasing estimation variance.',
  },
  sample_count: {
    name: 'Sample Count',
    symbol: 'n',
    category: 'Dataset Size',
    definition:
      'The total number of individual observation pairs (xᵢ, yᵢ) drawn from the underlying distribution.',
    role:
      'Dictates statistical sample power. Larger n reduces sample variance and makes parameter estimates tighter, while smaller n reveals high variance and sensitivity to individual points.',
    increaseEffect:
      'More data points appear on the graph. Outlier influence is diluted, law of large numbers takes effect, and model fitting becomes more stable.',
    decreaseEffect:
      'Fewer data points remain. The fitted line or curve becomes sensitive to random fluctuations, increasing estimation variance.',
  },

  // ── Gaussian Noise ──
  noise: {
    name: 'Gaussian Noise',
    symbol: 'σ_noise',
    category: 'Stochastic Disturbance',
    definition:
      'Zero-mean Gaussian random perturbation ε ~ N(0, σ²) injected into the ground-truth relationship y = f(x) + ε.',
    role:
      'Simulates real-world sensor inaccuracies, unobserved confounding variables, or measurement error.',
    increaseEffect:
      'Data points scatter widely above and below the true line. Residual distances (rᵢ) increase, MSE rises, and R² score decreases.',
    decreaseEffect:
      'Observations collapse closely onto the true underlying line. Residual error approaches zero and R² score nears 1.0 (perfect fit).',
  },
  gaussian_noise: {
    name: 'Gaussian Noise',
    symbol: 'σ_noise',
    category: 'Stochastic Disturbance',
    definition:
      'Zero-mean Gaussian random perturbation ε ~ N(0, σ²) injected into the ground-truth relationship y = f(x) + ε.',
    role:
      'Simulates real-world sensor inaccuracies, unobserved confounding variables, or measurement error.',
    increaseEffect:
      'Data points scatter widely above and below the true line. Residual distances (rᵢ) increase, MSE rises, and R² score decreases.',
    decreaseEffect:
      'Observations collapse closely onto the true underlying line. Residual error approaches zero and R² score nears 1.0 (perfect fit).',
  },

  // ── Random Seed ──
  seed: {
    name: 'Random Seed',
    symbol: 's',
    category: 'Reproducibility',
    definition:
      'The integer seed initializing the pseudo-random number generator (PRNG).',
    role:
      'Locks the stochastic generation process so that experiments, noise patterns, and train/test splits are 100% reproducible.',
    increaseEffect:
      'Generates an entirely distinct pseudo-random sample cloud with the same statistical mean and variance.',
    decreaseEffect:
      'Switches to a different random cloud. Returning to the exact same seed recreates identical points.',
  },
  random_seed: {
    name: 'Random Seed',
    symbol: 's',
    category: 'Reproducibility',
    definition:
      'The integer seed initializing the pseudo-random number generator (PRNG).',
    role:
      'Locks the stochastic generation process so that experiments, noise patterns, and train/test splits are 100% reproducible.',
    increaseEffect:
      'Generates an entirely distinct pseudo-random sample cloud with the same statistical mean and variance.',
    decreaseEffect:
      'Switches to a different random cloud. Returning to the exact same seed recreates identical points.',
  },

  // ── Gradient Descent Learning Rate ──
  gd_lr: {
    name: 'GD Learning Rate',
    symbol: 'η (eta)',
    category: 'Optimization Hyperparameter',
    definition:
      'The step size factor multiplying the loss gradient: w ← w - η ∇_w J(w).',
    role:
      'Controls how aggressively model parameters update toward the error surface minimum each epoch.',
    increaseEffect:
      'Faster initial parameter updates. If set too high, optimization overshoots the minimum and diverges.',
    decreaseEffect:
      'Safer, steady convergence with minimal overshoot, but may require hundreds of epochs to reach the minimum.',
  },
  learning_rate: {
    name: 'Learning Rate',
    symbol: 'η (eta)',
    category: 'Optimization Hyperparameter',
    definition:
      'The step size factor multiplying the loss gradient: w ← w - η ∇_w J(w).',
    role:
      'Controls how aggressively model parameters update toward the error surface minimum each epoch.',
    increaseEffect:
      'Faster initial parameter updates. If set too high, optimization overshoots the minimum and diverges.',
    decreaseEffect:
      'Safer, steady convergence with minimal overshoot, but may require hundreds of epochs to reach the minimum.',
  },

  // ── Epochs ──
  gd_epochs: {
    name: 'Optimization Epochs',
    symbol: 'T',
    category: 'Training Iterations',
    definition:
      'The total number of iterative gradient update cycles performed on the dataset.',
    role:
      'Allows gradient descent adequate time to descend the parabolic MSE loss bowl toward the global minimum.',
    increaseEffect:
      'The candidate line moves closer to the exact OLS optimal line, bringing loss to its minimal plateau.',
    decreaseEffect:
      'Training terminates early; the candidate line remains partially underfitted.',
  },

  // ── Polynomial Degree ──
  degree: {
    name: 'Polynomial Degree',
    symbol: 'd',
    category: 'Model Capacity',
    definition:
      'The highest exponent in the polynomial expansion: ŷ = w₀ + w₁x + w₂x² + ... + w_d x^d.',
    role:
      'Determines the geometric flexibility and curvature of the regression line.',
    increaseEffect:
      'Allows complex curves with multiple inflection points. At high degrees (d ≥ 4), causes severe overfitting (Runge phenomenon).',
    decreaseEffect:
      'Simplifies the curve. At d = 1, restricts the model to a straight linear fit (potential underfitting).',
  },

  // ── Regularization Penalty (Alpha) ──
  alpha: {
    name: 'Regularization Strength',
    symbol: 'α (alpha) / λ',
    category: 'Complexity Penalty',
    definition:
      'The hyperparameter weighting the coefficient shrinkage penalty in Ridge (L2) or Lasso (L1) loss.',
    role:
      'Balances empirical loss minimization against model complexity to prevent overfitting and high variance.',
    increaseEffect:
      'Shrinks weights closer to zero (Lasso zeroes out unneeded features), flattening wild curves into smoother lines.',
    decreaseEffect:
      'Reduces penalty toward standard unregularized OLS, allowing weights to grow large and potentially overfit.',
  },

  // ── Outlier Value ──
  outlier_val: {
    name: 'Extreme Outlier Value',
    symbol: 'x_outlier',
    category: 'Statistical Leverage',
    definition:
      'A single observation placed far from the main cluster along the numerical continuum.',
    role:
      'Demonstrates the difference between Mean (high squared-deviation sensitivity) and Median (L1 robust rank resistance).',
    increaseEffect:
      'Pulls the yellow Mean line drastically to the right, inflates variance, but leaves the green Median line almost unchanged.',
    decreaseEffect:
      'Brings the outlier closer to the normal cluster, causing Mean and Median to align.',
  },

  // ── Mean / Mu ──
  mu: {
    name: 'Distribution Mean',
    symbol: 'μ (mu)',
    category: 'Location Parameter',
    definition:
      'The central balance point / expected value E[X] of the distribution.',
    role:
      'Shifts the bell curve or probability distribution horizontally along the X-axis.',
    increaseEffect:
      'The entire distribution moves rightward along the axis without changing shape or spread.',
    decreaseEffect:
      'The distribution slides leftward along the numerical scale.',
  },

  // ── Standard Deviation / Sigma ──
  sigma: {
    name: 'Standard Deviation',
    symbol: 'σ (sigma)',
    category: 'Scale / Dispersion Parameter',
    definition:
      'The square root of variance, measuring average dispersion around the mean.',
    role:
      'Controls the width and peak height of continuous probability distributions.',
    increaseEffect:
      'The curve flattens and widens, spreading probability over a wider range of values.',
    decreaseEffect:
      'The curve sharpens into a tall, narrow peak concentrated closely around μ.',
  },

  // ── Clusters K ──
  k: {
    name: 'Number of Clusters / Neighbors',
    symbol: 'K',
    category: 'Hyperparameter',
    definition:
      'In K-Means: number of distinct partition centroids. In KNN: number of nearest neighbors consulted for voting.',
    role:
      'Dictates granularity of clustering or locality of classification voting.',
    increaseEffect:
      'In K-Means: divides space into smaller Voronoi cells. In KNN: creates smoother decision boundaries with lower variance.',
    decreaseEffect:
      'In K-Means: merges regions into broader groups. In KNN: creates fine, sharp boundaries sensitive to noise.',
  },
};

/**
 * Helper to look up variable explanation by key or common aliases.
 */
export function getVariableExplanation(key, fallbackName) {
  if (!key) return null;
  const normalized = String(key).toLowerCase().replace(/[^a-z0-9_]/g, '');

  if (VARIABLE_EXPLANATIONS[normalized]) {
    return VARIABLE_EXPLANATIONS[normalized];
  }

  // Alias checks
  if (normalized.includes('sample') || normalized === 'n') {
    return VARIABLE_EXPLANATIONS.n_samples;
  }
  if (normalized.includes('noise')) {
    return VARIABLE_EXPLANATIONS.noise;
  }
  if (normalized.includes('seed')) {
    return VARIABLE_EXPLANATIONS.seed;
  }
  if (normalized.includes('lr') || normalized.includes('rate')) {
    return VARIABLE_EXPLANATIONS.gd_lr;
  }
  if (normalized.includes('epoch')) {
    return VARIABLE_EXPLANATIONS.gd_epochs;
  }
  if (normalized.includes('degree')) {
    return VARIABLE_EXPLANATIONS.degree;
  }
  if (normalized.includes('alpha') || normalized.includes('penalty')) {
    return VARIABLE_EXPLANATIONS.alpha;
  }
  if (normalized.includes('outlier')) {
    return VARIABLE_EXPLANATIONS.outlier_val;
  }

  return {
    name: fallbackName || key,
    symbol: key,
    category: 'Model Parameter',
    definition: `An interactive variable in this experiment that shapes the computation or visual graph.`,
    role: `Adjusting this parameter alters the underlying algorithm calculations and updates the visual representation.`,
    increaseEffect: `Increases the scale or strength of this parameter in the mathematical model.`,
    decreaseEffect: `Decreases the scale or strength of this parameter in the mathematical model.`,
  };
}
