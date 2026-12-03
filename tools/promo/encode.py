"""Tanıtım videoları — kurgu ve dışa aktarma (F7-08)

Kullanım:  python -I tools/promo/encode.py [video-id ...]     (boşsa kaydedilmiş hepsi)
Girdi:     %TEMP%/oneday-promo-frames/<id>/ (tools/promo/record.mjs çıktısı)
Çıktı:     tanitim-videolari/<id>.mp4          (müzik + efekt)
           tanitim-videolari/<id>-muziksiz.mp4 (yalnızca efekt — platformun kendi müziğini eklemek için)
ffmpeg: imageio-ffmpeg paketindeki gömülü ikili kullanılır.
"""
import bisect
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import imageio_ffmpeg

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audio_synth  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
FRAMES = Path(tempfile.gettempdir()) / 'oneday-promo-frames'
OUT = ROOT / 'tanitim-videolari'
FPS = 30
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def keep_ranges(meta):
    """'cut'…'uncut' işaretleri arasını çıkar → [(kaynak_başı, kaynak_sonu)]"""
    ranges, start = [], 0.0
    for m in meta['marks']:
        if m['name'] == 'cut': ranges.append((start, m['t'])); start = None
        elif m['name'] == 'uncut': start = m['t']
    if start is not None: ranges.append((start, meta['duration']))
    return [(a, b) for a, b in ranges if b - a > 0.02]


def src_to_out(t, ranges):
    acc = 0.0
    for a, b in ranges:
        if t < a: return acc  # kesik aralıktaki olay → sonraki parçanın başına
        if t <= b: return acc + (t - a)
        acc += b - a
    return acc


def encode(vid):
    d = FRAMES / vid
    meta = json.loads((d / 'frames.json').read_text(encoding='utf-8'))
    ts = meta['frames']
    ranges = keep_ranges(meta)
    total = sum(b - a for a, b in ranges)
    n_out = int(total * FPS)
    # her çıkış karesi için kaynak kare
    picks, acc, ri = [], 0.0, 0
    for k in range(n_out):
        t = k / FPS
        while ri < len(ranges) - 1 and t >= acc + (ranges[ri][1] - ranges[ri][0]):
            acc += ranges[ri][1] - ranges[ri][0]; ri += 1
        src = ranges[ri][0] + (t - acc)
        picks.append(max(0, bisect.bisect_right(ts, src) - 1))
    events = [(src_to_out(m['t'], ranges), m['name'][4:]) for m in meta['marks'] if m['name'].startswith('sfx:')]

    OUT.mkdir(exist_ok=True)
    w, h = meta['size']
    for variant, with_music in (('', True), ('-muziksiz', False)):
        audio = audio_synth.mix(total, events, with_music)
        wav = d / f'audio{variant}.wav'
        with wave.open(str(wav), 'wb') as wf:
            wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(audio_synth.SR); wf.writeframes(audio.tobytes())
        dst = OUT / f'{vid}{variant}.mp4'
        fade_out = max(0.0, total - 0.6)
        cmd = [FFMPEG, '-y', '-loglevel', 'error',
               '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
               '-i', str(wav),
               '-vf', f'scale={w}:{h}:flags=lanczos,fade=t=in:st=0:d=0.35,fade=t=out:st={fade_out:.2f}:d=0.6,format=yuv420p',
               '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-r', str(FPS),
               *(['-af', 'loudnorm=I=-16:TP=-1.5:LRA=11'] if with_music else []),  # sosyal medya ses seviyesi
               '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', '-movflags', '+faststart', str(dst)]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        cache = {}
        for i in picks:
            if i not in cache:
                cache.clear(); cache[i] = (d / f'{i:05d}.jpg').read_bytes()
            p.stdin.write(cache[i])
        p.stdin.close(); p.wait()
        if p.returncode: raise SystemExit(f'ffmpeg hata: {vid}')
        print(f'OK {dst.relative_to(ROOT)}  {total:.1f} sn  {w}x{h}  {dst.stat().st_size / 1e6:.1f} MB')


if __name__ == '__main__':
    ids = sys.argv[1:] or sorted(p.name for p in FRAMES.iterdir() if (p / 'frames.json').exists() and p.name != 'test')
    for v in ids: encode(v)
