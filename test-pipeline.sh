#!/bin/bash
# LinguaAI - Test Voice Translation Pipeline
# ==========================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     Testing Voice Translation Pipeline     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
echo ""

# Test function
test_endpoint() {
    local name=$1
    local url=$2
    local expected=$3
    
    echo -e "${YELLOW}Testing $name...${NC}"
    response=$(curl -s "$url" || echo "FAILED")
    
    if [[ "$response" == *"$expected"* ]]; then
        echo -e "${GREEN}✓ $name: OK${NC}"
        return 0
    else
        echo -e "${RED}✗ $name: FAILED${NC}"
        echo "  Response: $response"
        return 1
    fi
}

# Test health endpoints
echo -e "\n${BLUE}Testing Service Health Endpoints...${NC}"
echo ""

test_endpoint "Whisper STT Health" "http://localhost:8001/health" "ok" || true
test_endpoint "Translation Health" "http://localhost:8002/health" "ok" || true
test_endpoint "TTS Health" "http://localhost:8003/health" "ok" || true
test_endpoint "Backend Health" "http://localhost:3001/health" "ok" || true

# Test Translation
echo -e "\n${BLUE}Testing Translation Service...${NC}"
echo ""

echo -e "${YELLOW}Translating 'Hello, how are you?' to Hindi...${NC}"
translation=$(curl -s -X POST "http://localhost:8002/translate" \
    -H "Content-Type: application/json" \
    -d '{"text": "Hello, how are you?", "src": "en", "tgt": "hi"}')
echo -e "${GREEN}Response: $translation${NC}"

echo -e "\n${YELLOW}Translating 'Good morning' to Spanish...${NC}"
translation=$(curl -s -X POST "http://localhost:8002/translate" \
    -H "Content-Type: application/json" \
    -d '{"text": "Good morning", "src": "en", "tgt": "es"}')
echo -e "${GREEN}Response: $translation${NC}"

echo -e "\n${YELLOW}Translating 'Thank you' to French...${NC}"
translation=$(curl -s -X POST "http://localhost:8002/translate" \
    -H "Content-Type: application/json" \
    -d '{"text": "Thank you", "src": "en", "tgt": "fr"}')
echo -e "${GREEN}Response: $translation${NC}"

# Test TTS
echo -e "\n${BLUE}Testing TTS Service...${NC}"
echo ""

echo -e "${YELLOW}Synthesizing English speech...${NC}"
tts_response=$(curl -s -X POST "http://localhost:8003/synthesize" \
    -H "Content-Type: application/json" \
    -d '{"text": "Hello, this is a test of the text to speech system.", "lang": "en"}')
echo -e "${GREEN}Response: $tts_response${NC}"

echo -e "\n${YELLOW}Synthesizing Hindi speech...${NC}"
tts_response=$(curl -s -X POST "http://localhost:8003/synthesize" \
    -H "Content-Type: application/json" \
    -d '{"text": "नमस्ते, यह टेस्ट है।", "lang": "hi"}')
echo -e "${GREEN}Response: $tts_response${NC}"

# Test full pipeline via backend
echo -e "\n${BLUE}Testing Full Pipeline via Backend...${NC}"
echo ""

echo -e "${YELLOW}Testing text translation endpoint...${NC}"
full_response=$(curl -s -X POST "http://localhost:3001/api/translate" \
    -H "Content-Type: application/json" \
    -d '{"text": "Welcome to LinguaAI translation", "src": "en", "tgt": "es", "session_id": "550e8400-e29b-41d4-a716-446655440000"}')
echo -e "${GREEN}Response: $full_response${NC}"

echo -e "\n${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║           Test Complete!                   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
