# sfx.py - Sound effects synthesis
import numpy as np

SR = 44100

def tone(freq, duration, waveform='sine', envelope=None):
    """Generate a tone"""
    t = np.linspace(0, duration, int(SR * duration), False)
    if waveform == 'sine':
        sig = np.sin(2 * np.pi * freq * t)
    elif waveform == 'square':
        sig = np.sign(np.sin(2 * np.pi * freq * t))
    elif waveform == 'saw':
        sig = 2 * (t * freq - np.floor(0.5 + t * freq))
    else:
        sig = np.sin(2 * np.pi * freq * t)

    if envelope:
        sig *= envelope(len(sig))
    return sig

def noise(duration, color='white'):
    """Generate noise"""
    n = int(SR * duration)
    if color == 'white':
        sig = np.random.randn(n)
    elif color == 'pink':
        # Simplified pink noise
        sig = np.random.randn(n)
        # Apply 1/f filter (simplified)
        for _ in range(3):
            sig = np.cumsum(sig)
            sig = sig / np.max(np.abs(sig))
    elif color == 'brown':
        sig = np.cumsum(np.random.randn(n))
        sig = sig / np.max(np.abs(sig))
    return sig

def wind(duration, intensity=1.0):
    """Wind sound"""
    base = noise(duration, 'brown') * 0.3
    # Add gusts
    gusts = np.zeros_like(base)
    for i in range(int(duration * 0.5)):
        start = int(i * 2 * SR)
        end = min(start + int(1.5 * SR), len(gusts))
        if start < len(gusts):
            gust_env = np.hanning(end - start)
            gusts[start:end] += noise((end - start) / SR, 'pink') * gust_env * 0.5
    return (base + gusts) * intensity

def geiger_click():
    """Single geiger counter click"""
    t = np.linspace(0, 0.01, int(SR * 0.01), False)
    click = np.exp(-t * 2000) * np.sin(2 * np.pi * 3000 * t)
    return click * 0.5

def geiger_sequence(duration, cpm=60):
    """Geiger counter sequence (counts per minute)"""
    sig = np.zeros(int(SR * duration))
    interval = 60 / cpm
    for i in range(int(duration / interval)):
        pos = int(i * interval * SR)
        if pos + len(geiger_click()) < len(sig):
            sig[pos:pos+len(geiger_click())] += geiger_click()
    return sig

def camera_shutter():
    """Camera shutter click"""
    t = np.linspace(0, 0.05, int(SR * 0.05), False)
    sig = np.exp(-t * 80) * (np.sin(2 * np.pi * 200 * t) + 0.5 * np.sin(2 * np.pi * 400 * t))
    return sig * 0.3

def tent_pole_snap():
    """Tent pole snapping"""
    t = np.linspace(0, 0.1, int(SR * 0.1), False)
    sig = np.exp(-t * 50) * np.sin(2 * np.pi * 150 * t) * (1 + 0.5 * np.sin(2 * np.pi * 30 * t))
    return sig * 0.4

def snow_crunch():
    """Footstep in snow"""
    t = np.linspace(0, 0.15, int(SR * 0.15), False)
    sig = noise(0.15, 'white') * np.exp(-t * 30) * 0.2
    return sig

def fire_crackle(duration):
    """Fire crackling"""
    sig = np.zeros(int(SR * duration))
    for _ in range(int(duration * 10)):
        pos = np.random.randint(0, len(sig) - 1000)
        click = np.exp(-np.linspace(0, 10, 1000) * 20) * np.random.randn(1000) * 0.1
        sig[pos:pos+1000] += click
    return sig

def low_drone(freq, duration):
    """Low ominous drone"""
    t = np.linspace(0, duration, int(SR * duration), False)
    sig = np.sin(2 * np.pi * freq * t) * 0.1
    sig += np.sin(2 * np.pi * freq * 2 * t) * 0.05
    sig += np.sin(2 * np.pi * freq * 3 * t) * 0.025
    # Slow modulation
    mod = 0.5 + 0.5 * np.sin(2 * np.pi * 0.1 * t)
    return sig * mod

def envelope_adsr(length, attack=0.01, decay=0.1, sustain=0.7, release=0.2, sr=SR):
    """ADSR envelope"""
    a = int(attack * sr)
    d = int(decay * sr)
    r = int(release * sr)
    s = length - a - d - r
    env = np.ones(length)
    if a > 0:
        env[:a] = np.linspace(0, 1, a)
    if d > 0:
        env[a:a+d] = np.linspace(1, sustain, d)
    if s > 0:
        env[a+d:a+d+s] = sustain
    if r > 0:
        env[-r:] = np.linspace(sustain, 0, r)
    return env