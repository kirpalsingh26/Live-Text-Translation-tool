#!/bin/bash
# LinguaAI - Start All Services Script
# =====================================
# This script starts all services required for the voice translation system

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
PYTHON_DIR="$PROJECT_DIR/python"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"

echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     LinguaAI Voice Translation System      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
echo ""

# Function to check if a port is in use
port_in_use() {
    lsof -i :$1 >/dev/null 2>&1
}

# Function to kill process on port
kill_port() {
    if port_in_use $1; then
        echo -e "${YELLOW}Killing existing process on port $1...${NC}"
        lsof -ti :$1 | xargs kill -9 2>/dev/null || true
        sleep 1
    fi
}

# Cleanup function
cleanup() {
    echo -e "\n${YELLOW}Shutting down services...${NC}"
    kill_port 8001
    kill_port 8002
    kill_port 8003
    kill_port 3001
    kill_port 5173
    echo -e "${GREEN}All services stopped.${NC}"
    exit 0
}

# Set up trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Check for Python virtual environment
if [ ! -d "$PYTHON_DIR/venv" ]; then
    echo -e "${RED}Python virtual environment not found!${NC}"
    echo -e "${YELLOW}Creating virtual environment...${NC}"
    python3 -m venv "$PYTHON_DIR/venv"
    source "$PYTHON_DIR/venv/bin/activate"
    pip install -r "$PYTHON_DIR/requirements.txt"
else
    source "$PYTHON_DIR/venv/bin/activate"
fi

echo -e "${GREEN}✓ Python environment activated${NC}"

# Kill any existing services on required ports
echo -e "\n${YELLOW}Preparing ports...${NC}"
kill_port 8001
kill_port 8002
kill_port 8003
kill_port 3001
kill_port 5173

# Start Python microservices
echo -e "\n${BLUE}Starting Python microservices...${NC}"

# Start Whisper service (port 8001)
echo -e "${YELLOW}Starting Whisper STT service on port 8001...${NC}"
cd "$PYTHON_DIR"
uvicorn whisper_server:app --host 0.0.0.0 --port 8001 --log-level info &
WHISPER_PID=$!
sleep 2

# Start Translation service (port 8002)
echo -e "${YELLOW}Starting Translation service on port 8002...${NC}"
uvicorn mbart_server:app --host 0.0.0.0 --port 8002 --log-level info &
TRANSLATION_PID=$!
sleep 2

# Start TTS service (port 8003)
echo -e "${YELLOW}Starting TTS service on port 8003...${NC}"
uvicorn tts_server:app --host 0.0.0.0 --port 8003 --log-level info &
TTS_PID=$!
sleep 2

# Check if Python services started
echo -e "\n${BLUE}Checking service health...${NC}"

check_service() {
    local port=$1
    local name=$2
    if curl -s "http://localhost:$port/health" > /dev/null; then
        echo -e "${GREEN}✓ $name service is running on port $port${NC}"
        return 0
    else
        echo -e "${RED}✗ $name service failed to start on port $port${NC}"
        return 1
    fi
}

sleep 3
check_service 8001 "Whisper STT" || true
check_service 8002 "Translation" || true
check_service 8003 "TTS" || true

# Start Node.js backend
echo -e "\n${BLUE}Starting Node.js backend...${NC}"
cd "$BACKEND_DIR"
npm run dev &
BACKEND_PID=$!
sleep 3

if port_in_use 3001; then
    echo -e "${GREEN}✓ Backend API is running on port 3001${NC}"
else
    echo -e "${RED}✗ Backend failed to start${NC}"
fi

# Start Frontend
echo -e "\n${BLUE}Starting Frontend...${NC}"
cd "$FRONTEND_DIR"
npm run dev &
FRONTEND_PID=$!
sleep 3

if port_in_use 5173; then
    echo -e "${GREEN}✓ Frontend is running on port 5173${NC}"
else
    echo -e "${RED}✗ Frontend failed to start${NC}"
fi

# Print summary
echo -e "\n${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║           Services Running                 ║${NC}"
echo -e "${BLUE}╠════════════════════════════════════════════╣${NC}"
echo -e "${BLUE}║${NC} Frontend:     ${GREEN}http://localhost:5173${NC}        ${BLUE}║${NC}"
echo -e "${BLUE}║${NC} Backend API:  ${GREEN}http://localhost:3001${NC}        ${BLUE}║${NC}"
echo -e "${BLUE}║${NC} Whisper STT:  ${GREEN}http://localhost:8001${NC}        ${BLUE}║${NC}"
echo -e "${BLUE}║${NC} Translation:  ${GREEN}http://localhost:8002${NC}        ${BLUE}║${NC}"
echo -e "${BLUE}║${NC} TTS Service:  ${GREEN}http://localhost:8003${NC}        ${BLUE}║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"
echo ""

# Wait for all background processes
wait
