"""Musique originale (synthétisée) + bruitages, mixée sous la voix off : python3 music.py voice.mp3 out.wav"""
import numpy as np, wave, sys, subprocess

SR, DUR, BPM = 44100, 31.0, 112
N = int(SR * DUR); beat = 60 / BPM
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(3)

def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * g; L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def kick():
    n = int(.3 * SR); t = np.arange(n) / SR; f = 48 + 120 * np.exp(-t * 32)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)
def hat():
    n = int(.05 * SR); s = rng.standard_normal(n); s -= np.convolve(s, np.ones(4) / 4, 'same'); return s * env(n, .001, .012) * .2
def clap():
    n = int(.2 * SR); s = rng.standard_normal(n); s = np.convolve(s, np.ones(6) / 6, 'same') - np.convolve(s, np.ones(40) / 40, 'same'); return s * env(n, .001, .05) * .5
def tone(f, d, shape='pluck', g=.3):
    n = int(d * SR); t = np.arange(n) / SR
    if shape == 'pluck': s = (np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t)) * env(n, .004, .14)
    elif shape == 'bass': s = np.tanh(2 * np.sin(2*np.pi*f*t)) * env(n, .01, .3)
    elif shape == 'bell': s = (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.76*t)) * env(n, .002, .35)
    return s * g
def whoosh(d=.45, up=True):
    n = int(d * SR); s = rng.standard_normal(n); out = np.zeros(n); a = 0
    for i in range(n):
        x = i / n; c = (.02 + .25 * (x if up else 1 - x)); a += c * (s[i] - a); out[i] = a
    return out * np.sin(np.pi * np.arange(n) / n) * .9
nf = lambda m: 440 * 2 ** ((m - 69) / 12)

chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am F C G
bass = [33, 29, 36, 31]; end = 30.2
t = 0.0; i = 0
while t < end:
    bar = int(t / (4 * beat)) % 4; b = i % 4
    intro = t < 4.0
    add(kick(), t, .55 if not intro else .35)
    if b in (1, 3) and not intro: add(clap(), t, .5)
    add(hat(), t + beat / 2, .8, .3)
    if not intro: add(tone(nf(bass[bar]), beat * .9, 'bass', .22), t)
    ch = chords[bar]; arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12]
    add(tone(nf(arp[b]), .3, 'pluck', .11), t, pan=-.3); add(tone(nf(arp[(b + 2) % 4]), .3, 'pluck', .08), t + beat / 2, pan=.3)
    t += beat; i += 1
# bruitages calés sur l'animation
for w in (4.0, 5.85, 13.95, 20.9, 25.55): add(whoosh(), w - .2, .35)
for p in (0.92, 2.15, 3.2, 6.3, 6.7, 8.04, 9.08, 12.45, 14.75, 15.95, 17.1, 18.85, 22.1, 22.9, 23.82, 24.5, 26.3, 26.85, 27.4, 28.6):
    add(tone(nf(84), .12, 'pluck', .12), p); add(tone(nf(91), .12, 'pluck', .08), p + .05)
for j, m in enumerate([88, 91, 96, 100, 103]): add(tone(nf(m), .5, 'bell', .1), 12.7 + j * .09)   # pluie de gemmes
for j, m in enumerate([79, 84, 88]): add(tone(nf(m), .5, 'bell', .12), 22.45 + j * .08)            # coffre
add(np.ones(1), 0)
fade = np.ones(N); fe = int(end * SR); fade[fe:] = np.linspace(1, 0, N - fe) ** 2
mus = np.stack([L, R], 1) * fade[:, None]
# voix
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
v = np.frombuffer(raw, np.int16).astype(np.float64) / 32768; v = np.pad(v, (0, max(0, N - len(v))))[:N]
venv = np.convolve(np.abs(v), np.ones(4410) / 4410, 'same'); duck = 1 - .55 * np.clip(venv / .05, 0, 1)
mus *= duck[:, None]
mix = mus * .55 + np.stack([v, v], 1) * 1.0
mix /= max(1e-9, np.abs(mix).max()) / .92
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', DUR)
