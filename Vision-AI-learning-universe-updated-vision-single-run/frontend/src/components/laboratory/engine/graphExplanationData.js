/**
 * graphExplanationData.js
 * Beginner-friendly pedagogical breakdown of purpose, axes, and visual elements
 * for all interactive laboratory experiments in AI Learning Universe.
 */

export const GRAPH_EXPLANATIONS = {
  'statistics-playground': {
    title: 'Statistics Playground: Central Tendency & Leverage',
    purpose:
      'This graph visually contrasts the Mean (average) with the Median (50th percentile). It helps you see firsthand how extreme values (outliers) drag the Mean, while the Median remains rock-solid and resistant.',
    xAxis: {
      name: 'Observed Value Scale (x)',
      meaning: 'The continuous numerical scale showing where each sample observation falls.',
      range: 'From 0 to the maximum observed value (or outlier position).',
    },
    yAxis: {
      name: 'Jittered Observations / Boxplot',
      meaning: 'Upper section displays observations spread slightly vertically so overlapping numbers remain visible. Lower section plots Tukey’s horizontal quartile boxplot.',
    },
    visualElements: [
      {
        name: 'Cyan Circles (•)',
        meaning: 'Regular data points representing normal observations in your dataset.',
      },
      {
        name: 'Red Diamond (♦)',
        meaning: 'The interactive outlier point. Dragging it across the scale demonstrates leverage on central tendencies.',
      },
      {
        name: 'Solid Amber Vertical Line (—)',
        meaning: 'Sample Mean (μ). Highly sensitive to distance and extreme values.',
      },
      {
        name: 'Dashed Emerald Vertical Line (---)',
        meaning: 'Sample Median (M). The robust 50th percentile rank that resists outliers.',
      },
      {
        name: 'Horizontal Boxplot',
        meaning: 'Shows Median, Interquartile Range (IQR from Q1 to Q3), and Tukey outlier boundary whiskers.',
      },
    ],
  },

  'probability-distributions': {
    title: 'Probability Distributions & Limit Theorems',
    purpose:
      'Shows how likely different outcomes are across continuous (Normal/Gaussian) and discrete (Binomial, Poisson) processes, and illustrates how sample averages converge into a bell curve via the Central Limit Theorem.',
    xAxis: {
      name: 'Outcome / Random Variable Value (x or k)',
      meaning: 'The numerical value or discrete count of successes in repeated trials.',
    },
    yAxis: {
      name: 'Probability Density (PDF) or Mass (PMF)',
      meaning: 'For continuous distributions, area under curve represents probability. For discrete ones, bar heights represent exact chance P(X = k). Secondary Y-axis tracks Cumulative Probability CDF P(X ≤ k).',
    },
    visualElements: [
      {
        name: 'Bell-Shaped Curve (Normal)',
        meaning: 'Continuous probability density function symmetric around the mean μ with spread σ.',
      },
      {
        name: 'Vertical Bars (Binomial / Poisson)',
        meaning: 'Probability mass for discrete events (e.g. number of heads in n coin tosses).',
      },
      {
        name: 'Green Stepped / Sigmoid Curve',
        meaning: 'Cumulative Distribution Function (CDF) showing probability of getting at most x.',
      },
      {
        name: 'Golden Limit Curve (CLT)',
        meaning: 'Theoretical Gaussian limit that the empirical sample mean histogram approaches as sample size n grows.',
      },
    ],
  },

  'correlation-regression': {
    title: 'Polynomial & Regularized Regression',
    purpose:
      'Demonstrates curve fitting across varying polynomial complexity, showing how unconstrained models overfit noise and how L1 (Lasso) and L2 (Ridge) shrinkage penalties restore generalization.',
    xAxis: {
      name: 'Input Feature (x)',
      meaning: 'Independent variable or predictor dimension.',
    },
    yAxis: {
      name: 'Target Output (y)',
      meaning: 'Observed or predicted continuous response.',
    },
    zAxis: {
      name: 'Mean Squared Error (MSE Loss)',
      meaning: 'In 3D mode, shows the convex error bowl where the bottom minimum corresponds to the OLS optimal weights.',
    },
    visualElements: [
      {
        name: 'Cyan Observation Dots',
        meaning: 'Actual training sample coordinates (xᵢ, yᵢ).',
      },
      {
        name: 'Yellow Fitted Curve',
        meaning: 'Higher-order polynomial hypothesis function fitted through the data points.',
      },
      {
        name: 'Wiggle / High Curvature',
        meaning: 'Sign of overfitting when degree is high and regularization α is zero.',
      },
      {
        name: 'Smoothed Curve (Ridge/Lasso)',
        meaning: 'Tamed model with penalized weight magnitudes, reducing variance.',
      },
    ],
  },

  'linear-regression': {
    title: 'Ordinary Least Squares (OLS) Linear Regression',
    purpose:
      'Fits an optimal straight line ŷ = mx + b that minimizes the sum of squared vertical distances (residuals) between observations and the line.',
    xAxis: {
      name: 'Feature Dimension (x)',
      meaning: 'The input feature / predictor.',
    },
    yAxis: {
      name: 'Continuous Target (y)',
      meaning: 'The target response variable to be predicted.',
    },
    visualElements: [
      {
        name: 'Cyan Observation Points (x, y)',
        meaning: 'Individual data samples generated from the underlying distribution with Gaussian noise.',
      },
      {
        name: 'Solid Green Line (ŷ = mx + b)',
        meaning: 'The closed-form Ordinary Least Squares regression line computed by scikit-learn.',
      },
      {
        name: 'Red Dashed Drop Segments',
        meaning: 'Residual errors rᵢ = yᵢ - ŷᵢ showing the vertical distance each point misses the line.',
      },
      {
        name: 'Y-Intercept (b)',
        meaning: 'The predicted value of y when the input feature x is exactly zero.',
      },
      {
        name: 'Slope (m)',
        meaning: 'The steepness of the line: for every 1 unit increase in x, y changes by m units.',
      },
      {
        name: 'Amber Dashed Path (GD)',
        meaning: 'Iterative trajectory of Gradient Descent step-by-step as it converges toward the minimum error.',
      },
    ],
  },

  'logistic-regression': {
    title: 'Logistic Regression Probability Boundary',
    purpose:
      'Models the probability of binary class membership P(y=1|x) using a logistic sigmoid transform over a linear decision plane.',
    xAxis: {
      name: 'Feature 1 (x₁)',
      meaning: 'Horizontal spatial feature dimension.',
    },
    yAxis: {
      name: 'Feature 2 (x₂)',
      meaning: 'Vertical spatial feature dimension.',
    },
    visualElements: [
      {
        name: 'Colored Class Points (0 vs 1)',
        meaning: 'Binary ground truth labels for training observations.',
      },
      {
        name: 'Decision Boundary Line (P = 0.5)',
        meaning: 'Linear boundary where model predicts equal 50% probability for both classes.',
      },
      {
        name: 'Color Gradient Contour',
        meaning: 'Sigmoid confidence landscape ranging from confident Class 0 to confident Class 1.',
      },
    ],
  },

  'kmeans': {
    title: 'K-Means Clustering & Voronoi Partitions',
    purpose:
      'Partitions unlabeled 2D data points into K cohesive clusters by iteratively updating centroid positions to minimize Within-Cluster Sum of Squares (Inertia).',
    xAxis: {
      name: 'Feature 1',
      meaning: 'First coordinate dimension of the data.',
    },
    yAxis: {
      name: 'Feature 2',
      meaning: 'Second coordinate dimension of the data.',
    },
    visualElements: [
      {
        name: 'Colored Cluster Points',
        meaning: 'Data points shaded according to their nearest assigned centroid.',
      },
      {
        name: 'Centroid Markers (★)',
        meaning: 'Center of mass (mean coordinate) for each of the K clusters.',
      },
      {
        name: 'Voronoi Boundary Lines',
        meaning: 'Equidistant boundary planes separating adjacent cluster domains.',
      },
    ],
  },

  'knn': {
    title: 'K-Nearest Neighbors (KNN) Surface',
    purpose:
      'Non-parametric classification where every query coordinate takes a majority vote among its K closest training examples based on Euclidean or Manhattan distance.',
    xAxis: {
      name: 'Feature 1',
      meaning: 'Horizontal input dimension.',
    },
    yAxis: {
      name: 'Feature 2',
      meaning: 'Vertical input dimension.',
    },
    visualElements: [
      {
        name: 'Training Points',
        meaning: 'Known labeled examples stored in memory.',
      },
      {
        name: 'Decision Surface Shading',
        meaning: 'Class regions predicted across every coordinate of the 2D plane.',
      },
      {
        name: 'Query Point & Neighbor Circle',
        meaning: 'Interactive point showing the radial boundary containing the K nearest neighbors.',
      },
    ],
  },
};

/**
 * Returns explanation data for a given lab ID with safe fallback.
 */
export function getGraphExplanation(labId, fallbackTitle = 'Interactive Machine Learning Graph') {
  if (labId && GRAPH_EXPLANATIONS[labId]) {
    return GRAPH_EXPLANATIONS[labId];
  }

  return {
    title: fallbackTitle,
    purpose:
      'This interactive graph allows you to visualize mathematical functions, dataset distributions, and algorithmic decision boundaries in real time.',
    xAxis: {
      name: 'Input Feature (x)',
      meaning: 'The independent variable or primary input dimension of the model.',
    },
    yAxis: {
      name: 'Target / Output (y)',
      meaning: 'The dependent variable, class label, or loss response being analyzed.',
    },
    visualElements: [
      {
        name: 'Data Points (•)',
        meaning: 'Individual observations in the dataset representing training or evaluation samples.',
      },
      {
        name: 'Model Boundary / Curve',
        meaning: 'The hypothesis surface learned by the algorithm to explain the patterns in the data.',
      },
      {
        name: 'Residual / Error Margins',
        meaning: 'Discrepancy between actual ground truth observations and the model’s prediction.',
      },
    ],
  };
}
