"""Reinforcement Learning Gridworld MDP & Q-Learning Service."""
from __future__ import annotations

import random
from typing import Any
import numpy as np


ACTIONS = [(-1, 0), (1, 0), (0, -1), (0, 1)]  # Up, Down, Left, Right
ACTION_NAMES = ["↑", "↓", "←", "→"]


def simulate_q_learning(
    grid_size: int = 5,
    obstacles: list[list[int]] | None = None,
    start: list[int] | None = None,
    goal: list[int] | None = None,
    alpha: float = 0.1,
    gamma: float = 0.95,
    epsilon: float = 0.2,
    episodes: int = 50,
    seed: int = 42,
) -> dict[str, Any]:
    """Train tabular Q-learning on Gridworld and compute value function & optimal policy."""
    grid_size = max(3, min(8, int(grid_size)))
    rng = random.Random(seed)
    np_rng = np.random.default_rng(seed)

    start_pos = tuple(start) if start and len(start) == 2 else (0, 0)
    goal_pos = tuple(goal) if goal and len(goal) == 2 else (grid_size - 1, grid_size - 1)
    
    obstacle_set = set()
    if obstacles:
        for obs in obstacles:
            if len(obs) == 2:
                pt = (int(obs[0]), int(obs[1]))
                if pt != start_pos and pt != goal_pos:
                    obstacle_set.add(pt)
    else:
        # Default interesting obstacles
        obstacle_set = {(1, 1), (2, 1), (2, 3), (3, 3)}
        obstacle_set = {pt for pt in obstacle_set if pt[0] < grid_size and pt[1] < grid_size and pt != start_pos and pt != goal_pos}

    # Q-table: (row, col, action_idx)
    Q = np.zeros((grid_size, grid_size, 4), dtype=float)

    def is_valid(r: int, c: int) -> bool:
        return 0 <= r < grid_size and 0 <= c < grid_size and (r, c) not in obstacle_set

    episode_rewards = []
    episode_steps = []

    for ep in range(episodes):
        curr_state = start_pos
        total_reward = 0
        steps = 0
        max_steps = grid_size * grid_size * 2

        # Epsilon decay
        cur_eps = max(0.01, epsilon * (1.0 - (ep / episodes)))

        while curr_state != goal_pos and steps < max_steps:
            steps += 1
            cr, cc = curr_state

            # Action selection: epsilon-greedy
            if rng.random() < cur_eps:
                action_idx = rng.randint(0, 3)
            else:
                max_q = np.max(Q[cr, cc])
                best_actions = [a for a in range(4) if Q[cr, cc, a] == max_q]
                action_idx = rng.choice(best_actions)

            dr, dc = ACTIONS[action_idx]
            nr, nc = cr + dr, cc + dc

            if not is_valid(nr, nc):
                # Hit wall or obstacle: stay in place with penalty
                next_state = curr_state
                reward = -0.5
            elif (nr, nc) == goal_pos:
                next_state = (nr, nc)
                reward = 10.0
            else:
                next_state = (nr, nc)
                reward = -0.05  # slight movement penalty

            total_reward += reward

            # Q-learning update
            best_next_q = np.max(Q[next_state[0], next_state[1]]) if next_state != goal_pos else 0.0
            td_target = reward + gamma * best_next_q
            td_error = td_target - Q[cr, cc, action_idx]
            Q[cr, cc, action_idx] += alpha * td_error

            curr_state = next_state

        episode_rewards.append(round(total_reward, 2))
        episode_steps.append(steps)

    # Compute final State-Value surface V(s) = max_a Q(s, a)
    V = np.max(Q, axis=2)
    # Goal state has highest value
    V[goal_pos[0], goal_pos[1]] = 10.0

    # Derive optimal policy grid
    policy_grid = []
    for r in range(grid_size):
        row_policy = []
        for c in range(grid_size):
            if (r, c) == goal_pos:
                row_policy.append("★ Goal")
            elif (r, c) in obstacle_set:
                row_policy.append("■ Wall")
            else:
                best_a = int(np.argmax(Q[r, c]))
                row_policy.append(ACTION_NAMES[best_a])
        policy_grid.append(row_policy)

    # Trace final greedy trajectory from start to goal
    trajectory = [list(start_pos)]
    curr = start_pos
    trace_steps = 0
    visited = {curr}
    while curr != goal_pos and trace_steps < grid_size * grid_size:
        trace_steps += 1
        best_a = int(np.argmax(Q[curr[0], curr[1]]))
        dr, dc = ACTIONS[best_a]
        nxt = (curr[0] + dr, curr[1] + dc)
        if not is_valid(nxt[0], nxt[1]) or nxt in visited:
            break
        visited.add(nxt)
        trajectory.append(list(nxt))
        curr = nxt

    return {
        "grid_size": grid_size,
        "start": list(start_pos),
        "goal": list(goal_pos),
        "obstacles": [list(pt) for pt in obstacle_set],
        "state_values": [[round(float(v), 3) for v in row] for row in V],
        "policy_grid": policy_grid,
        "episode_rewards": episode_rewards,
        "episode_steps": episode_steps,
        "greedy_trajectory": trajectory,
        "reached_goal": curr == goal_pos,
    }
