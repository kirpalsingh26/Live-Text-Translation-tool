"""
LinguaAI Text-to-Speech Service - Edge TTS Integration
=======================================================
TTS service using Microsoft Edge TTS with multiple voice support,
language detection, and high-quality audio output.
"""

from __future__ import annotations

import asyncio
import logging
import os
import uuid
import wave
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("tts-service")

# Try to import edge-tts
try:
    import edge_tts
    EDGE_TTS_AVAILABLE = True
except ImportError:
    edge_tts = None
    EDGE_TTS_AVAILABLE = False
    logger.warning("edge-tts not available")

# Try to import gTTS as fallback
try:
    from gtts import gTTS
    GTTS_AVAILABLE = True
except ImportError:
    gTTS = None
    GTTS_AVAILABLE = False

# Configuration
OUTPUT_DIR = Path(os.getenv("TTS_OUTPUT_DIR", "/tmp/audio"))
MAX_TEXT_LENGTH = int(os.getenv("TTS_MAX_TEXT_LENGTH", "5000"))
SAMPLE_RATE = 24000

# Language to voice mapping for Edge TTS
LANGUAGE_VOICES = {
    "en": "en-US-AriaNeural",
    "hi": "hi-IN-SwaraNeural",
    "pa": "pa-IN-AmanNeural",
    "bn": "bn-IN-TanishaaNeural",
    "ta": "ta-IN-PallaviNeural",
    "te": "te-IN-ShrutiNeural",
    "mr": "mr-IN-AarohiNeural",
    "gu": "gu-IN-DhwaniNeural",
    "ur": "ur-PK-UzmaNeural",
    "es": "es-ES-ElviraNeural",
    "fr": "fr-FR-DeniseNeural",
    "de": "de-DE-KatjaNeural",
    "ar": "ar-SA-ZariyahNeural",
    "zh": "zh-CN-XiaoxiaoNeural",
    "ja": "ja-JP-NanamiNeural",
    "ko": "ko-KR-SunHiNeural",
    "ru": "ru-RU-SvetlanaNeural",
    "pt": "pt-BR-FranciscaNeural",
    "it": "it-IT-ElsaNeural",
    "nl": "nl-NL-ColetteNeural",
    "tr": "tr-TR-EmelNeural",
    "pl": "pl-PL-AgnieszkaNeural",
}

# Available voices for selection
AVAILABLE_VOICES = {
    "default": {"en": "en-US-AriaNeural", "hi": "hi-IN-SwaraNeural"},
    "female_1": {"en": "en-US-AriaNeural", "hi": "hi-IN-SwaraNeural"},
    "female_2": {"en": "en-US-JennyNeural", "hi": "hi-IN-SwaraNeural"},
    "male_1": {"en": "en-US-GuyNeural", "hi": "hi-IN-MadhurNeural"},
    "male_2": {"en": "en-US-ChristopherNeural", "hi": "hi-IN-MadhurNeural"},
}


class TTSRequest(BaseModel):
    text: str
    lang: str = "en"
    voice: str = "default"
    speed: float = 1.0
    format: str = "mp3"


class TTSResponse(BaseModel):
    audio_url: str
    duration_ms: int
    sample_rate: int
    format: str
    voice: str
    text_length: int


class HealthResponse(BaseModel):
    status: str
    service: str
    mode: str
    available_voices: int
    edge_tts_available: bool
    gtts_available: bool


