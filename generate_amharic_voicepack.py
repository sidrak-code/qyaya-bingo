#!/usr/bin/env python3
"""Generate an offline Amharic Voice Pack (qyaya-amharic-voice-pack.json) using edge-tts."""
import argparse
import asyncio
import base64
import json
import os
import tempfile

ONES = ["", "አንድ", "ሁለት", "ሶስት", "አራት", "አምስት", "ስድስት", "ሰባት", "ስምንት", "ዘጠኝ"]
TENS = ["", "አስር", "ሃያ", "ሰላሳ", "አርባ", "ሃምሳ", "ስልሳ", "ሰባ"]
TEENS = ["አስር", "አስራ አንድ", "አስራ ሁለት", "አስራ ሶስት", "አስራ አራት", "አስራ አምስት", "አስራ ስድስት", "አስራ ሰባት", "አስራ ስምንት", "አስራ ዘጠኝ"]


def amharic_number(n: int) -> str:
    if n < 10:
        return ONES[n]
    if 10 <= n < 20:
        return TEENS[n - 10]
    t, o = divmod(n, 10)
    return TENS[t] if o == 0 else f"{TENS[t]} {ONES[o]}"


def ball_letter_am(n: int) -> str:
    if n <= 15:
        return "ቢ"
    if n <= 30:
        return "አይ"
    if n <= 45:
        return "ኤን"
    if n <= 60:
        return "ጂ"
    return "ኦ"


def build_phrases():
    phrases = {
        "win": "ጉድ ቢንጎ! እንኳን ደስ አላችሁ! አሸናፊ አግኝተናል!",
        "lose": "ገና አልወጣም! ጨዋታውን ይቀጥሉ!",
        "start": "አዲስ ጨዋታ ተጀምሯል! መልካም እድል!",
    }
    for n in range(1, 76):
        phrases[str(n)] = f"{ball_letter_am(n)} {amharic_number(n)}"
    return phrases


async def generate(voice: str, out_json: str, out_dir: str | None):
    try:
        import edge_tts  # type: ignore
    except ImportError:
        print("Missing dependency: edge-tts")
        print("Install it once with:  pip install edge-tts")
        raise SystemExit(1)

    phrases = build_phrases()
    clips = {}
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        for key, text in phrases.items():
            mp3_path = os.path.join(out_dir, f"{key}.mp3") if out_dir else os.path.join(tmp, f"{key}.mp3")
            communicate = edge_tts.Communicate(text, voice=voice, rate="-5%")
            await communicate.save(mp3_path)
            with open(mp3_path, "rb") as f:
                b64 = base64.b64encode(f.read()).decode("ascii")
            clips[key] = f"data:audio/mpeg;base64,{b64}"
            print(f"Generated {key}.mp3 -> {text}")

    pack = {"v": 1, "lang": "am", "voice": voice, "clips": clips}
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False)
    print(f"\nSaved {out_json} ({len(clips)} clips). Import it in Voice -> Import voice pack (.json).")


def main():
    parser = argparse.ArgumentParser(description="Generate Amharic Qyaya Bingo voice pack")
    parser.add_argument("--voice", default="am-ET-MekdesNeural", help="am-ET-MekdesNeural (female) or am-ET-AmehaNeural (male)")
    parser.add_argument("--out", default="qyaya-amharic-voice-pack.json", help="Output voice pack JSON path")
    parser.add_argument("--folder", default=os.path.join("hall", "audio", "am"), help="Also save individual MP3s for auto-fallback")
    args = parser.parse_args()
    asyncio.run(generate(args.voice, args.out, args.folder))


if __name__ == "__main__":
    main()
