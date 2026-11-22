"""Statistics, Probability Distributions, Polynomial Regression & Loss Surface Service."""
from __future__ import annotations

import math
from typing import Any
import numpy as np
from scipy import stats
from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.preprocessing import PolynomialFeatures


def compute_descriptive_stats(values: list[float]) -> dict[str, Any]:
    """Calculate descriptive statistics, quartiles, and outliers for numerical data."""
    if not values or len(values) < 2:
        raise ValueError("At least 2 numerical observations are required.")

    arr = np.array(values, dtype=float)
    arr = arr[np.isfinite(arr)]
    if len(arr) < 2:
        raise ValueError("At least 2 finite numerical observations are required.")

    arr_sorted = np.sort(arr)
    n = len(arr)
    mean_val = float(np.mean(arr))
    median_val = float(np.median(arr))
    
    # Mode calculation
    mode_res = stats.mode(arr, keepdims=True)
    mode_val = float(mode_res.mode[0]) if len(mode_res.mode) > 0 else mean_val
    
    variance_val = float(np.var(arr, ddof=1)) if n > 1 else 0.0
    std_val = float(np.std(arr, ddof=1)) if n > 1 else 0.0
    
    q1 = float(np.percentile(arr, 25))
    q3 = float(np.percentile(arr, 75))
    iqr = q3 - q1
    lower_bound = q1 - 1.5 * iqr
    upper_bound = q3 + 1.5 * iqr
    
    outliers = arr[(arr < lower_bound) | (arr > upper_bound)].tolist()
    
    skewness = float(stats.skew(arr)) if std_val > 0 else 0.0
    kurtosis = float(stats.kurtosis(arr)) if std_val > 0 else 0.0

    # Build histogram bins for charting
    counts, bin_edges = np.histogram(arr, bins=min(15, max(5, n // 5)))
    hist_bins = [
        {"bin_start": float(bin_edges[i]), "bin_end": float(bin_edges[i+1]), "count": int(counts[i])}
        for i in range(len(counts))
    ]

    return {
        "count": n,
        "mean": round(mean_val, 4),
        "median": round(median_val, 4),
        "mode": round(mode_val, 4),
        "variance": round(variance_val, 4),
        "std": round(std_val, 4),
        "min": round(float(np.min(arr)), 4),
        "max": round(float(np.max(arr)), 4),
        "q1": round(q1, 4),
        "q3": round(q3, 4),
        "iqr": round(iqr, 4),
        "lower_bound": round(lower_bound, 4),
        "upper_bound": round(upper_bound, 4),
        "outliers": [round(x, 4) for x in outliers],
        "skewness": round(skewness, 4),
        "kurtosis": round(kurtosis, 4),
        "histogram": hist_bins,
    }


def compute_distribution(
    dist_type: str,
    params: dict[str, Any],
    n_points: int = 120,
) -> dict[str, Any]:
    """Generate probability density/mass functions for statistical distributions."""
    dist_type = dist_type.lower()

    if dist_type == "normal":
        mu = float(params.get("mu", 0.0))
        sigma = max(0.01, float(params.get("sigma", 1.0)))
        x = np.linspace(mu - 4 * sigma, mu + 4 * sigma, n_points)
        pdf = stats.norm.pdf(x, loc=mu, scale=sigma)
        cdf = stats.norm.cdf(x, loc=mu, scale=sigma)
        return {
            "type": "normal",
            "x": x.tolist(),
            "pdf": pdf.tolist(),
            "cdf": cdf.tolist(),
            "stats": {"mean": mu, "variance": sigma**2, "std": sigma},
        }

    elif dist_type == "binomial":
        n_trials = max(1, min(100, int(params.get("n", 20))))
        p = max(0.0, min(1.0, float(params.get("p", 0.5))))
        k = np.arange(0, n_trials + 1)
        pmf = stats.binom.pmf(k, n_trials, p)
        cdf = stats.binom.cdf(k, n_trials, p)
        return {
            "type": "binomial",
            "x": k.tolist(),
            "pdf": pmf.tolist(),
            "cdf": cdf.tolist(),
            "stats": {"mean": n_trials * p, "variance": n_trials * p * (1 - p)},
        }

    elif dist_type == "poisson":
        lam = max(0.1, min(50.0, float(params.get("lambda", 4.0))))
        k_max = int(max(15, lam + 4 * math.sqrt(lam)))
        k = np.arange(0, k_max + 1)
        pmf = stats.poisson.pmf(k, lam)
        cdf = stats.poisson.cdf(k, lam)
        return {
            "type": "poisson",
            "x": k.tolist(),
            "pdf": pmf.tolist(),
            "cdf": cdf.tolist(),
            "stats": {"mean": lam, "variance": lam},
        }

    elif dist_type == "clt":
        # Central Limit Theorem simulation: draw sample means from skewed uniform/exponential
        pop_type = str(params.get("population", "uniform"))
        sample_size = max(2, min(200, int(params.get("sample_size", 30))))
        num_simulations = max(100, min(2000, int(params.get("simulations", 500))))
        rng = np.random.default_rng(int(params.get("seed", 42)))

        if pop_type == "exponential":
            pop_samples = rng.exponential(scale=2.0, size=(num_simulations, sample_size))
        elif pop_type == "bimodal":
            c1 = rng.normal(loc=-2.0, scale=0.8, size=(num_simulations, sample_size))
            c2 = rng.normal(loc=2.0, scale=0.8, size=(num_simulations, sample_size))
            mask = rng.binomial(1, 0.5, size=(num_simulations, sample_size))
            pop_samples = mask * c1 + (1 - mask) * c2
        else:
            pop_samples = rng.uniform(low=0.0, high=10.0, size=(num_simulations, sample_size))

        sample_means = np.mean(pop_samples, axis=1)
        counts, bin_edges = np.histogram(sample_means, bins=25, density=True)
        bin_centers = 0.5 * (bin_edges[:-1] + bin_edges[1:])

        mean_of_means = float(np.mean(sample_means))
        std_of_means = float(np.std(sample_means))
        theoretical_gaussian = stats.norm.pdf(bin_centers, loc=mean_of_means, scale=std_of_means)

        return {
            "type": "clt",
            "population": pop_type,
            "sample_size": sample_size,
            "simulations": num_simulations,
            "bin_centers": bin_centers.tolist(),
            "empirical_density": counts.tolist(),
            "theoretical_gaussian": theoretical_gaussian.tolist(),
            "stats": {
                "mean_of_means": round(mean_of_means, 4),
                "std_of_means": round(std_of_means, 4),
            },
        }

    else:
        raise ValueError(f"Unknown distribution type '{dist_type}'.")


def compute_polynomial_regression(
    points: list[list[float]],
    degree: int = 1,
    reg_type: str = "none",
    alpha: float = 0.0,
) -> dict[str, Any]:
    """Fit polynomial regression with optional Ridge/Lasso regularization."""
    if not points or len(points) < degree + 1:
        raise ValueError(f"At least {degree + 1} data points required for degree {degree}.")

    arr = np.array(points, dtype=float)
    x = arr[:, 0].reshape(-1, 1)
    y = arr[:, 1]

    degree = max(1, min(10, int(degree)))
    poly = PolynomialFeatures(degree=degree, include_bias=False)
    X_poly = poly.fit_transform(x)

    alpha = max(0.0, float(alpha))
    if reg_type == "ridge" and alpha > 0:
        model = Ridge(alpha=alpha)
    elif reg_type == "lasso" and alpha > 0:
        model = Lasso(alpha=alpha, max_iter=2000)
    else:
        model = LinearRegression()

    model.fit(X_poly, y)
    y_pred = model.predict(X_poly)

    # Generate smooth curve for plotting
    x_min, x_max = float(np.min(x)), float(np.max(x))
    margin = (x_max - x_min) * 0.1 if x_max > x_min else 1.0
    x_smooth = np.linspace(x_min - margin, x_max + margin, 150).reshape(-1, 1)
    x_smooth_poly = poly.transform(x_smooth)
    y_smooth = model.predict(x_smooth_poly)

    mse = float(np.mean((y - y_pred) ** 2))
    mae = float(np.mean(np.abs(y - y_pred)))
    y_var = float(np.var(y))
    r2 = 1.0 - (mse / y_var) if y_var > 1e-12 else 1.0

    residuals = [
        {"x": float(x[i, 0]), "y_actual": float(y[i]), "y_pred": float(y_pred[i]), "residual": float(y[i] - y_pred[i])}
        for i in range(len(y))
    ]

    return {
        "degree": degree,
        "reg_type": reg_type,
        "alpha": alpha,
        "intercept": round(float(model.intercept_), 4),
        "coefficients": [round(float(c), 4) for c in model.coef_],
        "mse": round(mse, 4),
        "mae": round(mae, 4),
        "r2": round(r2, 4),
        "smooth_curve": {"x": x_smooth.flatten().tolist(), "y": y_smooth.tolist()},
        "residuals": residuals,
    }


def compute_loss_surface_3d(
    points: list[list[float]],
    w_range: list[float] = [-2.0, 4.0],
    b_range: list[float] = [-3.0, 3.0],
    n_grid: int = 25,
) -> dict[str, Any]:
    """Compute 3D MSE bowl loss surface over (w, b) parameter grid."""
    if not points or len(points) < 2:
        raise ValueError("At least 2 observations required.")

    arr = np.array(points, dtype=float)
    x = arr[:, 0]
    y = arr[:, 1]
    n = len(x)

    w_vals = np.linspace(w_range[0], w_range[1], n_grid)
    b_vals = np.linspace(b_range[0], b_range[1], n_grid)
    W, B = np.meshgrid(w_vals, b_vals)

    # Vectorized MSE surface calculation: (1/n) * sum_i (w*x_i + b - y_i)^2
    Z = np.zeros_like(W)
    for i in range(n):
        pred = W * x[i] + B
        Z += (pred - y[i]) ** 2
    Z = Z / n

    # OLS analytical optimum
    A = np.vstack([x, np.ones(n)]).T
    w_opt, b_opt = np.linalg.lstsq(A, y, rcond=None)[0]
    min_loss = float(np.mean((w_opt * x + b_opt - y) ** 2))

    return {
        "w_grid": w_vals.tolist(),
        "b_grid": b_vals.tolist(),
        "z_surface": Z.tolist(),
        "optimum": {
            "w": round(float(w_opt), 4),
            "b": round(float(b_opt), 4),
            "min_loss": round(min_loss, 4),
        },
    }
