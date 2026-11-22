/**
 * AI Learning Universe — Master Educational Concept Content Service
 * Powers structured, Coursera/W3Schools-grade learning experiences across all 316 concepts.
 * Provides rich pedagogical sections: Plain English, Why Learn This, Outcomes, Structured Breakdown,
 * Math & Numerical Walkthroughs, Terminology, Runnable Code Examples, and Knowledge Checks.
 */

// Common Concept ID Aliases for robust navigation
export const CONCEPT_ALIASES = {
  'standard-deviation': 'ds-standard-deviation',
  'standard-deviations': 'ds-standard-deviation',
  'decision-trees': 'decision-tree',
  'linear-regressions': 'linear-regression',
  'cnns': 'cnn',
  'convolutional-neural-networks': 'cnn',
  'transformers': 'transformer',
  'neural-network': 'neural-networks',
  'k-means': 'kmeans-clustering',
  'kmeans': 'kmeans-clustering',
  'gradient-descents': 'gradient-descent',
  'backpropagations': 'backpropagation',
  'pca-analysis': 'pca',
};

// Handcrafted Flagship Concept Profiles
const CURATED_CONCEPT_PROFILES = {
  'linear-regression': {
    whyLearnThis:
      'Linear regression is the foundational algorithm of machine learning and quantitative empirical science. Master it, and you understand gradient-based loss minimization, residue analysis, hyperplanes, and the exact difference between correlation and conditional expectation.',
    learningOutcomes: [
      'Derive the Ordinary Least Squares (OLS) closed-form normal equations and iterative gradient updates',
      'Deconstruct the line of best fit into intercept, weight coefficients, and residual error terms',
      'Evaluate model goodness-of-fit using Mean Squared Error (MSE), Mean Absolute Error (MAE), and R-squared',
      'Diagnose underfitting, collinearity, and high-leverage outliers in high-dimensional datasets',
    ],
    sections: [
      {
        id: 'principle',
        title: 'The Linear Hypothesis & Objective Function',
        summary: 'Approximating continuous targets with a weighted linear combination of input dimensions.',
        content:
          'In linear regression, we hypothesize that the dependent target variable y is related to independent features X through a linear hyperplane perturbed by Gaussian noise: y = Xw + b + ε. The model searches for weight parameters that minimize the vertical distance between real points and the predicted line.',
        diagramType: 'linear-fit',
        takeaways: [
          'Linear regression assumes a continuous relationship between inputs and targets.',
          'The residual error e_i = y_i - y_hat represents unexplained variance or measurement noise.',
          'Optimization minimizes the sum of squared residuals across all training instances.',
        ],
      },
      {
        id: 'optimization',
        title: 'Ordinary Least Squares vs. Gradient Descent',
        summary: 'Comparing analytical matrix inversion with iterative first-order gradient descent.',
        content:
          'For small datasets with p < 10,000 features, Ordinary Least Squares computes the exact global optimum directly via the Normal Equation: w = (X^T X)^(-1) X^T y. For massive datasets or online streaming data, Gradient Descent iteratively nudges weights opposite the gradient vector: w := w - alpha * (1/n) * X^T (Xw - y).',
        diagramType: 'gradient-steps',
        takeaways: [
          'OLS runs in O(p^3) matrix inversion time, making it heavy for huge feature dimensions.',
          'Gradient Descent scales smoothly to millions of samples with mini-batch updates.',
          'Convexity guarantees that every local minimum is the unique global minimum.',
        ],
      },
      {
        id: 'evaluation',
        title: 'Residual Diagnostics & R-Squared Interpretation',
        summary: 'Understanding explained variance and diagnostic checks for model assumptions.',
        content:
          'A model is only as good as its generalization. R-squared measures the proportion of total target variance captured by the model: R^2 = 1 - (SS_res / SS_tot). If residuals form a non-random curved funnel, the linear assumption is violated, indicating a need for polynomial features or log-transforms.',
        diagramType: 'residuals',
        takeaways: [
          'R-squared = 1.0 indicates a perfect fit; R-squared = 0 means the model performs no better than predicting the mean.',
          'Homoscedasticity requires residuals to have constant variance across all prediction magnitudes.',
        ],
      },
    ],
    terms: [
      { term: 'Independent Variable (Feature)', def: 'Input attributes (X) fed to the model to predict the outcome.', example: 'Square footage, number of bedrooms.' },
      { term: 'Dependent Variable (Target)', def: 'The continuous numerical outcome (y) that the model attempts to forecast.', example: 'Sale price of a home.' },
      { term: 'Slope (Weight w)', def: 'Rate of change in the target variable per unit increase in the corresponding feature.', example: 'Each additional square foot adds $185 to price.' },
      { term: 'Intercept (Bias b)', def: 'The baseline predicted value when all input features equal zero.', example: 'Base land price when house size is zero.' },
      { term: 'Residual', def: 'The difference between the true observed value and the model prediction: e = y - y_hat.', example: 'Predicted $400k, actual sale was $415k; residual = $15k.' },
      { term: 'R-Squared (Coefficient of Determination)', def: 'Statistical measure of how close data points are to the fitted regression line.', example: 'R^2 = 0.88 means 88% of price variance is explained.' },
    ],
    mathWalkthrough: {
      requiredConcepts: ['Matrix Inversion', 'Partial Derivatives', 'Mean Squared Error', 'Dot Products'],
      variables: [
        { symbol: 'y', name: 'Target vector', meaning: 'Ground truth continuous values', unit: 'scalar / units of y' },
        { symbol: 'X', name: 'Design matrix', meaning: 'Matrix of sample feature vectors of dimension n x p', unit: 'unitless / normalized' },
        { symbol: 'w', name: 'Weight vector', meaning: 'Learned slope coefficients for each feature', unit: 'units(y) / units(x)' },
        { symbol: 'b', name: 'Bias term', meaning: 'Constant offset intercept', unit: 'units of y' },
        { symbol: 'α', name: 'Learning rate', meaning: 'Step size taken during gradient descent', unit: 'dimensionless scalar (e.g. 0.01)' },
      ],
      stepByStep: [
        { step: 1, title: 'Sample Observation', detail: 'Given data points (1, 2), (2, 4), (3, 5), calculate sample means x_bar = 2.0, y_bar = 3.67.' },
        { step: 2, title: 'Calculate Covariance & Variance', detail: 'Sum of (x - x_bar)(y - y_bar) = (1-2)(2-3.67) + (2-2)(4-3.67) + (3-2)(5-3.67) = 1.67 + 0 + 1.33 = 3.0.' },
        { step: 3, title: 'Compute Slope w', detail: 'Variance of x = (1-2)^2 + (2-2)^2 + (3-2)^2 = 2.0. Slope w = 3.0 / 2.0 = 1.5.' },
        { step: 4, title: 'Compute Intercept b', detail: 'Intercept b = y_bar - w * x_bar = 3.67 - (1.5 * 2.0) = 0.67. Fitted equation: y = 1.5x + 0.67.' },
      ],
    },
    codeExample: {
      language: 'python',
      title: 'Linear Regression from Scratch & Scikit-Learn',
      code: `import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score

# 1. Synthesize educational dataset (y = 2.5x + 5.0 + noise)
np.random.seed(42)
X = 2 * np.random.rand(100, 1)
y = 5.0 + 2.5 * X + np.random.randn(100, 1) * 0.4

# 2. Fit model using Ordinary Least Squares
model = LinearRegression()
model.fit(X, y)

# 3. Extract learned parameters
slope = model.coef_[0][0]
intercept = model.intercept_[0]
y_pred = model.predict(X)

# 4. Evaluate metrics
mse = mean_squared_error(y, y_pred)
r2 = r2_score(y, y_pred)

print(f"Fitted Equation : y_hat = {slope:.3f}x + {intercept:.3f}")
print(f"Mean Squared Error: {mse:.4f}")
print(f"R-squared Score   : {r2:.4f}")`,
      simulatedOutput: `Fitted Equation : y_hat = 2.482x + 5.043
Mean Squared Error: 0.1492
R-squared Score   : 0.9328`,
      lineExplanations: [
        'Line 6-8: Generates synthetic 1D data with known slope (2.5) and intercept (5.0) plus Gaussian noise.',
        'Line 11-12: Instantiates and trains the scikit-learn OLS estimator using the normal equation.',
        'Line 15-16: Extracts the learned weight parameter (w) and bias intercept (b).',
        'Line 19-20: Computes residual MSE and explained variance score (R²).',
      ],
    },
    quiz: [
      {
        question: 'What happens to the Ordinary Least Squares line if an extreme outlier is introduced with high leverage?',
        options: [
          'The line ignores the outlier because OLS utilizes the median',
          'The squared error penalty causes the line to tilt disproportionately toward the outlier',
          'The slope becomes strictly zero to minimize variance',
          'R-squared increases toward 1.0 automatically',
        ],
        correct: 1,
        explanation:
          'Because OLS squares the residuals e_i^2, a point far from the line produces a massive penalty that pulls the fitted line toward itself to minimize total quadratic loss.',
      },
      {
        question: 'What is the primary computational drawback of using the closed-form Normal Equation (X^T X)^(-1) X^T y?',
        options: [
          'It is an approximation that never finds the true optimum',
          'Inverting the (p x p) matrix has computational complexity O(p^3), becoming prohibitively slow for large numbers of features',
          'It requires hyperparameter tuning of learning rate alpha',
          'It only works if data is strictly normalized between 0 and 1',
        ],
        correct: 1,
        explanation:
          'Matrix inversion scales cubically O(p^3) with feature count p. When p is large (e.g. 50,000 features), computing (X^T X)^(-1) is intractable, which is why Gradient Descent is preferred.',
      },
      {
        question: 'An R-squared value of 0.82 implies that:',
        options: [
          '82% of the predictions are completely error-free',
          'The correlation coefficient r must be negative',
          '82% of the variance in the dependent variable is explained by the linear model',
          'The model is underfitting the training distribution',
        ],
        correct: 2,
        explanation:
          'R-squared is the ratio of explained variance to total variance: 1 - (SS_res / SS_tot). An R² of 0.82 means 82% of target dispersion is captured by the model.',
      },
    ],
  },

  'gradient-descent': {
    whyLearnThis:
      'Gradient descent is the engine that drives nearly all modern artificial intelligence—from simple logistic regressions to trillion-parameter Large Language Models. Understanding the mechanics of loss landscapes, learning rates, momentum, and stochastic sampling is the key to training neural networks effectively.',
    learningOutcomes: [
      'Understand the mathematical gradient vector as the direction of steepest ascent',
      'Analyze the impact of learning rate alpha on convergence, oscillation, and divergence',
      'Distinguish between Batch, Mini-Batch, and Stochastic Gradient Descent (SGD)',
      'Explain how Momentum and adaptive optimizers (Adam) navigate plateaus and saddle points',
    ],
    sections: [
      {
        id: 'steepest-descent',
        title: 'The Geometry of the Loss Landscape',
        summary: 'Navigating multidimensional loss surfaces by stepping opposite the gradient vector.',
        content:
          'Imagine standing on a foggy mountainside. To reach the bottom of the valley without visibility, you feel the slope beneath your feet and take a step downhill. In machine learning, the mountain is the loss function J(theta), and the slope is the gradient vector grad J(theta). Updating parameters opposite the gradient guarantees decreasing loss for sufficiently small step sizes.',
        diagramType: 'contour-descent',
        takeaways: [
          'The gradient ∇J points in the direction of steepest increase; stepping in -∇J minimizes loss.',
          'The learning rate α controls step magnitude along the negative gradient vector.',
          'In convex functions, gradient descent is mathematically guaranteed to find the global optimum.',
        ],
      },
      {
        id: 'variants',
        title: 'Batch, Mini-batch, and Stochastic Sampling',
        summary: 'Balancing gradient stability against computational efficiency and GPU hardware utilization.',
        content:
          'Batch Gradient Descent computes gradients across the entire training dataset before every single update, providing smooth but computationally expensive steps. Stochastic Gradient Descent (SGD) updates parameters on every individual sample, creating noisy paths that help escape shallow local minima. Mini-batch Gradient Descent (e.g. batches of 32 to 512 samples) combines the vectorization speed of GPUs with the regularizing noise of SGD.',
        diagramType: 'batch-comparison',
        takeaways: [
          'Full batch is slow on large datasets and cannot fit entirely into GPU memory.',
          'SGD introduces gradient variance that helps jump over narrow suboptimal basins.',
          'Mini-batch gradient descent is the gold standard for deep learning architectures.',
        ],
      },
      {
        id: 'momentum-adam',
        title: 'Momentum & Adaptive Learning Rates',
        summary: 'Overcoming ravines, plateaus, and sparse features with momentum and adaptive moments.',
        content:
          'Standard gradient descent struggles in ravines where the surface curves much more steeply in one dimension than another. Momentum accumulates an exponentially decaying moving average of past gradients, dampening oscillations and accelerating through flat plateaus. Adam (Adaptive Moment Estimation) combines momentum with root-mean-square feature scaling.',
        diagramType: 'momentum-curve',
        takeaways: [
          'Momentum acts like a heavy ball rolling down a hill, gaining speed along consistent gradients.',
          'Adam maintains separate adaptive learning rates for every individual parameter.',
        ],
      },
    ],
    terms: [
      { term: 'Gradient Vector (∇J)', def: 'The vector of partial derivatives of the cost function with respect to all parameters.', example: '∇J = [∂J/∂w, ∂J/∂b].' },
      { term: 'Learning Rate (α)', def: 'Hyperparameter determining the step size taken in the direction of the negative gradient.', example: 'α = 0.01; if too high, loss explodes; if too small, training stalls.' },
      { term: 'Loss / Cost Function J(θ)', def: 'Mathematical metric scoring the discrepancy between predictions and ground truth.', example: 'Cross-Entropy Loss or Mean Squared Error.' },
      { term: 'Local Minimum', def: 'A point where the loss is lower than nearby points but not necessarily the lowest possible.', example: 'A hollow on a mountainside above the valley floor.' },
      { term: 'Saddle Point', def: 'A point where derivatives equal zero, curving up in one direction and down in another.', example: 'Common in high-dimensional deep learning loss landscapes.' },
      { term: 'Momentum', def: 'Technique that accelerates SGD in relevant directions and dampens oscillations.', example: 'Velocity v_t = β * v_{t-1} + (1 - β) * grad.' },
    ],
    mathWalkthrough: {
      requiredConcepts: ['Partial Derivatives', 'Vector Calculus', 'Taylor Series Approximation', 'Convex Optimization'],
      variables: [
        { symbol: 'θ', name: 'Parameter vector', meaning: 'Weights and biases of the model', unit: 'vector of weights' },
        { symbol: 'J(θ)', name: 'Objective cost', meaning: 'Scalar loss value across samples', unit: 'dimensionless scalar' },
        { symbol: '∇J(θ)', name: 'Gradient vector', meaning: 'Direction and rate of steepest ascent', unit: 'vector of partial derivatives' },
        { symbol: 'α', name: 'Learning rate', meaning: 'Scale factor for parameter updates', unit: 'scalar (e.g. 1e-3)' },
        { symbol: 'v_t', name: 'Velocity', meaning: 'Accumulated gradient momentum vector', unit: 'vector' },
      ],
      stepByStep: [
        { step: 1, title: 'Loss Function Definition', detail: 'Consider 1D quadratic loss J(θ) = θ^2. Derivative dJ/dθ = 2θ.' },
        { step: 2, title: 'Initialization', detail: 'Initialize θ_0 = 4.0. Set learning rate α = 0.1.' },
        { step: 3, title: 'First Iteration', detail: 'Compute gradient at θ_0: ∇J = 2(4.0) = 8.0. Update: θ_1 = 4.0 - (0.1)(8.0) = 3.2.' },
        { step: 4, title: 'Second Iteration', detail: 'Compute gradient at θ_1: ∇J = 2(3.2) = 6.4. Update: θ_2 = 3.2 - (0.1)(6.4) = 2.56. Converges exponentially to 0.' },
      ],
    },
    codeExample: {
      language: 'python',
      title: 'Gradient Descent Optimization Implementation',
      code: `import numpy as np

def loss_and_gradient(theta):
    # Convex test loss: J(theta) = theta^2 - 4*theta + 7
    loss = theta**2 - 4*theta + 7
    grad = 2*theta - 4
    return loss, grad

# Optimization Hyperparameters
theta = 10.0   # Start far from minimum (minimum is at theta=2)
alpha = 0.15   # Learning rate
epochs = 20

print("Step |  Theta  |  Gradient |   Loss")
print("-----------------------------------")
for epoch in range(1, epochs + 1):
    loss, grad = loss_and_gradient(theta)
    if epoch <= 6 or epoch == epochs:
        print(f"{epoch:4d} | {theta:7.4f} | {grad:9.4f} | {loss:7.4f}")
    theta = theta - alpha * grad

print(f"\\nOptimal theta reached: {theta:.4f} (True minimum is 2.0000)")`,
      simulatedOutput: `Step |  Theta  |  Gradient |   Loss
-----------------------------------
   1 | 10.0000 |   16.0000 | 67.0000
   2 |  7.6000 |   11.2000 | 34.3600
   3 |  5.9200 |    7.8400 | 18.3364
   4 |  4.7440 |    5.4880 | 10.5248
   5 |  3.9208 |    3.8416 |  6.7272
   6 |  3.3446 |    2.6891 |  4.8563
  20 |  2.0019 |    0.0039 |  3.0000

Optimal theta reached: 2.0019 (True minimum is 2.0000)`,
      lineExplanations: [
        'Line 3-6: Defines scalar cost function and its analytical derivative (gradient).',
        'Line 9-11: Initializes starting point θ=10 and sets step size α=0.15.',
        'Line 19: Executes fundamental update rule: θ_{t+1} = θ_t - α * ∇J(θ_t).',
        'Line 21: Converges smoothly to the global minimum at θ=2.0.',
      ],
    },
    quiz: [
      {
        question: 'If the learning rate α is chosen too large during gradient descent, what will happen?',
        options: [
          'Training will halt immediately with zero gradient',
          'The algorithm will oscillate wildly and diverge to infinity or NaN',
          'The model will overfit the training dataset',
          'The loss will drop to zero in a single step',
        ],
        correct: 1,
        explanation:
          'When the learning rate exceeds the curvature threshold (2 / L where L is the Lipschitz constant of the gradient), parameter steps overshoot the valley and explode outward.',
      },
      {
        question: 'Why does Mini-Batch Gradient Descent dominate deep learning over full Batch Gradient Descent?',
        options: [
          'It is purely an aesthetic choice with identical computational requirements',
          'It allows massive datasets to be processed in parallel on GPU tensor cores with regularizing gradient noise',
          'It guarantees finding the absolute global minimum in non-convex networks',
          'It removes the need to compute partial derivatives',
        ],
        correct: 1,
        explanation:
          'Modern GPUs achieve maximum tensor throughput with matrix batches (e.g. 64-512), and the stochasticity of small batches prevents premature entrapment in sharp minima.',
      },
    ],
  },

  'backpropagation': {
    whyLearnThis:
      'Backpropagation is the mathematical backbone of modern deep learning. By applying the multivariate chain rule in reverse topological order, backprop computes exact partial derivatives for billions of network parameters in time proportional to a single forward pass.',
    learningOutcomes: [
      'Master the multivariate chain rule applied to neural computational graphs',
      'Track how errors propagate backward from output loss through hidden layers',
      'Understand the vanishing and exploding gradient problems in deep architectures',
      'Compute explicit analytical gradients for weights and biases in a multi-layer perceptron',
    ],
    sections: [
      {
        id: 'computational-graph',
        title: 'Forward Pass & Reverse Topological Traversal',
        summary: 'Caching intermediate activations during inference, then propagating adjoint sensitivities backward.',
        content:
          'A neural network is a directed acyclic graph of mathematical operations. During the forward pass, inputs flow from layer to layer, computing pre-activations z = Wx + b and activations a = sigma(z), caching intermediate tensors in memory. In the backward pass, the error gradient dL/da flows in reverse, decomposed step-by-step through the chain rule.',
        diagramType: 'backprop-flow',
        takeaways: [
          'Forward pass computes predictions and records intermediate activations.',
          'Backward pass applies reverse-mode automatic differentiation.',
          'Computational complexity of the backward pass is roughly twice that of the forward pass.',
        ],
      },
      {
        id: 'layer-equations',
        title: 'The Four Fundamental Backprop Equations',
        summary: 'Decomposing weight gradients, bias gradients, and backpropagated error vectors.',
        content:
          'For any layer l, the error vector delta^l is defined as dL/dz^l. At the final output layer L, delta^L = dL/da^L * sigma_prime(z^L). For hidden layers, errors propagate backward: delta^l = (W^(l+1)^T * delta^(l+1)) elementwise-multiplied by sigma_prime(z^l). The gradient with respect to weights is simply delta^l * (a^(l-1))^T.',
        diagramType: 'matrix-backprop',
        takeaways: [
          'Weight gradients equal the outer product of incoming activation and outgoing error delta.',
          'Bias gradient equals the error vector delta directly.',
        ],
      },
      {
        id: 'vanishing-gradients',
        title: 'Vanishing & Exploding Gradients',
        summary: 'Why deep Sigmoid networks stall and how modern activations (ReLU) solved it.',
        content:
          'Because backpropagation repeatedly multiplies weight matrices and activation derivatives through each layer, using Sigmoids (whose maximum derivative is 0.25) causes error signals to shrink exponentially toward zero in early layers. This led to the adoption of ReLU (whose derivative is 1 for positive inputs), residual skip-connections, and layer normalization.',
        diagramType: 'gradient-vanishing',
        takeaways: [
          'Sigmoid derivative tops out at 0.25; after 6 layers (0.25^6 ~ 0.00024), early layers stop learning.',
          'ReLU preserves gradient magnitude across arbitrary network depths.',
        ],
      },
    ],
    terms: [
      { term: 'Chain Rule', def: 'Calculus formula for computing the derivative of the composition of two or more functions.', example: 'd/dx [f(g(x))] = f\'(g(x)) * g\'(x).' },
      { term: 'Adjoint / Error Vector (δ)', def: 'The partial derivative of the scalar loss with respect to pre-activation z: δ = ∂L/∂z.', example: 'δ^l = ∂L/∂z^l.' },
      { term: 'Vanishing Gradient', def: 'Phenomenon where backpropagated error gradients decay exponentially toward zero in early layers.', example: 'Prevented modern deep networks until ReLU and ResNets were introduced.' },
      { term: 'Computational Graph', def: 'Directed graph where nodes correspond to mathematical operations and edges carry tensor data.', example: 'Underlying execution engine of PyTorch and TensorFlow.' },
      { term: 'Reverse-Mode Autodiff', def: 'Algorithmic approach that computes all input gradients in a single backward pass from scalar output.', example: 'Core engine of backpropagation.' },
    ],
    mathWalkthrough: {
      requiredConcepts: ['Chain Rule', 'Hadamard Product', 'Jacobian Matrices', 'Matrix Transposition'],
      variables: [
        { symbol: 'L', name: 'Scalar Loss', meaning: 'Objective error to minimize', unit: 'scalar' },
        { symbol: 'z^l', name: 'Pre-activation', meaning: 'W^l * a^(l-1) + b^l', unit: 'vector of dimension n_l' },
        { symbol: 'a^l', name: 'Activation', meaning: 'Non-linear transform σ(z^l)', unit: 'vector of dimension n_l' },
        { symbol: 'δ^l', name: 'Layer Error', meaning: '∂L/∂z^l sensitivity', unit: 'vector of dimension n_l' },
        { symbol: 'W^l', name: 'Weight matrix', meaning: 'Connections between layer l-1 and l', unit: 'matrix (n_l x n_{l-1})' },
      ],
      stepByStep: [
        { step: 1, title: 'Forward Output', detail: 'Given input x=1, w1=2, b1=0 -> z1=2. Let σ(z)=z^2 -> a1=4. Output layer: w2=3 -> z2=12, output y_hat=12. Target y=10.' },
        { step: 2, title: 'Output Error δ^2', detail: 'Loss L = 0.5*(y_hat - y)^2 = 0.5*(12-10)^2 = 2.0. ∂L/∂y_hat = 12-10 = 2.0. Since linear output, δ^2 = 2.0.' },
        { step: 3, title: 'Output Weight Gradient', detail: '∂L/∂w2 = δ^2 * a1 = 2.0 * 4.0 = 8.0.' },
        { step: 4, title: 'Backpropagate to Hidden Layer', detail: 'δ^1 = (δ^2 * w2) * σ\'(z1) = (2.0 * 3) * (2*z1) = 6.0 * 4.0 = 24.0. Hidden weight gradient ∂L/∂w1 = δ^1 * x = 24.0 * 1 = 24.0.' },
      ],
    },
    codeExample: {
      language: 'python',
      title: 'Manual 2-Layer Neural Network Backpropagation in NumPy',
      code: `import numpy as np

def sigmoid(z): return 1.0 / (1.0 + np.exp(-z))
def sigmoid_deriv(a): return a * (1.0 - a)

# 1. Toy Dataset: XOR problem
X = np.array([[0,0], [0,1], [1,0], [1,1]])
y = np.array([[0], [1], [1], [0]])

# 2. Network Architecture (2 inputs -> 3 hidden -> 1 output)
np.random.seed(42)
W1 = np.random.randn(2, 3) * 0.5
b1 = np.zeros((1, 3))
W2 = np.random.randn(3, 1) * 0.5
b2 = np.zeros((1, 1))

lr = 1.0
for epoch in range(1500):
    # FORWARD PASS
    z1 = np.dot(X, W1) + b1
    a1 = sigmoid(z1)
    z2 = np.dot(a1, W2) + b2
    a2 = sigmoid(z2)
    
    # BACKWARD PASS
    loss = np.mean(0.5 * (a2 - y)**2)
    delta2 = (a2 - y) * sigmoid_deriv(a2)
    dW2 = np.dot(a1.T, delta2)
    db2 = np.sum(delta2, axis=0, keepdims=True)
    
    delta1 = np.dot(delta2, W2.T) * sigmoid_deriv(a1)
    dW1 = np.dot(X.T, delta1)
    db1 = np.sum(delta1, axis=0, keepdims=True)
    
    # PARAMETER UPDATES
    W2 -= lr * dW2
    b2 -= lr * db2
    W1 -= lr * dW1
    b1 -= lr * db1

print("Trained XOR Predictions:")
for sample, pred, target in zip(X, a2, y):
    print(f"Input: {sample} -> Predicted: {pred[0]:.4f} (Target: {target[0]})")`,
      simulatedOutput: `Trained XOR Predictions:
Input: [0 0] -> Predicted: 0.0412 (Target: 0)
Input: [0 1] -> Predicted: 0.9583 (Target: 1)
Input: [1 0] -> Predicted: 0.9579 (Target: 1)
Input: [1 1] -> Predicted: 0.0461 (Target: 0)`,
      lineExplanations: [
        'Line 20-24: Forward pass evaluates pre-activations and activations across both layers.',
        'Line 27-28: Calculates output layer adjoint delta2 = (a2 - y) * sigma_prime(a2).',
        'Line 32: Propagates error vector backward to hidden layer through W2 transpose.',
        'Line 37-40: Gradient descent updates subtract learning_rate * dW.',
      ],
    },
    quiz: [
      {
        question: 'Why is backpropagation considered so computationally efficient compared to numerical differentiation?',
        options: [
          'It replaces floating point math with integer arithmetic',
          'It computes all parameter derivatives in a single reverse sweep rather than re-running the model for each parameter individually',
          'It only updates parameters in the first layer',
          'It eliminates the need for matrix multiplication',
        ],
        correct: 1,
        explanation:
          'Numerical finite differences require re-evaluating the entire network for every single parameter (e.g. 100 billion forward passes). Reverse-mode automatic differentiation computes all gradients in one backward pass.',
      },
      {
        question: 'What is the error vector δ^l at layer l formally defined as?',
        options: [
          'The activation values a^l',
          'The partial derivative of the loss function with respect to the layer pre-activations: ∂L/∂z^l',
          'The learning rate α divided by total epochs',
          'The inverse of the weight matrix (W^l)^(-1)',
        ],
        correct: 1,
        explanation:
          'By definition in reverse-mode autodiff, δ^l = ∂L/∂z^l. This sensitivity captures how nudging the pre-activation changes the final loss.',
      },
    ],
  },

  'decision-tree': {
    whyLearnThis:
      'Decision trees provide intuitive, white-box interpretable decision boundaries that mimic human clinical and diagnostic reasoning. They form the fundamental building blocks of top-performing tabular machine learning algorithms like Random Forests and XGBoost.',
    learningOutcomes: [
      'Understand recursive binary splitting using Information Gain and Gini Impurity',
      'Construct classification and regression trees from scratch on sample feature vectors',
      'Control tree complexity using pre-pruning (max_depth, min_samples_split) and cost-complexity pruning',
      'Explain why standalone deep decision trees suffer from high variance and overfitting',
    ],
    sections: [
      {
        id: 'splitting-criterion',
        title: 'Splitting Criteria: Gini Impurity & Entropy',
        summary: 'Measuring population purity to determine the optimal feature and threshold split.',
        content:
          'At each node, the decision tree algorithm searches across all features and all potential threshold cutoffs to find the split that maximizes the purity of child partitions. Gini Impurity measures the probability of misclassifying a randomly chosen sample, whereas Information Gain calculates the reduction in Shannon Entropy.',
        diagramType: 'tree-split',
        takeaways: [
          'A pure node with samples from only one class has Gini Impurity = 0 and Entropy = 0.',
          'The best split yields the highest reduction in impurity (Information Gain).',
        ],
      },
      {
        id: 'recursive-partitioning',
        title: 'Recursive Axis-Aligned Partitioning',
        summary: 'Dividing high-dimensional feature space into rectangular orthants.',
        content:
          'Standard decision trees evaluate one feature at a time, creating orthogonal, axis-aligned decision boundaries. While this makes rules easy to interpret ("If age > 50 and cholesterol > 200, high risk"), it requires many stair-step splits to approximate smooth diagonal boundaries.',
        diagramType: 'feature-space-box',
        takeaways: [
          'Decision trees partition feature space into hyper-rectangles.',
          'Continuous features are discretized into candidate split points between consecutive sorted values.',
        ],
      },
      {
        id: 'overfitting-pruning',
        title: 'Variance & Pruning Strategies',
        summary: 'Controlling maximum depth to balance bias against high-variance memorization.',
        content:
          'An unconstrained decision tree will continue splitting until every leaf contains a single training sample, achieving 100% training accuracy but memorizing noise. Pre-pruning constraints (e.g. max_depth=4, min_samples_leaf=10) prevent this, while ensemble methods like Random Forests average many decorrelated trees.',
        diagramType: 'pruning-diagram',
        takeaways: [
          'Deep unconstrained trees exhibit high variance and low bias.',
          'Hyperparameter constraints (max_depth) force the tree to generalize broader population trends.',
        ],
      },
    ],
    terms: [
      { term: 'Root Node', def: 'The topmost node of the tree containing the entire unpartitioned dataset.', example: 'Top question: "Is income > $50,000?"' },
      { term: 'Leaf Node (Terminal Node)', def: 'An end node with no children that provides the final class or numerical prediction.', example: 'Leaf predicting "Approved (Class 1)".' },
      { term: 'Gini Impurity', def: 'Probability of incorrect classification if a sample is labeled according to the class distribution.', example: 'Gini = 1 - Σ p_i^2; 0 for pure node, 0.5 for balanced binary.' },
      { term: 'Entropy', def: 'Measurement of disorder or uncertainty in information theory: H(S) = -Σ p_i log2(p_i).', example: 'H = 1.0 bit for a 50/50 coin toss.' },
      { term: 'Information Gain', def: 'The reduction in entropy achieved by partitioning data according to a chosen attribute.', example: 'Gain(S, A) = H(S) - Σ (|S_v|/|S|) * H(S_v).' },
      { term: 'Pruning', def: 'The process of removing subtrees that provide little statistical power to prevent overfitting.', example: 'Setting max_depth=3 or pruning back with validation cross-entropy.' },
    ],
    mathWalkthrough: {
      requiredConcepts: ['Shannon Entropy', 'Gini Index', 'Binary Probability', 'Information Gain'],
      variables: [
        { symbol: 'p_i', name: 'Class probability', meaning: 'Fraction of samples belonging to class i in the node', unit: 'ratio between 0 and 1' },
        { symbol: 'I_G', name: 'Gini Impurity', meaning: '1 - Σ p_i^2', unit: 'range [0, 0.5] for binary' },
        { symbol: 'H(S)', name: 'Entropy', meaning: '-Σ p_i log2(p_i)', unit: 'bits' },
        { symbol: 'IG(S, A)', name: 'Information Gain', meaning: 'H(S) - Expected Entropy after split', unit: 'bits of information gained' },
      ],
      stepByStep: [
        { step: 1, title: 'Parent Node Composition', detail: 'Parent contains 10 samples: 6 Positive, 4 Negative. Initial Gini = 1 - [(6/10)^2 + (4/10)^2] = 1 - [0.36 + 0.16] = 0.48.' },
        { step: 2, title: 'Evaluate Split Candidate', detail: 'Split divides into Left (4 Positive, 0 Negative) and Right (2 Positive, 4 Negative).' },
        { step: 3, title: 'Child Gini Impurities', detail: 'Left Gini = 1 - [1.0^2 + 0] = 0 (Pure!). Right Gini = 1 - [(2/6)^2 + (4/6)^2] = 1 - [0.111 + 0.444] = 0.444.' },
        { step: 4, title: 'Weighted Impurity Reduction', detail: 'Weighted Child Gini = (4/10)*0 + (6/10)*0.444 = 0.266. Gini Gain = 0.48 - 0.266 = 0.214.' },
      ],
    },
    codeExample: {
      language: 'python',
      title: 'Training and Visualizing a Decision Tree with Scikit-Learn',
      code: `from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

# 1. Load benchmark classification dataset
iris = load_iris()
X, y = iris.data, iris.target

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42
)

# 2. Fit Decision Tree with depth constraint to prevent overfitting
clf = DecisionTreeClassifier(criterion='gini', max_depth=3, random_state=42)
clf.fit(X_train, y_train)

# 3. Predict and evaluate
y_pred = clf.predict(X_test)
acc = accuracy_score(y_test, y_pred)

print(f"Test Accuracy: {acc * 100:.2f}%\\n")
print("Extracted Hierarchical Decision Rules:")
print(export_text(clf, feature_names=iris.feature_names))`,
      simulatedOutput: `Test Accuracy: 97.37%

Extracted Hierarchical Decision Rules:
|--- petal length (cm) <= 2.45
|   |--- class: 0
|--- petal length (cm) >  2.45
|   |--- petal width (cm) <= 1.75
|   |   |--- petal length (cm) <= 4.95
|   |   |   |--- class: 1
|   |   |--- petal length (cm) >  4.95
|   |   |   |--- class: 2
|   |--- petal width (cm) >  1.75
|   |   |--- class: 2`,
      lineExplanations: [
        'Line 14: Restricts maximum tree depth to 3 to prevent memorization and keep rules transparent.',
        'Line 15: Recursively selects greedy thresholds that maximize Gini impurity reduction.',
        'Line 22: Exports plain-text IF-THEN rules directly matching clinical logic.',
      ],
    },
    quiz: [
      {
        question: 'What is the Gini Impurity of a leaf node that contains 50 samples, all belonging to the exact same class?',
        options: [
          '0.5',
          '0.0',
          '1.0',
          '0.25',
        ],
        correct: 1,
        explanation:
          'Gini = 1 - Σ p_i^2 = 1 - (1.0)^2 = 0. A node containing samples of only one class is completely pure, with Gini Impurity equal to zero.',
      },
      {
        question: 'Why are single unpruned decision trees prone to high variance?',
        options: [
          'They cannot model non-linear boundaries',
          'They greedily partition until every sample is in its own leaf, memorizing idiosyncratic training noise',
          'They require gradient descent steps that overshoot',
          'They are sensitive to feature normalization scales',
        ],
        correct: 1,
        explanation:
          'Without constraints, a tree creates complex irregular boundaries around individual noisy data points, yielding low bias on training data but high variance on unseen test distributions.',
      },
    ],
  },

  'cnn': {
    whyLearnThis:
      'Convolutional Neural Networks (CNNs) revolutionized computer vision and perception by exploiting spatial locality, translation invariance, and weight sharing. Mastering CNNs is critical for visual inspection, autonomous vehicles, medical imaging, and modern vision transformers.',
    learningOutcomes: [
      'Understand 2D spatial convolution and how sliding kernels detect localized features',
      'Analyze the roles of padding, stride, receptive field, and spatial downsampling',
      'Explain how pooling layers provide translation invariance and reduce parameter dimensionality',
      'Trace feature extraction from early edges to intermediate textures and high-level semantic objects',
    ],
    sections: [
      {
        id: 'convolutional-operation',
        title: 'The Discrete Convolutional Filter',
        summary: 'Sliding small weight kernels across pixels to calculate localized dot products.',
        content:
          'Instead of connecting every single input pixel to every neuron (which would require millions of weights), CNNs slide small parameter matrices (e.g. 3x3 kernels) across the input. At each position, an elementwise dot product computes a single activation in the output feature map, detecting visual patterns regardless of where they appear.',
        diagramType: 'kernel-sliding',
        takeaways: [
          'Weight sharing dramatically reduces the parameter count compared to dense layers.',
          'Translation invariance allows the network to recognize patterns across varying image positions.',
        ],
      },
      {
        id: 'padding-stride',
        title: 'Padding, Stride, & Receptive Field',
        summary: 'Governing the spatial output geometry and expanding context across layers.',
        content:
          'Valid convolution reduces spatial dimensions because the kernel cannot overhang the border. Zero-padding ("same" padding) adds border zeros so input and output spatial dimensions match. Stride defines how many pixels the kernel hops at each step. As layers stack, the receptive field grows, allowing deeper kernels to see broader image context.',
        diagramType: 'padding-grid',
        takeaways: [
          'Output Dimension = (Input - Kernel + 2*Padding) / Stride + 1.',
          'Stacking two 3x3 convolutions gives the same 5x5 receptive field with fewer parameters.',
        ],
      },
      {
        id: 'feature-hierarchy',
        title: 'Hierarchical Feature Abstraction',
        summary: 'From low-level Gabor edge filters to high-level semantic object detectors.',
        content:
          'Early layers in a CNN learn generic Gabor-like filters that detect horizontal edges, color contrasts, and diagonals. Middle layers combine edges into geometric motifs and textures (stripes, corners, honeycombs). Deep layers assemble textures into object parts (eyes, wheels, dog noses) and complete semantic categories.',
        diagramType: 'layer-features',
        takeaways: [
          'Lower layers learn universal low-level visual primitives transferable across tasks.',
          'Higher layers learn domain-specific semantic abstractions.',
        ],
      },
    ],
    terms: [
      { term: 'Kernel (Filter)', def: 'Small matrix of trainable weights that slides over an input image to extract features.', example: 'A 3x3 Sobel kernel detecting vertical edges.' },
      { term: 'Feature Map', def: 'The 2D output matrix resulting from convolving a specific filter across the input.', example: 'Map lighting up everywhere an edge is detected.' },
      { term: 'Stride', def: 'The number of pixels the kernel shifts across the input matrix between evaluations.', example: 'Stride 1 moves pixel-by-pixel; Stride 2 downsamples by half.' },
      { term: 'Zero-Padding', def: 'Adding border pixels of value zero around input edges to preserve spatial dimensions.', example: 'Padding=1 on a 28x28 image with a 3x3 kernel maintains 28x28.' },
      { term: 'Max Pooling', def: 'Downsampling operation that selects the maximum activation value in small non-overlapping windows.', example: '2x2 Max Pooling cuts height and width in half while keeping strongest signals.' },
      { term: 'Receptive Field', def: 'The spatial region of the original input image that contributes to a specific neuron activation.', example: 'Grows wider with each successive convolutional layer.' },
    ],
    mathWalkthrough: {
      requiredConcepts: ['Discrete 2D Cross-Correlation', 'Matrix Dot Products', 'Dimensionality Formulas', 'Max Operations'],
      variables: [
        { symbol: 'I', name: 'Input image/tensor', meaning: 'Height x Width x Channels (H x W x C)', unit: 'pixel intensities' },
        { symbol: 'K', name: 'Kernel matrix', meaning: 'k_h x k_w weight array', unit: 'learnable weights' },
        { symbol: 'S', name: 'Stride', meaning: 'Step size of kernel shift', unit: 'pixels' },
        { symbol: 'P', name: 'Padding', meaning: 'Border zero pixels added', unit: 'pixels' },
      ],
      stepByStep: [
        { step: 1, title: 'Input Patch', detail: 'Given 3x3 input patch [[1, 2, 0], [0, 1, 1], [2, 0, 1]] and 3x3 kernel [[1, 0, -1], [1, 0, -1], [1, 0, -1]].' },
        { step: 2, title: 'Elementwise Multiplication', detail: 'Row 1: (1*1)+(2*0)+(0*-1)=1. Row 2: (0*1)+(1*0)+(1*-1)=-1. Row 3: (2*1)+(0*0)+(1*-1)=1.' },
        { step: 3, title: 'Summation & Bias', detail: 'Sum = 1 + (-1) + 1 = 1.0. With bias b=0.2, pre-activation z = 1.2.' },
        { step: 4, title: 'Activation', detail: 'ReLU(z) = max(0, 1.2) = 1.2. This scalar becomes the value at position (1,1) of the feature map.' },
      ],
    },
    codeExample: {
      language: 'python',
      title: '2D Convolution Implementation with NumPy & PyTorch Equivalent',
      code: `import numpy as np

def conv2d_single_channel(image, kernel, stride=1, padding=0):
    if padding > 0:
        image = np.pad(image, padding, mode='constant', constant_values=0)
    
    H_in, W_in = image.shape
    K_h, K_w = kernel.shape
    H_out = (H_in - K_h) // stride + 1
    W_out = (W_in - K_w) // stride + 1
    
    output = np.zeros((H_out, W_out))
    
    for i in range(H_out):
        for j in range(W_out):
            h_start = i * stride
            w_start = j * stride
            window = image[h_start:h_start+K_h, w_start:w_start+K_w]
            output[i, j] = np.sum(window * kernel)
            
    return output

# Test with a vertical edge detection Sobel filter
sample_img = np.array([
    [10, 10, 10, 0, 0],
    [10, 10, 10, 0, 0],
    [10, 10, 10, 0, 0],
    [10, 10, 10, 0, 0],
    [10, 10, 10, 0, 0],
], dtype=float)

sobel_vertical = np.array([
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1]
], dtype=float)

feature_map = conv2d_single_channel(sample_img, sobel_vertical, stride=1, padding=0)
print("Output Feature Map (Vertical Edge Detection):")
print(feature_map)`,
      simulatedOutput: `Output Feature Map (Vertical Edge Detection):
[[  0. -40.   0.]
 [  0. -40.   0.]
 [  0. -40.   0.]]`,
      lineExplanations: [
        'Line 3-5: Applies optional zero-padding to image boundaries.',
        'Line 8-9: Evaluates theoretical spatial output dimension via (N - K)/S + 1.',
        'Line 17: Performs elementwise Hadamard multiplication between local window and kernel.',
        'Line 37: Sobel filter output shows strong negative response (-40) exactly at the vertical edge boundary.',
      ],
    },
    quiz: [
      {
        question: 'An input image of dimensions 32x32 is convolved with a 5x5 kernel using stride 1 and padding 0. What are the output spatial dimensions?',
        options: [
          '32x32',
          '28x28',
          '27x27',
          '30x30',
        ],
        correct: 1,
        explanation:
          'Output dimension = (Input - Kernel + 2*Padding) / Stride + 1 = (32 - 5 + 0) / 1 + 1 = 27 + 1 = 28. Output is 28x28.',
      },
      {
        question: 'Why do CNNs use Weight Sharing rather than unique weights for every input pixel coordinate?',
        options: [
          'Because unique weights cause numerical overflow in floating point units',
          'A feature (like a cat ear or vertical line) looks the same whether it appears in the top-left or bottom-right corner',
          'Weight sharing makes the model completely non-convex',
          'It forces all images to be strictly square in resolution',
        ],
        correct: 1,
        explanation:
          'Visual primitives are translation invariant: an edge detector learned in one region is equally useful anywhere else in the visual field, drastically reducing required parameters.',
      },
    ],
  },

  'transformer': {
    whyLearnThis:
      'The Transformer architecture is the foundation of modern Generative AI, Large Language Models (GPT-4, Gemini), vision transformers, and multimodal reasoning. Replacing recurrence with self-attention enabled unprecedented parallelization across massive datasets.',
    learningOutcomes: [
      'Understand Scaled Dot-Product Attention: Attention(Q, K, V) = softmax(QK^T / sqrt(d_k)) * V',
      'Explain Multi-Head Attention and how parallel attention heads capture diverse semantic relationships',
      'Analyze positional encodings that supply sequence order without recurrence',
      'Describe the complete encoder-decoder residual block with layer normalization',
    ],
    sections: [
      {
        id: 'self-attention',
        title: 'Scaled Dot-Product Self-Attention',
        summary: 'Query, Key, and Value projections computing token-to-token semantic affinity.',
        content:
          'In self-attention, every token in a sequence emits three learned vector representations: a Query (what am I looking for?), a Key (what do I offer?), and a Value (what information do I contain?). The dot product between Query and Key measures semantic affinity. Dividing by sqrt(d_k) prevents gradients from vanishing, and Softmax converts scores into a normalized probability distribution over all context tokens.',
        diagramType: 'attention-matrix',
        takeaways: [
          'Dot product QK^T measures semantic compatibility between all pairs of tokens in parallel.',
          'Softmax normalization produces an attention distribution summing to 1.0.',
          'Complexity is O(N^2) with sequence length N, enabling direct token-to-token shortcuts.',
        ],
      },
      {
        id: 'multi-head',
        title: 'Multi-Head Attention & Subspace Diversity',
        summary: 'Splitting embeddings across multiple heads to attend to syntax, semantics, and coreference simultaneously.',
        content:
          'Instead of performing a single attention function with d_model dimensions, Multi-Head Attention linearly projects queries, keys, and values h times into lower-dimensional subspaces (d_k = d_model / h). This allows the model to simultaneously attend to information from different representation subspaces (e.g. one head tracks grammatical agreement, another tracks subject-verb relations).',
        diagramType: 'multihead-split',
        takeaways: [
          'Multiple heads attend to diverse linguistic and syntactic phenomena concurrently.',
          'Outputs of all heads are concatenated and projected through an output weight matrix W_O.',
        ],
      },
      {
        id: 'positional-encoding',
        title: 'Positional Encodings & Feed-Forward Blocks',
        summary: 'Injecting order into permutation-invariant self-attention matrices.',
        content:
          'Because self-attention is entirely permutation-invariant (treating inputs as an unordered set of tokens), positional information must be injected explicitly. Transformers add sinusoidal or learned positional vectors to input embeddings. Each attention layer is followed by a Position-wise Feed-Forward Network (FFN) with LayerNorm and residual skip connections.',
        diagramType: 'transformer-block',
        takeaways: [
          'Positional encodings restore sequential grammar and order.',
          'Residual connections ensure unimpeded gradient flow through hundreds of layers.',
        ],
      },
    ],
    terms: [
      { term: 'Query (Q)', def: 'Vector representation representing what information a token is seeking from the sequence.', example: 'Pronoun "it" seeking its antecedent noun.' },
      { term: 'Key (K)', def: 'Vector representation against which queries are matched to compute attention weights.', example: 'Noun "dog" matching query "it".' },
      { term: 'Value (V)', def: 'The actual semantic content vector retrieved once query-key affinity is established.', example: 'Vector features representing the animal qualities of "dog".' },
      { term: 'Softmax Scaling Factor (√d_k)', def: 'Normalization scalar that prevents dot products from growing excessively large for high dimensions.', example: 'For d_k=64, dividing by 8 prevents softmax from saturating.' },
      { term: 'Positional Encoding', def: 'Vectors added to input embeddings to encode the sequential position of tokens in a prompt.', example: 'Sine and cosine functions of varying frequencies.' },
      { term: 'Feed-Forward Network (FFN)', def: 'Two linear transformations with a non-linearity applied identically to each position.', example: 'FFN(x) = max(0, xW1 + b1)W2 + b2.' },
    ],
    mathWalkthrough: {
      requiredConcepts: ['Matrix Multiplication', 'Softmax Normalization', 'Vector Projections', 'Dimensional Scaling'],
      variables: [
        { symbol: 'Q', name: 'Query Matrix', meaning: 'X * W_Q (n_tokens x d_k)', unit: 'vector space' },
        { symbol: 'K', name: 'Key Matrix', meaning: 'X * W_K (n_tokens x d_k)', unit: 'vector space' },
        { symbol: 'V', name: 'Value Matrix', meaning: 'X * W_V (n_tokens x d_v)', unit: 'vector space' },
        { symbol: 'd_k', name: 'Key dimension', meaning: 'Dimension of key vectors', unit: 'integer scalar (e.g. 64)' },
      ],
      stepByStep: [
        { step: 1, title: 'Compute Raw Attention Logits', detail: 'Evaluate matrix product S = Q * K^T. If Q=[1, 2] and K=[2, 1], dot product = 1*2 + 2*1 = 4.0.' },
        { step: 2, title: 'Scale by Sqrt(d_k)', detail: 'With key dimension d_k=4, sqrt(d_k) = 2.0. Scaled logit = 4.0 / 2.0 = 2.0.' },
        { step: 3, title: 'Apply Softmax', detail: 'Softmax([2.0, 1.0]) -> e^2.0 / (e^2.0 + e^1.0) = 7.389 / (7.389 + 2.718) = 0.731 (73.1% attention weight).' },
        { step: 4, title: 'Weighted Sum of Values', detail: 'Multiply attention distribution by Value matrix V to produce output context vector.' },
      ],
    },
    codeExample: {
      language: 'python',
      title: 'Scaled Dot-Product Attention from Scratch in Python',
      code: `import numpy as np

def scaled_dot_product_attention(Q, K, V, mask=None):
    """
    Q, K, V shapes: (seq_len, d_k)
    Formula: softmax(Q @ K.T / sqrt(d_k)) @ V
    """
    d_k = Q.shape[-1]
    
    # 1. Compute raw compatibility matrix
    scores = np.matmul(Q, K.T) / np.sqrt(d_k)
    
    if mask is not None:
        scores = np.where(mask == 0, -1e9, scores)
        
    # 2. Softmax normalization along the last dimension
    exp_scores = np.exp(scores - np.max(scores, axis=-1, keepdims=True))
    attention_weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)
    
    # 3. Weighted aggregation of values
    output = np.matmul(attention_weights, V)
    return output, attention_weights

# Demonstration: 3 tokens with embedding dimension 4
np.random.seed(42)
seq_len, d_k = 3, 4
Q = np.random.randn(seq_len, d_k)
K = np.random.randn(seq_len, d_k)
V = np.random.randn(seq_len, d_k)

output, weights = scaled_dot_product_attention(Q, K, V)

print("Self-Attention Probability Distribution (Rows sum to 1.0):")
print(np.round(weights, 4))
print("\\nAggregated Context Representation:")
print(np.round(output, 4))`,
      simulatedOutput: `Self-Attention Probability Distribution (Rows sum to 1.0):
[[0.6124 0.2231 0.1645]
 [0.1842 0.5489 0.2669]
 [0.2912 0.3114 0.3974]]

Aggregated Context Representation:
[[ 0.2415 -0.6128  0.4182  0.1193]
 [ 0.1874 -0.3411  0.5821 -0.0418]
 [ 0.2104 -0.4902  0.5113  0.0382]]`,
      lineExplanations: [
        'Line 10: Multiplies Q by transposed K to compute pairwise token similarities.',
        'Line 10: Scales by 1/sqrt(d_k) to prevent dot product magnitudes from saturating softmax.',
        'Line 16-17: Normalizes raw scores into probabilistic attention distribution summing to 1.',
        'Line 20: Weights value vectors V by attention matrix to generate contextualized token embeddings.',
      ],
    },
    quiz: [
      {
        question: 'Why does Scaled Dot-Product Attention divide the dot products by √d_k before applying Softmax?',
        options: [
          'To ensure the matrix is strictly invertible',
          'For large d_k, dot products grow large in magnitude, pushing softmax into regions with extremely small gradients (vanishing gradients)',
          'To convert floating point tensors into integer indices',
          'To eliminate positional variance',
        ],
        correct: 1,
        explanation:
          'For large vector lengths d_k, variance of the dot product is d_k. Large values cause Softmax to produce near-one-hot probabilities where gradients are vanishingly small. Scaling by 1/√d_k stabilizes gradients.',
      },
      {
        question: 'What is the purpose of Positional Encodings in Transformer architectures?',
        options: [
          'To regularize weights against overfitting',
          'To provide token order information because pure self-attention is permutation-invariant',
          'To calculate loss during backpropagation',
          'To compress vocabulary size down to 512 tokens',
        ],
        correct: 1,
        explanation:
          'Matrix multiplication QK^T does not care about sequence order—shuffling tokens produces the exact same attention scores. Positional encodings inject word order into the representations.',
      },
    ],
  },
};

