"""Deep Learning Laboratory Service — Transformers & MLP Backprop."""
from __future__ import annotations

import math
from typing import Any
import numpy as np


def compute_transformer_attention(
    tokens: list[str],
    d_model: int = 16,
    n_heads: int = 2,
    causal: bool = False,
    temperature: float = 1.0,
    seed: int = 42,
) -> dict[str, Any]:
    """Calculate scaled dot-product attention scores for input tokens."""
    if not tokens:
        tokens = ["AI", "Learning", "Universe", "Transforms", "Education"]

    n_tokens = len(tokens)
    rng = np.random.default_rng(seed)

    # Deterministic token embeddings
    embeddings = rng.normal(0.0, 1.0, size=(n_tokens, d_model))
    # Normalize embeddings
    embeddings = embeddings / (np.linalg.norm(embeddings, axis=1, keepdims=True) + 1e-9)

    head_dim = d_model // n_heads
    heads_attention = []

    for h in range(n_heads):
        # Query and Key projection weights for this head
        W_q = rng.normal(0.0, 1.0 / math.sqrt(d_model), size=(d_model, head_dim))
        W_k = rng.normal(0.0, 1.0 / math.sqrt(d_model), size=(d_model, head_dim))

        Q = embeddings @ W_q
        K = embeddings @ W_k

        # Scaled dot-product: Q K^T / sqrt(d_k)
        scale = math.sqrt(head_dim) * max(0.1, float(temperature))
        scores = (Q @ K.T) / scale

        # Optional causal masking (upper triangular mask set to -infinity)
        if causal:
            mask = np.triu(np.ones((n_tokens, n_tokens), dtype=bool), k=1)
            scores[mask] = -1e9

        # Softmax along last dimension
        exp_scores = np.exp(scores - np.max(scores, axis=-1, keepdims=True))
        attn_weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)

        heads_attention.append({
            "head_index": h + 1,
            "matrix": [[round(float(v), 4) for v in row] for row in attn_weights],
        })

    # Averaged multi-head attention matrix
    all_matrices = np.array([h["matrix"] for h in heads_attention])
    avg_matrix = np.mean(all_matrices, axis=0)

    # Top relationships for each token
    relationships = []
    for i, tok in enumerate(tokens):
        row = avg_matrix[i]
        top_indices = np.argsort(row)[::-1]
        top_rel = [
            {"target_token": tokens[j], "target_index": int(j), "weight": round(float(row[j]), 4)}
            for j in top_indices[:min(3, n_tokens)]
        ]
        relationships.append({"source_token": tok, "source_index": i, "attends_to": top_rel})

    return {
        "tokens": tokens,
        "n_heads": n_heads,
        "causal": causal,
        "temperature": temperature,
        "heads": heads_attention,
        "combined_matrix": [[round(float(v), 4) for v in row] for row in avg_matrix],
        "relationships": relationships,
    }


def compute_mlp_layer_forward_backward(
    x_input: list[float],
    target: float = 1.0,
    layer_sizes: list[int] | None = None,
    activation: str = "relu",
    learning_rate: float = 0.05,
    seed: int = 42,
) -> dict[str, Any]:
    """Simulate MLP forward pass activations, loss, and backpropagation gradients."""
    if not x_input:
        x_input = [0.5, -0.2]
    if not layer_sizes:
        layer_sizes = [2, 4, 3, 1]

    rng = np.random.default_rng(seed)
    n_layers = len(layer_sizes)

    # Initialize weights and biases
    weights = []
    biases = []
    for i in range(n_layers - 1):
        w = rng.normal(0.0, 1.0 / math.sqrt(layer_sizes[i]), size=(layer_sizes[i], layer_sizes[i+1]))
        b = np.zeros(layer_sizes[i+1])
        weights.append(w)
        biases.append(b)

    def act_fn(z):
        if activation == "sigmoid":
            return 1.0 / (1.0 + np.exp(-np.clip(z, -15, 15)))
        elif activation == "tanh":
            return np.tanh(z)
        else:
            return np.maximum(0.0, z)

    def act_derivative(a):
        if activation == "sigmoid":
            return a * (1.0 - a)
        elif activation == "tanh":
            return 1.0 - a**2
        else:
            return (a > 0).astype(float)

    # Forward pass
    activations = [np.array(x_input, dtype=float)]
    for i in range(n_layers - 1):
        z = activations[-1] @ weights[i] + biases[i]
        a = act_fn(z)
        activations.append(a)

    prediction = float(activations[-1][0])
    loss = 0.5 * (prediction - target) ** 2

    # Backward pass
    gradients = []
    delta = (prediction - target) * act_derivative(activations[-1])
    for i in reversed(range(n_layers - 1)):
        dW = np.outer(activations[i], delta)
        db = delta
        gradients.insert(0, {
            "layer_index": i + 1,
            "weight_gradient_norm": round(float(np.linalg.norm(dW)), 4),
            "bias_gradient_norm": round(float(np.linalg.norm(db)), 4),
        })
        if i > 0:
            delta = (delta @ weights[i].T) * act_derivative(activations[i])

    layer_activations = [
        [round(float(v), 4) for v in a] for a in activations
    ]

    return {
        "input": x_input,
        "target": target,
        "prediction": round(prediction, 4),
        "loss": round(loss, 4),
        "activation_name": activation,
        "layer_sizes": layer_sizes,
        "layer_activations": layer_activations,
        "layer_gradients": gradients,
    }
