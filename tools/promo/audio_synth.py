"""Tanıtım videoları için özgün müzik ve ses efektleri (F7-08) — tamamen kodla sentezlenir, lisans sorunu yok.

Müzik: "bürokrat pizzicato" — La minör, 100 BPM; pizzicato bas + oynak pizzicato melodi (Karplus-Strong),
saat tık-takı (tahta blok), çok kısık sıcak pad. Oyunun "ciddi resim, absürt konu" tonuna uygun: ölçülü, hafif komik.
Efektler: tap (dokunma), stamp (mühür), chime (son kartı).
"""
import numpy as np

SR = 44100
BPM = 100
BEAT = 60 / BPM


def _env(n, a=0.002, d=0.25):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e


def pluck(freq, dur, rng, bright=0.5, decay=0.996):
    """Karplus-Strong telli çalgı (pizzicato)."""
    n = int(dur * SR)
    period = max(2, int(SR / freq))
    buf = (rng.random(period) * 2 - 1) * 0.5
    # parlaklık: başlangıç gürültüsünü yumuşat
    for _ in range(int((1 - bright) * 3)):
        buf = 0.5 * (buf + np.roll(buf, 1))
    out = np.zeros(n)
    b = buf.copy()
    idx = 0
    for i in range(n):
        out[i] = b[idx]
        nxt = (idx + 1) % period
        b[idx] = decay * 0.5 * (b[idx] + b[nxt])
        idx = nxt
    out *= _env(n, 0.001, dur * 0.6)
    return out


def note(name):
    names = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
    octv = int(name[-1]); key = name[:-1]
    midi = 12 * (octv + 1) + names[key]
    return 440 * 2 ** ((midi - 69) / 12)


def woodblock(dur=0.09, f=1650, amp=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.018) + 0.4 * np.sin(2 * np.pi * f * 1.52 * t) * np.exp(-t / 0.010)
    return s * amp


def pad(freqs, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + 0.3) for f in freqs)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
    return s * a / len(freqs)


def add(buf, sig, at):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[:j - i]


# Akorlar (her biri 1 ölçü): Am – F – C – E  |  Am – Dm – E – Am
PROG = [
    ('A2', ['A3', 'C4', 'E4']), ('F2', ['F3', 'A3', 'C4']), ('C3', ['C4', 'E4', 'G4']), ('E2', ['E3', 'G#3', 'B3']),
    ('A2', ['A3', 'C4', 'E4']), ('D3', ['D4', 'F4', 'A4']), ('E2', ['E3', 'G#3', 'B3']), ('A2', ['A3', 'C4', 'E4']),
]
# Melodi motifi (8'lik notalar, None = sus): akor seslerinden oynak, "parmak ucunda yürüyüş"
MOTIF = [
    ['E5', None, 'C5', None, 'A4', 'B4', 'C5', None],
    ['C5', None, 'A4', None, 'F4', 'G4', 'A4', None],
    ['G4', None, 'E5', None, 'C5', None, 'D5', 'E5'],
    ['B4', None, 'G#4', None, 'E4', None, None, None],
    ['E5', None, 'C5', None, 'A4', 'B4', 'C5', 'D5'],
    ['F5', None, 'D5', None, 'A4', None, 'D5', None],
    ['E5', 'D5', 'C5', 'B4', 'G#4', None, 'B4', None],
    ['A4', None, 'E4', None, 'A4', None, None, None],
]


def music(duration, seed=7):
    rng = np.random.default_rng(seed)
    n = int((duration + 1) * SR)
    mus = np.zeros(n)
    bar = 4 * BEAT
    bars = int(np.ceil(duration / bar)) + 1
    cache = {}

    def pl(name, dur, bright, decay):
        k = (name, dur, bright, decay)
        if k not in cache: cache[k] = pluck(note(name), dur, rng, bright, decay)
        return cache[k]

    for b in range(bars):
        t0 = b * bar
        root, chord = PROG[b % len(PROG)]
        intro = b < 2
        # bas: 1. ve 3. vuruş (+ 4.5'ta küçük geçiş)
        add(mus, 0.55 * pl(root, 0.9, 0.2, 0.994), t0)
        add(mus, 0.45 * pl(root, 0.9, 0.2, 0.994), t0 + 2 * BEAT)
        # saat: her vuruşta tık, ara vuruşta çok hafif
        for q in range(4):
            add(mus, 0.10 * woodblock(f=1650 if q % 2 == 0 else 1320), t0 + q * BEAT)
            add(mus, 0.035 * woodblock(f=2400), t0 + (q + 0.5) * BEAT)
        # pad
        add(mus, 0.05 * pad([note(c) for c in chord], bar + 0.3), t0)
        if intro: continue
        # akor vuruşları: 2 ve 4'te kısa pizzicato akor
        for q in (1, 3):
            for c in chord:
                add(mus, 0.13 * pl(c, 0.35, 0.5, 0.990), t0 + q * BEAT + rng.uniform(0, 0.008))
        # melodi (ikinci 8 ölçüde bir oktav ses değişimi yok; hafif insan zamanlaması)
        for k, m in enumerate(MOTIF[b % len(MOTIF)]):
            if m: add(mus, 0.30 * pl(m, 0.45, 0.75, 0.993), t0 + k * BEAT / 2 + rng.uniform(-0.006, 0.006))
    mus = mus[:int(duration * SR)]
    # yumuşak giriş/çıkış
    fi = int(0.4 * SR); fo = int(min(2.5, duration / 4) * SR)
    mus[:fi] *= np.linspace(0, 1, fi)
    mus[-fo:] *= np.linspace(1, 0, fo) ** 1.5
    return mus


def sfx(name, rng=None):
    rng = rng or np.random.default_rng(3)
    if name == 'tap':
        n = int(0.06 * SR); t = np.arange(n) / SR
        return 0.35 * (rng.random(n) * 2 - 1) * np.exp(-t / 0.004) + 0.4 * np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.02)
    if name == 'stamp':
        n = int(0.45 * SR); t = np.arange(n) / SR
        thud = np.sin(2 * np.pi * (95 - 40 * t) * t) * np.exp(-t / 0.09)
        paper = (rng.random(n) * 2 - 1) * np.exp(-t / 0.03)
        paper = np.convolve(paper, np.ones(6) / 6, mode='same')
        return 0.9 * thud + 0.35 * paper
    if name == 'chime':
        n = int(2.2 * SR); t = np.arange(n) / SR
        s = np.zeros(n)
        for i, f in enumerate([note('A4'), note('C5'), note('E5'), note('A5')]):
            d = int(i * 0.09 * SR)
            tt = t[:n - d]
            s[d:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.7) * (0.5 + 0.5 * np.sin(2 * np.pi * 2 * f * tt) ** 2)
        return 0.22 * s
    raise ValueError(name)


def mix(duration, events, with_music=True):
    """events: [(zaman, ad)] → stereo int16 dizi"""
    out = music(duration) * 0.55 if with_music else np.zeros(int(duration * SR))
    for at, name in events:
        if 0 <= at < duration: add(out, sfx(name) * (0.8 if name != 'chime' else 1.0), at)
    peak = np.max(np.abs(out)) or 1
    out = out / peak * 0.85
    st = np.stack([out, out], axis=1)
    return (st * 32767).astype(np.int16)
