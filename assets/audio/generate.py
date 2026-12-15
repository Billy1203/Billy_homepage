"""Render the three original desk demo compositions. Requires NumPy and ffmpeg.

No recordings, samples, or third-party melodies are used. Run from any directory:
    python3 assets/audio/generate.py
"""
from pathlib import Path
import subprocess
import tempfile
import wave
import numpy as np

RATE = 32000
DURATION = 48
ROOT = Path(__file__).resolve().parent
rng = np.random.default_rng(1203)


def note(midi, length, kind='keys'):
    t = np.arange(round(length * RATE)) / RATE
    hz = 440 * 2 ** ((midi - 69) / 12)
    if kind == 'pad':
        tone = np.sin(2 * np.pi * hz * t) + .25 * np.sin(2 * np.pi * hz * 1.003 * t)
        tone += .12 * np.sin(2 * np.pi * hz * 2 * t)
        env = np.minimum(t / 1.3, 1) * np.minimum((length - t) / 2.0, 1)
    else:
        tone = np.sin(2 * np.pi * hz * t)
        tone += .32 * np.sin(2 * np.pi * hz * 2 * t) * np.exp(-t * 1.7)
        tone += .12 * np.sin(2 * np.pi * hz * 3 * t) * np.exp(-t * 3)
        env = (1 - np.exp(-t * 70)) * np.exp(-t * (1.5 if kind == 'keys' else 2.1))
        env *= np.minimum((length - t) / .15, 1)
    return tone * env


def put(track, sound, start, level=1):
    pos = round(start * RATE)
    n = min(len(sound), len(track) - pos)
    if n > 0:
        track[pos:pos + n] += sound[:n] * level


def master(track, name):
    # A quiet stereo echo gives these mono instruments a little room, without samples.
    left = track.copy()
    right = track.copy()
    for delay, gain in [(0.23, .13), (.47, .07), (.71, .04)]:
        n = round(delay * RATE)
        right[n:] += track[:-n] * gain
        left[n + 173:] += track[:-n - 173] * gain * .7
    stereo = np.column_stack([left, right])
    fade = np.minimum(np.arange(len(track)) / (RATE * 1.2), 1)
    fade *= np.minimum((len(track) - 1 - np.arange(len(track))) / (RATE * 3), 1)
    stereo *= fade[:, None]
    stereo *= .62 / max(np.max(np.abs(stereo)), .01)
    assert np.isfinite(stereo).all() and np.sqrt(np.mean(stereo ** 2)) > .02
    assert np.max(np.abs(stereo)) < 1
    with tempfile.NamedTemporaryFile(suffix='.wav') as source:
        with wave.open(source.name, 'wb') as wav:
            wav.setnchannels(2)
            wav.setsampwidth(2)
            wav.setframerate(RATE)
            wav.writeframes((stereo * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', source.name,
                        '-codec:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1',
                        str(ROOT / (name + '.mp3'))], check=True)


# A deliberately unhurried original four-chord motif; 80 BPM, two bars per chord.
chords = [[48, 55, 59, 62], [45, 52, 55, 59], [41, 48, 52, 57], [43, 50, 53, 57]]
lofi = np.zeros(RATE * DURATION)
for bar in range(8):
    start = bar * 6
    chord = chords[bar % 4]
    for beat in [0, 1.5, 3, 4.5]:
        for j, pitch in enumerate(chord):
            put(lofi, note(pitch + 12, 3, 'soft'), start + beat + j * .018, .07)
    for beat in [0, 3]:
        put(lofi, note(chord[0] - 12, 2.1), start + beat, .17)
    for step in range(8):
        onset = start + step * .75 + (.055 if step % 2 else 0)
        t = np.arange(round(.25 * RATE)) / RATE
        if step in [0, 4]:
            kick = np.sin(2 * np.pi * (48 * t + 1.2 * (1 - np.exp(-t * 25)))) * np.exp(-t * 22)
            put(lofi, kick, onset, .13)
        if step in [2, 6]:
            noise = rng.normal(size=len(t))
            smooth = np.convolve(noise, np.ones(8) / 8, mode='same')
            put(lofi, smooth * np.exp(-t * 30), onset, .055)
        noise = rng.normal(size=len(t))
        put(lofi, np.diff(noise, prepend=0) * np.exp(-t * 110), onset, .012)
master(lofi, 'paper-and-coffee')

keys = np.zeros(RATE * DURATION)
melody = [72, 76, 79, 74, 71, 67, 69, 72, 76, 72, 69, 67, 65, 69, 72, 74]
for bar in range(8):
    chord = chords[bar % 4]
    for j, pitch in enumerate(chord):
        put(keys, note(pitch, 5.5), bar * 6 + j * .11, .13)
    for j in range(4):
        pitch = melody[(bar * 2 + j) % len(melody)]
        put(keys, note(pitch, 4), bar * 6 + j * 1.35 + .4, .13 if j % 2 else .17)
master(keys, 'window-light')

ambient = np.zeros(RATE * DURATION)
for bar in range(8):
    chord = chords[bar % 4]
    for pitch in chord:
        put(ambient, note(pitch, 9, 'pad'), bar * 6, .055)
    for j in range(4):
        put(ambient, note(chord[(j + bar) % 4] + 24, 4), bar * 6 + j * 1.5, .035)
master(ambient, 'after-hours')
print('Rendered three original 48-second stereo MP3 tracks.')
