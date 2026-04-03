# LinguaAI

LinguaAI is a production-grade, AI-powered multilingual speech-to-text and translation system. It combines:

- React 18 + Vite + TypeScript frontend
- Node.js 20 + Express 5 backend with Redis cache, MongoDB persistence, WebSocket streaming
- Python FastAPI microservices for local Whisper (STT), LibreTranslate-based translation, and Coqui TTS
- Docker Compose orchestration and Nginx reverse proxy

## Project Structure

- [frontend](frontend)
- [backend](backend)
- [python](python)
- [docker-compose.yml](docker-compose.yml)

## Quick Start (Local)

1. Copy [.env.example](.env.example) to `.env` and fill secrets.
2. Install dependencies:
   - `cd frontend && npm install`
   - `cd ../backend && npm install`
3. Start Python services:
   - `cd ../python && pip install -r requirements.txt`
   - `uvicorn whisper_server:app --port 8001`
   - `uvicorn mbart_server:app --port 8002`
   - `uvicorn tts_server:app --port 8003`
4. Start backend and frontend:
   - `cd ../backend && npm run dev`
   - `cd ../frontend && npm run dev`

## Docker

From repository root:

- `docker compose up --build`

Services exposed:

- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Nginx: http://localhost:8080

## Implemented Core Features

- `/api/translate` with zod validation, Redis cache, metadata response
- `/api/detect` language detection endpoint
- `/api/stt` audio upload endpoint (multipart + multer constraints)
- `/api/tts` synthesis endpoint
- `/api/voice/translate` end-to-end STT → translate → TTS pipeline
- `/api/auth/login` JWT auth for download gate
- `/api/download/:id` protected route
- `/api/stream` WebSocket token streaming + voice chunk pipeline (`voice_chunk`, `voice_end`)
- Frontend pages: landing, text translate, voice translate
- Confidence bar + metadata row + low-confidence warning UI
- Real microphone waveform bars using Web Audio API
- Zustand state for languages/history/auth
- Audio temp cleanup cron (1-hour expiry)
- Python health checks (`GET /health`) on all three services

## Local AI Runtime Notes

- [python/whisper_server.py](python/whisper_server.py) loads OpenAI Whisper locally (`WHISPER_MODEL`, default `small`).
- [python/mbart_server.py](python/mbart_server.py) proxies translation through LibreTranslate (`LIBRETRANSLATE_URL`).
- [python/tts_server.py](python/tts_server.py) uses Coqui TTS (`TTS`) with safe local WAV fallback.
- Backend services include retry + fallback logic for each stage to keep local development resilient when a service is temporarily unavailable.
