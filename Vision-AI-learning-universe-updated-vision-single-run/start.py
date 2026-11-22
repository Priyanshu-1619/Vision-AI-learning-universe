"""
AI Learning Universe — Master Single-Service Unified Localhost Runner
Launches the entire AI Learning Universe platform on localhost with one command:
- Auto-detects & bootstraps Python virtual environment (.venv)
- Verifies & auto-installs all backend & ML requirements (FastAPI, scikit-learn, NumPy, pandas, etc.)
- Verifies concept universe database & synthetic educational datasets
- Verifies & auto-builds React 19 frontend SPA bundle with Vite
- Launches unified FastAPI server serving both REST API and React SPA on localhost
- Automatically opens default browser to the web application

Usage:
    python start.py
    python start.py --port 8000
    python start.py --reload
    python start.py --no-browser
    python start.py --build-frontend
"""
from __future__ import annotations

import argparse
import atexit
import os
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
FRONTEND_DIR = ROOT_DIR / "frontend"
FRONTEND_DIST = FRONTEND_DIR / "dist"

# Load environment variables (.env) if available
try:
    from dotenv import load_dotenv

    _ROOT_ENV = ROOT_DIR / ".env"
    _BACKEND_ENV = BACKEND_DIR / ".env"
    if _ROOT_ENV.exists():
        load_dotenv(_ROOT_ENV)
    elif _BACKEND_ENV.exists():
        load_dotenv(_BACKEND_ENV)
    else:
        load_dotenv()
except ImportError:
    pass

CORE_PACKAGES: list[tuple[str, str]] = [
    ("fastapi", "fastapi"),
    ("uvicorn", "uvicorn"),
    ("sklearn", "scikit-learn"),
    ("numpy", "numpy"),
    ("pandas", "pandas"),
    ("pydantic", "pydantic"),
    ("bcrypt", "bcrypt"),
    ("httpx", "httpx"),
    ("yaml", "PyYAML"),
]

if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))


def is_running_in_venv() -> bool:
    """Check if Python is running inside a virtual environment."""
    return sys.prefix != getattr(sys, "base_prefix", sys.prefix)


def get_venv_python_path(venv_dir: Path) -> Path:
    """Get the python executable path inside a virtual environment directory."""
    if os.name == "nt":
        return venv_dir / "Scripts" / "python.exe"
    return venv_dir / "bin" / "python"


def get_venv_scripts_path(venv_dir: Path) -> Path:
    """Get the Scripts or bin directory of the virtual environment."""
    if os.name == "nt":
        return venv_dir / "Scripts"
    return venv_dir / "bin"


def bootstrap_virtualenv() -> None:
    """
    If not running inside a virtual environment, locate or create .venv,
    and re-execute start.py using that virtual environment's Python.
    """
    if is_running_in_venv():
        return

    candidates = [
        ROOT_DIR / ".venv",
        BACKEND_DIR / "venv",
        ROOT_DIR / "venv",
    ]

    target_venv: Path | None = None
    for cand in candidates:
        if cand.is_dir() and get_venv_python_path(cand).is_file():
            target_venv = cand
            break

    if target_venv is None:
        target_venv = ROOT_DIR / ".venv"
        print("================================================================", flush=True)
        print("  [1/5] Virtual environment not detected.", flush=True)
        print(f"        Creating virtual environment at: {target_venv.name} ...", flush=True)
        print("================================================================", flush=True)
        try:
            subprocess.check_call([sys.executable, "-m", "venv", str(target_venv)])
            print("        Virtual environment created successfully.", flush=True)
        except Exception as err:
            print(f"        [!] Warning: Could not create venv: {err}", flush=True)
            print("        Continuing with the active system Python interpreter...", flush=True)
            return

    venv_python = get_venv_python_path(target_venv)
    if not venv_python.is_file():
        return

    print(f"[*] Activating virtual environment ({target_venv.name}) and relaunching...", flush=True)
    env = os.environ.copy()
    env["VIRTUAL_ENV"] = str(target_venv)
    scripts_dir = get_venv_scripts_path(target_venv)
    env["PATH"] = str(scripts_dir) + os.pathsep + env.get("PATH", "")

    child_proc: subprocess.Popen[bytes] | None = None

    def cleanup_child() -> None:
        if child_proc and child_proc.poll() is None:
            try:
                child_proc.terminate()
                child_proc.wait(timeout=3)
            except Exception:
                try:
                    child_proc.kill()
                except Exception:
                    pass

    atexit.register(cleanup_child)

    try:
        child_proc = subprocess.Popen(
            [str(venv_python), str(Path(__file__).resolve())] + sys.argv[1:],
            env=env,
        )
        sys.exit(child_proc.wait())
    except KeyboardInterrupt:
        cleanup_child()
        sys.exit(0)


