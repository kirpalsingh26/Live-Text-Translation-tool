#!/bin/bash
# LinguaAI - Start Python Services Only
# ======================================

set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
PYTHON_DIR="$PROJECT_DIR/python"

echo "Starting Python microservices..."

# Activate virtual environment
source "$PYTHON_DIR/venv/bin/activate"

cd "$PYTHON_DIR"

# Kill existing services
lsof -ti :8001 | xargs kill -9 2>/dev/null || true
lsof -ti :8002 | xargs kill -9 2>/dev/null || true
lsof -ti :8003 | xargs kill -9 2>/dev/null || true

sleep 1

# Start services
echo "Starting Whisper STT on port 8001..."
uvicorn whisper_server:app --host 0.0.0.0 --port 8001 &

echo "Starting Translation on port 8002..."
uvicorn mbart_server:app --host 0.0.0.0 --port 8002 &

echo "Starting TTS on port 8003..."
uvicorn tts_server:app --host 0.0.0.0 --port 8003 &

echo ""
echo "Python services started!"
echo "  - Whisper STT:  http://localhost:8001"
echo "  - Translation:  http://localhost:8002"
echo "  - TTS Service:  http://localhost:8003"
echo ""

wait
