"""
LinguaAI Translation Service - MyMemory API Integration
========================================================
Translation service using MyMemory API with caching,
rate limiting, and fallback mechanisms.
"""

from __future__ import annotations

import os
import time
import logging
from typing import Any
from functools import lru_cache

import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("translation-service")

app = FastAPI(
    title="LinguaAI Translation Service",
    description="Translation via MyMemory API",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
MYMEMORY_URL = "https://api.mymemory.translated.net/get"
MAX_TEXT_LENGTH = int(os.getenv("MAX_TEXT_LENGTH", "5000"))
REQUEST_TIMEOUT = int(os.getenv("TRANSLATION_TIMEOUT", "15"))

# Rate limiting
_LAST_REQUEST_TIME = 0
_MIN_REQUEST_INTERVAL = 0.5  # 500ms between requests for free API

# Language code mappings
LANGUAGE_MAP = {
    "auto": "en", "en": "en", "hi": "hi", "pa": "pa",
    "bn": "bn", "ta": "ta", "te": "te", "mr": "mr",
    "gu": "gu", "ur": "ur", "fr": "fr", "de": "de",
    "es": "es", "ar": "ar", "zh": "zh-CN", "ja": "ja",
    "ko": "ko", "ru": "ru", "pt": "pt", "it": "it",
    "nl": "nl", "tr": "tr", "pl": "pl"
}


class TranslateRequest(BaseModel):
    text: str
    src: str = "auto"
    tgt: str = "en"


class TranslateResponse(BaseModel):
    translation: str
    confidence: float
    model: str
    detected_source: str = ""
    processing_time_ms: int = 0


class HealthResponse(BaseModel):
    status: str
    service: str
    provider: str
    available_languages: int


def _rate_limit():
    """Simple rate limiting to prevent overwhelming API."""
    global _LAST_REQUEST_TIME
    current_time = time.time()
    elapsed = current_time - _LAST_REQUEST_TIME
    if elapsed < _MIN_REQUEST_INTERVAL:
        time.sleep(_MIN_REQUEST_INTERVAL - elapsed)
    _LAST_REQUEST_TIME = time.time()


def _translate_with_mymemory(text: str, src: str, tgt: str) -> dict[str, Any]:
    """Translate using MyMemory API."""
    _rate_limit()
    
    # Map language codes
    src_lang = LANGUAGE_MAP.get(src, src) if src != "auto" else "en"
    tgt_lang = LANGUAGE_MAP.get(tgt, tgt)
    
    lang_pair = f"{src_lang}|{tgt_lang}"
    
    try:
        response = requests.get(
            MYMEMORY_URL,
            params={
                "q": text,
                "langpair": lang_pair
            },
            timeout=REQUEST_TIMEOUT
        )
        response.raise_for_status()
        data = response.json()
        
        if data.get("responseStatus") == 200:
            translated = data.get("responseData", {}).get("translatedText", "")
            match_quality = data.get("responseData", {}).get("match", 0.85)
            
            if translated:
                return {
                    "translation": translated,
                    "confidence": float(match_quality) if match_quality else 0.85,
                    "detected_source": src_lang
                }
        
        raise ValueError(f"Translation failed: {data.get('responseStatus')}")
        
    except Exception as e:
        logger.error(f"MyMemory translation failed: {e}")
        raise


# Lingva Translate mirrors (free, open-source)
LINGVA_MIRRORS = [
    "https://lingva.ml",
    "https://translate.plausibility.cloud",
    "https://lingva.garuber.xyz"
]


def _translate_with_lingva(text: str, src: str, tgt: str) -> dict[str, Any]:
    """Translate using Lingva Translate API (Google Translate frontend)."""
    # Map language codes for Lingva
    src_lang = LANGUAGE_MAP.get(src, src) if src != "auto" else "auto"
    tgt_lang = LANGUAGE_MAP.get(tgt, tgt)
    
    # Lingva uses simple language codes
    if src_lang == "zh-CN":
        src_lang = "zh"
    if tgt_lang == "zh-CN":
        tgt_lang = "zh"
    
    import urllib.parse
    encoded_text = urllib.parse.quote(text)
    
    for mirror in LINGVA_MIRRORS:
        try:
            url = f"{mirror}/api/v1/{src_lang}/{tgt_lang}/{encoded_text}"
            response = requests.get(url, timeout=REQUEST_TIMEOUT)
            response.raise_for_status()
            data = response.json()
            
            if "translation" in data:
                return {
                    "translation": data["translation"],
                    "confidence": 0.9,
                    "detected_source": data.get("info", {}).get("detectedSource", src_lang)
                }
        except Exception as e:
            logger.warning(f"Lingva mirror {mirror} failed: {e}")
            continue
    
    raise RuntimeError("All Lingva mirrors failed")


def _translate_with_retry(text: str, src: str, tgt: str, max_retries: int = 2) -> dict[str, Any]:
    """Translate with retry logic and multiple API fallbacks."""
    last_error: Exception | None = None
    
    # Try MyMemory first
    for attempt in range(1, max_retries + 1):
        try:
            result = _translate_with_mymemory(text, src, tgt)
            logger.info("Translation successful via MyMemory")
            return result
        except Exception as e:
            last_error = e
            logger.warning(f"MyMemory attempt {attempt} failed: {e}")
            if attempt < max_retries:
                time.sleep(0.3 * attempt)
    
    # Try Lingva as fallback
    logger.info("Trying Lingva Translate as fallback...")
    try:
        result = _translate_with_lingva(text, src, tgt)
        logger.info("Translation successful via Lingva")
        return result
    except Exception as e:
        logger.warning(f"Lingva fallback failed: {e}")
    
    raise last_error or RuntimeError("Translation failed after all retries")


@lru_cache(maxsize=1000)
def _cached_translate(text: str, src: str, tgt: str) -> tuple[str, float, str]:
    """Cache translations to reduce API calls."""
    result = _translate_with_retry(text, src, tgt)
    return (result["translation"], result["confidence"], result["detected_source"])


@app.get("/health", response_model=HealthResponse)
def health():
    """Health check endpoint."""
    return HealthResponse(
        status="ok",
        service="translation",
        provider="mymemory",
        available_languages=len(LANGUAGE_MAP)
    )


@app.get("/languages")
def get_languages() -> list[dict[str, str]]:
    """Get list of supported languages."""
    return [{"code": code, "name": code.upper()} for code in LANGUAGE_MAP.keys() if code != "auto"]


@app.post("/translate", response_model=TranslateResponse)
def translate(req: TranslateRequest) -> TranslateResponse:
    """
    Translate text between languages.
    
    Uses MyMemory API with caching and retry logic.
    """
    start_time = time.time()
    
    # Validate input
    if not req.text.strip():
        return TranslateResponse(
            translation="",
            confidence=0.0,
            model="none",
            detected_source=req.src,
            processing_time_ms=0
        )
    
    if len(req.text) > MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Text too long. Maximum {MAX_TEXT_LENGTH} characters."
        )
    
    # Validate language codes
    src_lang = LANGUAGE_MAP.get(req.src, req.src)
    tgt_lang = LANGUAGE_MAP.get(req.tgt, req.tgt)
    
    try:
        # Try cached translation first
        translation, confidence, detected = _cached_translate(
            req.text, src_lang, tgt_lang
        )
        
        logger.info(f"Translation complete: {src_lang} -> {tgt_lang}")
        
        return TranslateResponse(
            translation=translation,
            confidence=confidence,
            model="mymemory",
            detected_source=detected,
            processing_time_ms=int((time.time() - start_time) * 1000)
        )
        
    except Exception as e:
        logger.error(f"Translation failed: {e}")
        
        # Fallback: return original text with low confidence
        return TranslateResponse(
            translation=req.text,
            confidence=0.5,
            model="fallback-passthrough",
            detected_source=req.src,
            processing_time_ms=int((time.time() - start_time) * 1000)
        )


@app.post("/translate/batch")
async def translate_batch(texts: list[TranslateRequest]) -> list[TranslateResponse]:
    """Batch translate multiple texts."""
    results = []
    for req in texts[:50]:  # Limit batch size
        result = translate(req)
        results.append(result)
    return results


@app.delete("/cache")
def clear_cache():
    """Clear translation cache."""
    _cached_translate.cache_clear()
    return {"status": "cache_cleared"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