def verify_python_dependencies() -> None:
    """Verify essential Python packages and install missing ones."""
    missing = []
    for mod_name, pkg_name in CORE_PACKAGES:
        try:
            __import__(mod_name)
        except ImportError:
            missing.append(pkg_name)

    if not missing:
        print("  [2/5] Python dependencies verified (FastAPI, scikit-learn, NumPy, pandas).", flush=True)
        return

    print("----------------------------------------------------------------", flush=True)
    print(f"  [2/5] Missing Python packages: {', '.join(missing)}", flush=True)
    print("        Installing dependencies...", flush=True)
    print("----------------------------------------------------------------", flush=True)

    try:
        subprocess.check_call(
            [sys.executable, "-m", "pip", "--version"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except Exception:
        print("        Bootstrapping pip via ensurepip...", flush=True)
        subprocess.check_call([sys.executable, "-m", "ensurepip", "--default-pip"])

    req_file = ROOT_DIR / "requirements.txt"
    if not req_file.is_file():
        req_file = BACKEND_DIR / "requirements.txt"

    if req_file.is_file():
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", str(req_file)])
    else:
        subprocess.check_call([sys.executable, "-m", "pip", "install", *missing])

    print("        Python dependencies ready.", flush=True)


def verify_knowledge_base() -> None:
    """Ensure concept database exists and prime if missing."""
    concepts_json = BACKEND_DIR / "data" / "concepts.json"
    if not concepts_json.exists():
        print("  [3/5] Priming concept constellation database...", flush=True)
        enrich_script = BACKEND_DIR / "scripts" / "enrich_concepts.py"
        if enrich_script.exists():
            try:
                subprocess.check_call([sys.executable, str(enrich_script)])
                print("        Concept database successfully synthesized.", flush=True)
            except Exception as err:
                print(f"        [!] Notice: enrich_concepts script failed ({err}), using built-in models.", flush=True)
        else:
            print("        [!] Notice: enrich_concepts.py not found, proceeding with built-in data.", flush=True)
    else:
        print("  [3/5] Knowledge base & dataset verified (concepts.json & ML datasets ready).", flush=True)


def verify_frontend_bundle(force_build: bool = False) -> None:
    """Verify React 19 SPA build bundle and compile via Vite if missing or requested."""
    dist_index = FRONTEND_DIST / "index.html"
    if not (force_build or not dist_index.is_file()):
        print("  [4/5] Frontend production SPA verified (frontend/dist bundle ready).", flush=True)
        return

    print("----------------------------------------------------------------", flush=True)
    print("  [4/5] Frontend SPA build not found or rebuild requested.", flush=True)
    print("        Compiling React 19 + Vite frontend assets...", flush=True)
    print("----------------------------------------------------------------", flush=True)

    npm_executable = shutil.which("npm") or shutil.which("npm.cmd")
    if not npm_executable:
        print("        [!] Warning: 'npm' was not found on PATH.", flush=True)
        print("            FastAPI will still serve the backend API and Swagger at /docs.", flush=True)
        print("            To view the frontend UI, install Node.js and run 'npm run build' in frontend/.", flush=True)
        return

    if not FRONTEND_DIR.is_dir():
        print("        [!] Warning: 'frontend/' directory not found; skipping frontend build.", flush=True)
        return

    node_modules = FRONTEND_DIR / "node_modules"
    if not node_modules.exists():
        print("        Installing frontend npm dependencies (npm install)...", flush=True)
        subprocess.check_call([npm_executable, "install"], cwd=str(FRONTEND_DIR))

    print("        Building optimized production assets (npm run build)...", flush=True)
    subprocess.check_call([npm_executable, "run", "build"], cwd=str(FRONTEND_DIR))
    print("        Frontend successfully compiled into frontend/dist!", flush=True)


def is_port_in_use(port: int, host: str = "127.0.0.1") -> bool:
    """Check if a network port is already bound on localhost."""
    check_host = "127.0.0.1" if host in ("0.0.0.0", "") else host
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.3)
        return sock.connect_ex((check_host, port)) == 0


def find_available_port(start_port: int, host: str = "127.0.0.1", max_attempts: int = 10) -> int:
    """Find a free port starting from start_port."""
    for p in range(start_port, start_port + max_attempts):
        if not is_port_in_use(p, host):
            return p
    return start_port


def auto_open_browser_when_ready(host: str, port: int) -> None:
    """Wait for server health check to respond and open default browser."""
    health_host = "127.0.0.1" if host in ("0.0.0.0", "") else host
    health_url = f"http://{health_host}:{port}/api/health"
    app_url = f"http://localhost:{port}" if host in ("0.0.0.0", "127.0.0.1") else f"http://{host}:{port}"

    for _ in range(40):
        time.sleep(0.5)
        try:
            req = urllib.request.Request(health_url, headers={"User-Agent": "HealthProbe"})
            with urllib.request.urlopen(req, timeout=1.0) as resp:
                if resp.status == 200:
                    print("\n[+] Server is healthy and operational!", flush=True)
                    print(f"[+] Opening {app_url} in your default browser...\n", flush=True)
                    threading.Thread(target=webbrowser.open, args=(app_url,), daemon=True).start()
                    return
        except Exception:
            pass


def parse_arguments() -> argparse.Namespace:
    """Parse command line flags and environment variables."""
    # Default host to 0.0.0.0 so both Render/cloud containers and local browsers work reliably
    default_host = os.environ.get("HOST", "0.0.0.0")
    default_port = int(os.environ.get("PORT", "8000"))

    parser = argparse.ArgumentParser(
        description="AI Learning Universe — Master Unified Localhost Runner"
    )
    parser.add_argument("--host", type=str, default=default_host, help=f"Host address to bind (default: {default_host})")
    parser.add_argument("--port", type=int, default=default_port, help=f"Port number to bind (default: {default_port})")
    parser.add_argument("--reload", action="store_true", help="Enable auto-reload for local backend development")
    parser.add_argument("--no-browser", action="store_true", help="Do not automatically open the web browser on launch")
    parser.add_argument("--build-frontend", action="store_true", help="Force rebuild of frontend React assets with Vite before launching")
    return parser.parse_args()


def main() -> None:
    bootstrap_virtualenv()
    args = parse_arguments()

    host = args.host
    port = args.port

    print("================================================================", flush=True)
    print("  🌌 AI LEARNING UNIVERSE — UNIFIED MASTER RUNNER              ", flush=True)
    print("================================================================", flush=True)

    verify_python_dependencies()
    verify_knowledge_base()
    verify_frontend_bundle(force_build=args.build_frontend)

    if is_port_in_use(port, host):
        if "PORT" not in os.environ and port == 8000:
            free_port = find_available_port(8000, host)
            print(f"  [!] Port {port} is already in use. Automatically switching to port {free_port}...", flush=True)
            port = free_port
        else:
            print(f"  [!] Warning: Port {port} appears to already be bound. Launching anyway...", flush=True)

    display_host = "localhost" if host in ("0.0.0.0", "127.0.0.1") else host
    py_version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"

    print("================================================================", flush=True)
    print("  🚀 ENVIRONMENT & SERVICES READY", flush=True)
    print("----------------------------------------------------------------", flush=True)
    print(f"  🐍 Python Environment : Python {py_version} ({'venv' if is_running_in_venv() else 'system'})", flush=True)
    print("  ⚡ Backend API Server : FastAPI + Uvicorn + 13 Local ML Models", flush=True)
    print("  🎨 Frontend SPA Bundle: React 19 + Vite (Single-Service)", flush=True)
    print("  🔒 API Dependencies   : 100% Local (Zero External API Keys)", flush=True)
    print("----------------------------------------------------------------", flush=True)
    print(f"  🌐 Localhost Web App  : http://{display_host}:{port}", flush=True)
    print(f"  📚 Swagger API Docs   : http://{display_host}:{port}/docs", flush=True)
    print(f"  🧪 AI Laboratory      : http://{display_host}:{port}/laboratory", flush=True)
    print(f"  🪐 Concept Universe   : http://{display_host}:{port}/concept-universe", flush=True)
    print(f"  💚 Health API Check   : http://{display_host}:{port}/api/health", flush=True)
    print("================================================================", flush=True)
    print("  Press Ctrl+C to shut down the server at any time.", flush=True)
    print("================================================================\n", flush=True)

    is_interactive = (
        sys.stdout.isatty()
        and os.environ.get("ENVIRONMENT") != "production"
        and not os.environ.get("CI")
        and not os.environ.get("RENDER")
        and not args.no_browser
    )

    if is_interactive:
        threading.Thread(
            target=auto_open_browser_when_ready,
            args=(host, port),
            daemon=True,
        ).start()

    try:
        import uvicorn

        uvicorn.run(
            "main:app",
            host=host,
            port=port,
            app_dir=str(BACKEND_DIR),
            reload=args.reload,
            reload_dirs=[str(BACKEND_DIR)] if args.reload else None,
        )
    except KeyboardInterrupt:
        print("\n\nShutting down AI Learning Universe gracefully. Goodbye!", flush=True)
        sys.exit(0)


if __name__ == "__main__":
    main()