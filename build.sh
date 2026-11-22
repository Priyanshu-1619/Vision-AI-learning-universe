#!/usr/bin/env bash
# AI Learning Universe — Render Single-Service Unified Build Script
# Exit immediately if a command exits with a non-zero status
set -o errexit

echo "================================================================"
echo "  AI LEARNING UNIVERSE — UNIFIED RENDER BUILD PROCESS"
echo "================================================================"

# If running at repository root where Vision-AI-learning-universe-updated-vision-single-run exists, navigate into it
if [ -d "Vision-AI-learning-universe-updated-vision-single-run" ]; then
  echo "[*] Navigating to application directory: Vision-AI-learning-universe-updated-vision-single-run"
  cd "Vision-AI-learning-universe-updated-vision-single-run"
fi

echo "[1/4] Upgrading pip and installing Python dependencies..."
python -m pip install --upgrade pip
if [ -f "requirements.txt" ]; then
  python -m pip install -r requirements.txt
elif [ -f "backend/requirements.txt" ]; then
  python -m pip install -r backend/requirements.txt
fi

echo "[2/4] Installing frontend npm dependencies..."
cd frontend
npm ci || npm install

echo "[3/4] Building optimized production React/Vite assets..."
npm run build
cd ..

echo "[4/4] Verifying and priming concept knowledge database..."
if [ -f "backend/scripts/enrich_concepts.py" ]; then
  python backend/scripts/enrich_concepts.py
fi

echo "================================================================"
echo "  BUILD COMPLETE: Single-service application ready to launch!"
echo "================================================================"
