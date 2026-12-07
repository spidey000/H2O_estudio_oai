"""Generate study audio from the live catalog using Piper and FFmpeg."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
import wave

from piper_tts import PiperVoice, SynthesisConfig


ROOT = Path(__file__).resolve().parents[1]
LANGUAGES = {'en-GB': 'en-gb', 'es-ES': 'es'}
TARGET_WORDS_PER_MINUTE = 125


def encode(target, clip, wav):
    with wave.open(BytesIO(wav), 'rb') as audio:
        duration = audio.getnframes() / audio.getframerate()
    count = len(re.findall(r"\b\w+(?:[’']\w+)?", clip['text']))
    minimum = count * 60 / TARGET_WORDS_PER_MINUTE
    rate = max(0.5, min(1.0, duration / minimum)) if count >= 3 else 1.0
    subprocess.run([
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'wav', '-i', 'pipe:0',
        '-af', f'atempo={rate:.6f}',
        '-codec:a', 'libmp3lame', '-b:a', '48k', '-id3v2_version', '4',
        '-metadata', f"title={clip['text']}", '-metadata', f"language={clip['lang']}",
        str(target / f"{clip['name']}.mp3")
    ], input=wav, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--british-model', type=Path, required=True)
    parser.add_argument('--spanish-model', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(subprocess.check_output(
        ['node', 'scripts/lesson-audio.mjs', '--manifest'], cwd=ROOT, text=True))
    models = {'en-GB': PiperVoice.load(args.british_model), 'es-ES': PiperVoice.load(args.spanish_model)}
    for lang, model in models.items():
        assert model.config.espeak_voice.split('-x-', 1)[0] == LANGUAGES[lang], (lang, model.config.espeak_voice)
    speed = SynthesisConfig(length_scale=1.55)
    with ThreadPoolExecutor(max_workers=2) as encoders:
        pending = []
        for clip in manifest:
            audio = BytesIO()
            with wave.open(audio, 'wb') as wav:
                models[clip['lang']].synthesize_wav(clip['text'], wav, syn_config=speed)
            pending.append(encoders.submit(encode, args.output, clip, audio.getvalue()))
            if len(pending) >= 4:
                pending.pop(0).result()
        for result in pending:
            result.result()
    print(f'{len(manifest)} audios generados en {args.output}')


if __name__ == '__main__':
    main()
