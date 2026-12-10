"""Pre-generate read-aloud audio with a neural voice (Kokoro), on your own computer.

The reader plays /__reader/tts/<voice>/<key>.mp3 for each sentence when the file
exists, and falls back to the device's voice when it does not. This script
makes those files, so the server itself never runs a speech model.

Input: a JSON file {page: [sentence, ...]} exported from the reader (the same
sentence list the player uses; see README, "Uppläsning med neural röst").

    pip install kokoro-onnx soundfile lameenc
    # model files from https://github.com/thewh1teagle/kokoro-onnx/releases:
    #   kokoro-v1.0.onnx, voices-v1.0.bin
    python tools/tts.py sentences.json --model DIR --out data/tts --voice af_heart

Files that already exist are skipped, so it can be stopped and started again.
Copy the out folder to the server's data/tts.
"""
import argparse
import json
import os
import sys
import time


def cyrb53(text: str, seed: int = 0) -> int:
    """53-bit string hash, the same as cyrb53 in static/reader.js (UTF-16 units)."""
    m = 0xFFFFFFFF
    h1 = (0xDEADBEEF ^ seed) & m
    h2 = (0x41C6CE57 ^ seed) & m
    data = text.encode("utf-16-le")
    for i in range(0, len(data), 2):
        ch = data[i] | (data[i + 1] << 8)
        h1 = ((h1 ^ ch) * 2654435761) & m
        h2 = ((h2 ^ ch) * 1597334677) & m
    h1 = ((h1 ^ (h1 >> 16)) * 2246822507) & m
    h1 ^= ((h2 ^ (h2 >> 13)) * 3266489909) & m
    h2 = ((h2 ^ (h2 >> 16)) * 2246822507) & m
    h2 ^= ((h1 ^ (h1 >> 13)) * 3266489909) & m
    return 4294967296 * (2097151 & h2) + h1


def key(text: str) -> str:
    return format(cyrb53(text), "x")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sentences")
    ap.add_argument("--model", required=True, help="folder with kokoro-v1.0.onnx and voices-v1.0.bin")
    ap.add_argument("--out", default="data/tts")
    ap.add_argument("--voice", default="af_heart")
    ap.add_argument("--pages", default="", help="comma-separated page files to do first (or only, with --only)")
    ap.add_argument("--only", action="store_true")
    ap.add_argument("--kbps", type=int, default=48)
    a = ap.parse_args()

    import numpy as np
    import lameenc
    from kokoro_onnx import Kokoro

    book = json.load(open(a.sentences, encoding="utf-8"))
    first = [p for p in a.pages.split(",") if p]
    order = first + ([] if a.only else [p for p in book if p not in first])
    todo, seen = [], set()
    for page in order:
        for s in book.get(page) or []:
            if isinstance(s, str) and s not in seen:
                seen.add(s)
                todo.append(s)

    outdir = os.path.join(a.out, a.voice)
    os.makedirs(outdir, exist_ok=True)
    tts = Kokoro(os.path.join(a.model, "kokoro-v1.0.onnx"), os.path.join(a.model, "voices-v1.0.bin"))

    done = skipped = 0
    audio_s = 0.0
    t0 = time.time()
    for n, s in enumerate(todo, 1):
        path = os.path.join(outdir, key(s) + ".mp3")
        if os.path.exists(path):
            skipped += 1
            continue
        samples, rate = tts.create(s, voice=a.voice, speed=1.0, lang="en-gb" if a.voice.startswith("b") else "en-us")
        pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes()
        enc = lameenc.Encoder()
        enc.set_bit_rate(a.kbps)
        enc.set_in_sample_rate(rate)
        enc.set_channels(1)
        enc.set_quality(2)
        mp3 = enc.encode(pcm) + enc.flush()
        tmp = path + ".part"
        with open(tmp, "wb") as f:
            f.write(mp3)
        os.replace(tmp, path)
        done += 1
        audio_s += len(samples) / rate
        if done % 25 == 0:
            el = time.time() - t0
            left = (len(todo) - n) * el / done
            print(f"{n}/{len(todo)}  {audio_s / 60:.0f} min audio in {el / 60:.1f} min  ~{left / 60:.0f} min left", flush=True)

    # The player lists the neural voices it finds here.
    vpath = os.path.join(a.out, "voices.json")
    voices = json.load(open(vpath)) if os.path.exists(vpath) else []
    if a.voice not in voices:
        voices.append(a.voice)
    json.dump(voices, open(vpath, "w"))
    print(f"done: {done} new, {skipped} already there, {len(todo)} sentences")


if __name__ == "__main__":
    sys.exit(main())
