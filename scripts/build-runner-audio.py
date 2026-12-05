"""Build the runner's audio sprites with Piper 1.5+ and FFmpeg.

Pass a directory with sci.zip, interface.zip, davefx.onnx, sharvard.onnx and
both .onnx.json files. Sources and licences are in public/assets/runner/CREDITS.md.
"""

import argparse
import array
import json
from pathlib import Path
import subprocess
import tempfile
import wave
import zipfile

from piper import PiperVoice, SynthesisConfig

RATE = 22050
PADDING = RATE // 10
EFFECTS = {
    'start': ('interface', 'maximize_003', .6),
    'resume': ('interface', 'open_001', .4),
    'car-ahead': ('sci', 'computerNoise_003', .32),
    'rubble-ahead': ('interface', 'scratch_001', .32),
    'trap-ahead': ('sci', 'forceField_001', .35),
    'pod-ahead': ('interface', 'pluck_002', .35),
    'car-hit': ('sci', 'impactMetal_002', .64),
    'rubble-hit': ('sci', 'explosionCrunch_001', .64),
    'trap-hit': ('sci', 'laserRetro_002', .62),
    'clear': ('sci', 'thrusterFire_001', .25),
    'pod-open': ('sci', 'doorOpen_002', .72),
    'pod-missed': ('interface', 'back_002', .32),
    'join': ('interface', 'drop_002', .30),
    'result-gate': ('interface', 'question_001', .42),
    'missing-factor': ('interface', 'switch_002', .4),
    'stark-pods': ('sci', 'computerNoise_001', .45),
    'compare': ('interface', 'question_004', .42),
    'shield-gate': ('sci', 'forceField_003', .60),
    'hint': ('interface', 'toggle_002', .34),
    'portal-cross': ('sci', 'spaceEngineSmall_001', .55),
    'correct': ('interface', 'confirmation_001', .68),
    'wrong': ('interface', 'error_003', .54),
    'portal-missed': ('interface', 'minimize_002', .48),
    'shield-break': ('interface', 'glass_003', .74),
    'shield-hold': ('sci', 'forceField_004', .7),
    'patrol': ('sci', 'laserSmall_000', .62),
    'rescue': ('sci', 'spaceEngineLow_002', .52),
    'fight': ('sci', 'laserLarge_001', .82),
    'boss': ('sci', 'lowFrequency_explosion_001', .90),
    'clash': ('sci', 'impactMetal_004', .36),
    'battle-win': ('interface', 'confirmation_003', .74),
    'battle-loss': ('interface', 'error_008', .80),
    'mission-win': ('interface', 'confirmation_004', .95),
    'mission-loss': ('sci', 'doorClose_001', .85),
}

# Original Spanish lines. 0 is J.A.R.V.I.S. and 1 is the pilot.
RADIO = {
    'ready': (0, 'Escuadrón listo. Vamos, Hugo.'),
    'result': (0, '¡Correcto, Hugo! Refuerzos en camino.'),
    'factor': (0, 'Encontraste el factor. ¡Buen trabajo!'),
    'pods': (0, '¡Cálculo correcto! Armaduras en marcha.'),
    'compare': (0, '¡Elegiste el refuerzo mayor!'),
    'shield': (0, '¡Capa del escudo desactivada!'),
    'rescue': (0, 'Quedan pocos aliados. Recoge ese pod.'),
    'fight': (1, '¡Drones delante! Escuadrón, al combate.'),
    'boss': (1, 'Ese es el núcleo de Ultrón. ¡Vamos!'),
    'battle-win': (1, 'Patrulla despejada. ¡Adelante!'),
    'retreat': (1, '¡Atrás, equipo! Busquemos refuerzos.'),
    'mission-win': (0, '¡Misión cumplida! Núcleo de Ultrón desactivado.'),
    'mission-loss': (0, 'Fin de la misión. Puedes intentarlo de nuevo, Hugo.'),
}


def samples(file, filters, limit=None):
    command = ['ffmpeg', '-v', 'error', '-i', str(file), '-af', filters, '-ac', '1', '-ar', str(RATE)]
    if limit:
        command += ['-t', str(limit)]
    raw = array.array('f', subprocess.check_output(command + ['-f', 'f32le', '-']))
    peak = max(map(abs, raw))
    audible = [i for i, sample in enumerate(raw) if abs(sample) > peak * .018]
    trimmed = raw[max(0, audible[0] - RATE // 80):audible[-1] + RATE // 28 + 1]
    fade = min(RATE // 40, len(trimmed) // 2)
    for i in range(fade):
        trimmed[-1-i] *= i / fade
    return array.array('h', (int(sample * 27000 / peak) for sample in trimmed))


def sprite(output, clips, temporary):
    offsets = {}
    wav = temporary / 'sprite.wav'
    cursor = PADDING
    gap = bytes(PADDING * 2)
    with wave.open(str(wav), 'wb') as audio:
        audio.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        audio.writeframes(gap)
        for name, clip in clips:
            offsets[name] = [round(cursor / RATE, 6), round(len(clip) / RATE, 6)]
            audio.writeframes(clip.tobytes())
            audio.writeframes(gap)
            cursor += len(clip) + PADDING
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-codec:a', 'libmp3lame', '-b:a', '56k', str(output)], check=True)
    return offsets


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('inputs', type=Path)
    inputs = parser.parse_args().inputs
    public = Path(__file__).resolve().parents[1] / 'public'
    output = public / 'assets' / 'runner' / 'audio'
    output.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as work, zipfile.ZipFile(inputs / 'sci.zip') as sci, zipfile.ZipFile(inputs / 'interface.zip') as interface:
        temporary = Path(work)
        archives = {'sci': sci, 'interface': interface}
        def effects():
            for name, (pack, stem, limit) in EFFECTS.items():
                file = temporary / 'effect.ogg'
                file.write_bytes(archives[pack].read(f'Audio/{stem}.ogg'))
                yield name, samples(file, 'highpass=f=70,lowpass=f=6500', limit)
        sfx = sprite(output / 'effects.mp3', effects(), temporary)
        voices = [PiperVoice.load(inputs / f'{model}.onnx') for model in ('davefx', 'sharvard')]
        def radio():
            for name, (speaker, line) in RADIO.items():
                file = temporary / 'voice.wav'
                with wave.open(str(file), 'wb') as audio:
                    voices[speaker].synthesize_wav(line, audio, syn_config=SynthesisConfig(speaker_id=1 if speaker else None, length_scale=1.03))
                band = 'highpass=f=180,lowpass=f=4850' if speaker == 0 else 'highpass=f=105,lowpass=f=6000'
                yield name, samples(file, f'{band},acompressor=threshold=0.1:ratio=2.2:attack=10:release=90')
        spoken = sprite(output / 'radio.mp3', radio(), temporary)
    manifest = '// Generated by scripts/build-runner-audio.py. Entries are [offset, duration] in seconds.\n'
    for label, offsets in [('effectClips', sfx), ('radioClips', spoken)]:
        manifest += f'export const {label} = {{\n'
        manifest += ''.join(f'  {json.dumps(name)}: {values},\n' for name, values in offsets.items()) + '};\n'
    (public / 'runner-audio-clips.js').write_text(manifest)


if __name__ == '__main__':
    main()
