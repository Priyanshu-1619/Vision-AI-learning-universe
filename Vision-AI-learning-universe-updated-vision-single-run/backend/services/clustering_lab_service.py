"""Unsupervised Clustering Laboratory Service — DBSCAN & Density Analysis."""
from __future__ import annotations

from typing import Any
import numpy as np
from sklearn.cluster import DBSCAN


def run_dbscan(
    points: list[list[float]],
    eps: float = 0.5,
    min_samples: int = 5,
) -> dict[str, Any]:
    """Execute DBSCAN on 2D data points, partitioning into Core, Border, and Noise."""
    if not points or len(points) < 4:
        raise ValueError("At least 4 data points are required for DBSCAN clustering.")

    X = np.array(points, dtype=float)
    eps = max(0.05, float(eps))
    min_samples = max(2, int(min_samples))

    db = DBSCAN(eps=eps, min_samples=min_samples).fit(X)
    labels = db.labels_

    core_samples_mask = np.zeros_like(labels, dtype=bool)
    core_samples_mask[db.core_sample_indices_] = True

    n_clusters = len(set(labels)) - (1 if -1 in labels else 0)
    n_noise = int(np.sum(labels == -1))

    # Categorize points: 0 = noise, 1 = border, 2 = core
    point_categories = []
    for i, lbl in enumerate(labels):
        if lbl == -1:
            point_categories.append("noise")
        elif core_samples_mask[i]:
            point_categories.append("core")
        else:
            point_categories.append("border")

    annotated_points = [
        {
            "x": float(X[i, 0]),
            "y": float(X[i, 1]),
            "cluster": int(labels[i]),
            "type": point_categories[i],
        }
        for i in range(len(X))
    ]

    return {
        "n_clusters": n_clusters,
        "n_noise": n_noise,
        "eps": eps,
        "min_samples": min_samples,
        "points": annotated_points,
    }
