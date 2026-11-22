#!/usr/bin/env python3
"""
AI Learning Universe — Repository Root Startup Entrypoint for Render.
Delegates cleanly to the app runner inside Vision-AI-learning-universe-updated-vision-single-run.
"""
from __future__ import annotations

import os
import runpy
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
SUBDIR = ROOT_DIR / "Vision-AI-learning-universe-updated-vision-single-run"

if (SUBDIR / "start.py").is_file():
    target_start = SUBDIR / "start.py"
    os.chdir(str(SUBDIR))
    if str(SUBDIR) not in sys.path:
        sys.path.insert(0, str(SUBDIR))
    sys.argv[0] = str(target_start)
    runpy.run_path(str(target_start), run_name="__main__")
else:
    print(f"[!] Error: Could not locate start.py inside {SUBDIR}", file=sys.stderr)
    sys.exit(1)
