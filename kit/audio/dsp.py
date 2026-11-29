# dsp.py - Digital signal processing utilities
import numpy as np

def normalize(audio, target_lufs=-14):
    """Normalize audio to target LUFS (simplified)"""
    rms = np.sqrt(np.mean(audio**2))
    if rms > 0:
        target_rms = 10**(target_lufs / 20)
        audio = audio * (target_rms / rms)
    return np.clip(audio, -1, 1)

def duck(music, voice, threshold=-20, ratio=4, attack=0.01, release=0.1, sr=44100):
    """Duck music under voice"""
    # Simplified sidechain compression
    voice_env = np.abs(voice)
    # Smooth envelope
    attack_samples = int(attack * sr)
    release_samples = int(release * sr)
    for i in range(1, len(voice_env)):
        if voice_env[i] > voice_env[i-1]:
            voice_env[i] = voice_env[i-1] + (voice_env[i] - voice_env[i-1]) * (1 - np.exp(-1/attack_samples))
        else:
            voice_env[i] = voice_env[i-1] + (voice_env[i] - voice_env[i-1]) * (1 - np.exp(-1/release_samples))

    # Apply gain reduction
    threshold_linear = 10**(threshold / 20)
    gain = np.ones_like(voice_env)
    over = voice_env > threshold_linear
    gain[over] = 1 / (1 + (voice_env[over] / threshold_linear - 1) * ratio)
    return music * gain

def resample(audio, orig_sr, target_sr):
    """Resample audio (simplified)"""
    if orig_sr == target_sr:
        return audio
    ratio = target_sr / orig_sr
    new_len = int(len(audio) * ratio)
    return np.interp(np.linspace(0, len(audio)-1, new_len), np.arange(len(audio)), audio)