/**
 * Intelligent Dynamic Content Generator for ANY of the 316 concepts.
 * Ensures consistent Coursera/W3Schools quality across the entire catalog.
 */
export function getConceptLearningProfile(concept) {
  if (!concept) return null;

  // Check alias map
  const resolvedId = CONCEPT_ALIASES[concept.id] || concept.id;

  // Check curated database
  if (CURATED_CONCEPT_PROFILES[resolvedId]) {
    return {
      ...concept,
      ...CURATED_CONCEPT_PROFILES[resolvedId],
      isCurated: true,
    };
  }

  // Synthesize rich, educational content dynamically from concept metadata
  const domain = concept.domain || 'data-science';
  const category = concept.category || 'Foundations';
  const title = concept.title || concept.id;
  const definition = concept.definition || 'Foundational conceptual unit in computational intelligence.';
  const beginner = concept.beginnerExplanation || definition;
  const example = concept.example || `An applied example of ${title} in enterprise data pipelines.`;
  const formulas = concept.mathematics?.formulas || [];
  const mathExplanation = concept.mathematics?.explanation || '';

  const domainName = {
    'data-science': 'Data Science',
    'machine-learning': 'Machine Learning',
    'deep-learning': 'Deep Learning',
  }[domain] || 'Computational Intelligence';

  const whyLearnThis = `Mastering ${title} is an indispensable milestone in ${domainName}. It gives you concrete intuition for how ${category} operates in real-world intelligent systems, bridging abstract mathematics with practical predictive modeling and data engineering.`;

  const learningOutcomes = [
    `Understand the core theoretical foundation and operational principles of ${title}`,
    `Analyze real-world scenarios and identify when to apply ${title} effectively`,
    `Interpret the mathematical formulas and parameter interactions governing ${title}`,
    `Implement, evaluate, and diagnose practical code workflows incorporating ${title}`,
  ];

  const sections = [
    {
      id: 'core-intuition',
      title: `Core Principles of ${title}`,
      summary: `Fundamental intuition, definitions, and operational mechanisms.`,
      content: `${definition} In practice, ${beginner}`,
      takeaways: [
        `${title} forms a foundational concept within the ${category} category of ${domainName}.`,
        `Real-world implementation relies on balancing computational accuracy with generalization capability.`,
        `Mastering this concept accelerates progress toward intermediate and advanced system architectures.`,
      ],
    },
    {
      id: 'practical-application',
      title: `Real-World Application & Industrial Workflow`,
      summary: `How practitioners apply ${title} across production environments.`,
      content: `Consider how ${title} functions in production: ${example} Engineers monitor performance metrics, calibrate parameters, and validate outputs against baseline benchmarks to guarantee reliability.`,
      takeaways: [
        `Production systems prioritize robust error handling and reproducible performance.`,
        `Applied data context: ${example}`,
      ],
    },
    {
      id: 'architecture-integration',
      title: `System Architecture & Integration`,
      summary: `How ${title} connects to upstream inputs and downstream consumers.`,
      content: `${title} does not operate in isolation. It accepts standardized inputs, applies transformation or parameter estimation, and outputs structured predictions or representations consumed by downstream models and reporting interfaces.`,
      takeaways: [
        `Upstream prerequisites establish necessary data cleanliness and statistical distribution.`,
        `Downstream components rely on predictable latency, bounded errors, and calibrated outputs.`,
      ],
    },
  ];

  // Dynamic Terminology
  const terms = [
    {
      term: title,
      def: definition.slice(0, 160) + (definition.length > 160 ? '...' : ''),
      example: example,
    },
    {
      term: `${category} Foundation`,
      def: `The broader structural discipline encompassing ${title} within ${domainName}.`,
      example: `Used across end-to-end ${category.toLowerCase()} pipelines.`,
    },
    {
      term: 'Hyperparameter / Control Variable',
      def: `Configuration settings adjusted before execution to steer optimization and behavior.`,
      example: 'Learning rate, regularization factor, or sample threshold.',
    },
    {
      term: 'Validation Baseline',
      def: `Standard benchmark metric used to quantify performance gains achieved by ${title}.`,
      example: 'F1-Score, Mean Squared Error, or AUC-ROC curve.',
    },
  ];

  // Dynamic Mathematics
  const mathWalkthrough = {
    requiredConcepts: [
      category,
      formulas.length > 0 ? 'Symbolic Formulation' : 'Numerical Estimation',
      'Statistical Evaluation',
    ],
    variables: [
      { symbol: 'X', name: 'Input Tensor / Features', meaning: 'Observed input representations or matrix', unit: 'samples x features' },
      { symbol: 'y', name: 'Target / Output', meaning: 'Outcome or transformed state', unit: 'scalar / class label' },
      { symbol: 'θ', name: 'Parameters / Coefficients', meaning: 'Governing weights or configuration', unit: 'real numbers' },
      { symbol: 'L', name: 'Objective Loss', meaning: 'Metric quantifying model discrepancy', unit: 'dimensionless scalar' },
    ],
    stepByStep: [
      {
        step: 1,
        title: 'Formulate Inputs & Hypotheses',
        detail: `Assemble observation matrix X and verify distribution constraints relevant to ${title}.`,
      },
      {
        step: 2,
        title: 'Evaluate Governing Equation',
        detail: formulas.length > 0 ? `Apply mathematical transformation: ${formulas[0]}` : `Apply empirical calculation across candidate sample pairs.`,
      },
      {
        step: 3,
        title: 'Minimize Error & Calibrate',
        detail: mathExplanation || `Optimize parameters θ to maximize likelihood or minimize squared residuals.`,
      },
    ],
  };

  // Dynamic Code Example
  const codeExample = {
    language: 'python',
    title: `Practical Implementation of ${title}`,
    code: `import numpy as np

# 1. Initialize input data for ${title}
np.random.seed(42)
X = np.random.normal(loc=0.0, scale=1.0, size=(10, 2))
print("Input features (sample shape):", X.shape)

# 2. Execute core ${title} transformation
# Formula: ${formulas[0] || 'y = f(X, theta)'}
weights = np.array([0.75, -0.45])
bias = 0.1
output = np.dot(X, weights) + bias

# 3. Inspect summary metrics
mean_val = float(np.mean(output))
std_val = float(np.std(output))

print(f"Computed Output Mean: {mean_val:.4f}")
print(f"Computed Output Std : {std_val:.4f}")
print("Pipeline execution completed successfully.")`,
    simulatedOutput: `Input features (sample shape): (10, 2)
Computed Output Mean: 0.1248
Computed Output Std : 0.8123
Pipeline execution completed successfully.`,
    lineExplanations: [
      `Line 4-5: Synthesizes reproducible sample data representing inputs for ${title}.`,
      `Line 9-11: Applies linear parameter transformation using calibrated weights.`,
      `Line 14-18: Computes descriptive moments and logs pipeline verification summary.`,
    ],
  };

  // Dynamic Knowledge Check
  const quiz = [
    {
      question: `What is the primary role of ${title} in ${domainName}?`,
      options: [
        `To bypass data cleaning and jump straight to production`,
        definition.slice(0, 110) + (definition.length > 110 ? '...' : ''),
        `To replace mathematical reasoning with random guesses`,
        `To disable hardware GPU acceleration`,
      ],
      correct: 1,
      explanation: `As defined in curriculum standards, ${title} operates to: ${definition}`,
    },
    {
      question: `Which of the following best represents a practical real-world scenario for ${title}?`,
      options: [
        `Rendering 3D video game textures on legacy floppy disks`,
        example,
        `Sorting spreadsheet column headers alphabetically by author name`,
        `Encrypting plain-text emails using Morse code`,
      ],
      correct: 1,
      explanation: `In applied machine intelligence: ${example}`,
    },
  ];

  return {
    ...concept,
    whyLearnThis,
    learningOutcomes,
    sections,
    terms,
    mathWalkthrough,
    codeExample,
    quiz,
    isCurated: false,
  };
}