app = FastAPI(
    title="LinguaAI TTS Service",
    description="Text-to-Speech with Edge TTS",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _write_silence_wav(path: Path, duration_s: float = 1.0) -> int:
    """Generate a silent WAV file as fallback."""
    sample_rate = SAMPLE_RATE
    frame_count = max(1, int(sample_rate * duration_s))
    
    with wave.open(str(path), "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        wav_file.writeframes(b"\x00\x00" * frame_count)
    
    return int(duration_s * 1000)


def _get_voice_for_lang(lang: str, voice_type: str = "default") -> str:
    """Get the appropriate voice for language and voice type."""
    # Try to get specific voice type for language
    if voice_type in AVAILABLE_VOICES:
        voice_map = AVAILABLE_VOICES[voice_type]
        if lang in voice_map:
            return voice_map[lang]
    
    # Fall back to language default voice
    return LANGUAGE_VOICES.get(lang, LANGUAGE_VOICES["en"])


async def _synthesize_with_edge_tts(text: str, voice: str, output_path: Path, rate: str = "+0%") -> int:
    """Synthesize speech using Edge TTS."""
    try:
        communicate = edge_tts.Communicate(text, voice, rate=rate)
        await communicate.save(str(output_path))
        
        # Estimate duration (roughly 150 words per minute)
        word_count = len(text.split())
        duration_ms = int((word_count / 150) * 60 * 1000)
        return max(500, duration_ms)
    except Exception as e:
        logger.error(f"Edge TTS synthesis failed: {e}")
        raise


def _synthesize_with_gtts(text: str, lang: str, output_path: Path) -> int:
    """Synthesize speech using gTTS as fallback."""
    try:
        # Map language codes
        gtts_lang = lang[:2] if len(lang) > 2 else lang
        tts = gTTS(text=text, lang=gtts_lang, slow=False)
        tts.save(str(output_path))
        
        # Estimate duration
        word_count = len(text.split())
        duration_ms = int((word_count / 150) * 60 * 1000)
        return max(500, duration_ms)
    except Exception as e:
        logger.error(f"gTTS synthesis failed: {e}")
        raise


@app.on_event("startup")
async def startup():
    """Initialize on startup."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    logger.info(f"TTS service started. Edge TTS: {EDGE_TTS_AVAILABLE}, gTTS: {GTTS_AVAILABLE}")


@app.get("/health", response_model=HealthResponse)
def health():
    """Health check endpoint."""
    mode = "edge-tts" if EDGE_TTS_AVAILABLE else ("gtts" if GTTS_AVAILABLE else "fallback")
    return HealthResponse(
        status="ok",
        service="tts",
        mode=mode,
        available_voices=len(LANGUAGE_VOICES),
        edge_tts_available=EDGE_TTS_AVAILABLE,
        gtts_available=GTTS_AVAILABLE
    )


@app.get("/voices")
def list_voices() -> dict[str, Any]:
    """List available voices."""
    voices = []
    for lang, voice in LANGUAGE_VOICES.items():
        voices.append({
            "id": lang,
            "voice_id": voice,
            "language": lang,
            "name": voice.split("-")[2] if "-" in voice else voice
        })
    
    return {
        "voices": voices,
        "default": "en",
        "engine": "edge-tts" if EDGE_TTS_AVAILABLE else "gtts"
    }


@app.get("/languages")
def list_languages() -> dict[str, Any]:
    """List supported languages."""
    return {
        "languages": [
            {"code": lang, "voice": voice}
            for lang, voice in LANGUAGE_VOICES.items()
        ],
        "default": "en"
    }


@app.post("/synthesize", response_model=TTSResponse)
async def synthesize(req: TTSRequest) -> TTSResponse:
    """
    Synthesize speech from text.
    """
    # Validate input
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    
    if len(req.text) > MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Text too long. Maximum {MAX_TEXT_LENGTH} characters."
        )
    
    # Generate unique file paths
    session_id = str(uuid.uuid4())
    file_id = str(uuid.uuid4())
    session_dir = OUTPUT_DIR / session_id
    session_dir.mkdir(parents=True, exist_ok=True)
    
    # Calculate speed rate for Edge TTS
    speed_percent = int((req.speed - 1.0) * 100)
    rate = f"+{speed_percent}%" if speed_percent >= 0 else f"{speed_percent}%"
    
    # Get voice for language
    voice = _get_voice_for_lang(req.lang, req.voice)
    
    # Determine output format and path
    output_format = req.format if req.format in ["mp3", "wav"] else "mp3"
    output_path = session_dir / f"{file_id}.{output_format}"
    
    duration_ms = 0
    
    try:
        if EDGE_TTS_AVAILABLE:
            duration_ms = await _synthesize_with_edge_tts(req.text, voice, output_path, rate)
            logger.info(f"Edge TTS synthesis complete: {voice}, {len(req.text)} chars")
        elif GTTS_AVAILABLE:
            duration_ms = _synthesize_with_gtts(req.text, req.lang, output_path)
            logger.info(f"gTTS synthesis complete: {req.lang}, {len(req.text)} chars")
        else:
            # Generate silence as ultimate fallback
            output_path = session_dir / f"{file_id}.wav"
            duration_ms = _write_silence_wav(output_path, max(0.6, len(req.text) / 18))
            output_format = "wav"
            logger.warning("Using silence fallback - no TTS engine available")
            
    except Exception as e:
        logger.error(f"TTS synthesis failed: {e}")
        # Generate silence as fallback
        output_path = session_dir / f"{file_id}.wav"
        duration_ms = _write_silence_wav(output_path, max(0.6, len(req.text) / 18))
        output_format = "wav"
    
    return TTSResponse(
        audio_url=f"/audio/{session_id}/{output_path.name}",
        duration_ms=duration_ms,
        sample_rate=SAMPLE_RATE,
        format=output_format,
        voice=voice,
        text_length=len(req.text)
    )


@app.post("/synthesize/stream")
async def synthesize_stream(req: TTSRequest):
    """Stream synthesized audio directly."""
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    
    if len(req.text) > MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Text too long. Maximum {MAX_TEXT_LENGTH} characters."
        )
    
    # Create temp file
    session_id = str(uuid.uuid4())
    file_id = str(uuid.uuid4())
    session_dir = OUTPUT_DIR / session_id
    session_dir.mkdir(parents=True, exist_ok=True)
    
    voice = _get_voice_for_lang(req.lang, req.voice)
    speed_percent = int((req.speed - 1.0) * 100)
    rate = f"+{speed_percent}%" if speed_percent >= 0 else f"{speed_percent}%"
    
    output_path = session_dir / f"{file_id}.mp3"
    
    try:
        if EDGE_TTS_AVAILABLE:
            await _synthesize_with_edge_tts(req.text, voice, output_path, rate)
        elif GTTS_AVAILABLE:
            _synthesize_with_gtts(req.text, req.lang, output_path)
        else:
            output_path = session_dir / f"{file_id}.wav"
            _write_silence_wav(output_path)
    except Exception as e:
        logger.error(f"Stream synthesis failed: {e}")
        output_path = session_dir / f"{file_id}.wav"
        _write_silence_wav(output_path)
    
    content_type = "audio/mpeg" if output_path.suffix == ".mp3" else "audio/wav"
    
    return FileResponse(
        path=str(output_path),
        media_type=content_type,
        filename=output_path.name
    )


@app.get("/audio/{session_id}/{filename}")
async def get_audio(session_id: str, filename: str):
    """Serve generated audio files."""
    file_path = OUTPUT_DIR / session_id / filename
    
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Audio file not found")
    
    content_type = "audio/mpeg" if file_path.suffix == ".mp3" else "audio/wav"
    
    return FileResponse(
        path=str(file_path),
        media_type=content_type,
        filename=filename
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)
