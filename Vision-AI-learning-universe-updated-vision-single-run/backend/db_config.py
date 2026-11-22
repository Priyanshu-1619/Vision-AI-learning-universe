"""
Database configuration and path resolution for AI Learning Universe.
Supports configurable SQLite paths via:
1. SQLITE_PATH / SQLITE_DB_PATH / DATABASE_PATH
2. DATABASE_URL (e.g. sqlite:////var/data/learner_progress.db)
3. DATA_DIR environment variable (e.g. Render Persistent Disk /var/data)
4. Default fallback: backend/data/learner_progress.db
"""
from __future__ import annotations

import os
from pathlib import Path


def get_data_dir() -> Path:
    """Resolve base data directory, creating it if it does not exist."""
    custom_dir = os.environ.get("DATA_DIR")
    if custom_dir and custom_dir.strip():
        d = Path(custom_dir.strip()).resolve()
    else:
        d = Path(__file__).resolve().parent / "data"
    d.mkdir(parents=True, exist_ok=True)
    return d


def get_db_path() -> Path:
    """Resolve SQLite database file path from environment variables with fallback."""
    # 1. Direct explicit SQLite path overrides
    for env_key in ("SQLITE_PATH", "SQLITE_DB_PATH", "DATABASE_PATH"):
        raw = os.environ.get(env_key)
        if raw and raw.strip():
            p = Path(raw.strip()).resolve()
            p.parent.mkdir(parents=True, exist_ok=True)
            return p

    # 2. DATABASE_URL if configured as sqlite URI (e.g. sqlite:////data/learner_progress.db)
    db_url = os.environ.get("DATABASE_URL", "").strip()
    if db_url.startswith("sqlite:///"):
        clean_path = db_url[len("sqlite:///"):]
        if not clean_path.startswith("/") and os.name != "nt":
            clean_path = "/" + clean_path
        p = Path(clean_path).resolve()
        p.parent.mkdir(parents=True, exist_ok=True)
        return p

    # 3. Default path inside data dir
    data_dir = get_data_dir()
    db_file = data_dir / "learner_progress.db"
    db_file.parent.mkdir(parents=True, exist_ok=True)
    return db_file
