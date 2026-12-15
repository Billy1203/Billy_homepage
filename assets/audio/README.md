# Desk demo music

These are original procedural compositions created for the desk homepage implementation, not recordings by Billy. They contain no external recordings, samples, or third-party melodies. All tones and percussion are synthesized mathematically by the included `generate.py`; the seeded noise only supplies light percussion.

| File | Title | Style | Duration |
| --- | --- | --- | --- |
| paper-and-coffee.mp3 | Paper & Coffee / 纸页与咖啡 | Soft lo-fi | 48 s |
| window-light.mp3 | Window Light / 窗边的光 | Quiet synthesized keys | 48 s |
| after-hours.mp3 | After Hours / 夜深以后 | Ambient electronic | 48 s |

Audio format: 32 kHz stereo MP3, 96 kbit/s; approximately 578 kB each. Files and synthesis source are supplied under the repository's MIT license. No third-party music credit or license is required. The public `/music/` page describes the provenance honestly.

To reproduce: install Python 3, NumPy and ffmpeg (with libmp3lame), then run `python3 assets/audio/generate.py`. These are authoring tools only; browser playback and Jekyll need none of them. The generator includes checks for finite, non-silent audio and clipping headroom.

To replace: edit `_data/music.yml`, place legally usable audio in this directory, and update `/music/` (`_pages/music.md`) with the real source/license. Both title and artist support English and Chinese. Set `cover` to an optional site-relative image path. Audio is fetched on user action, never on initial page load; each track plays once rather than looping automatically.
