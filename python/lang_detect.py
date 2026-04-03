from langdetect import DetectorFactory, detect_langs

DetectorFactory.seed = 0


def detect_language(text: str) -> tuple[str, float]:
    if not text.strip():
        return "en", 0.0

    try:
        ranked = detect_langs(text)
        if not ranked:
            return "en", 0.0
        top = ranked[0]
        return top.lang, float(top.prob)
    except Exception:
        return "en", 0.0
