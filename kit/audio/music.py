# music.py - Procedural music generation for GrowKaz Stickman Studio
import numpy as np
from .sfx import SR, tone, envelope_adsr, low_drone

# Musical note frequencies (A4 = 440Hz)
NOTES = {
    'C2': 65.41, 'C#2': 69.30, 'D2': 73.42, 'D#2': 77.78, 'E2': 82.41, 'F2': 87.31,
    'F#2': 92.50, 'G2': 98.00, 'G#2': 103.83, 'A2': 110.00, 'A#2': 116.54, 'B2': 123.47,
    'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61,
    'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
    'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23,
    'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
    'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46,
}

# Scales
SCALES = {
    'minor': [0, 2, 3, 5, 7, 8, 10],
    'major': [0, 2, 4, 5, 7, 9, 11],
    'phrygian': [0, 1, 3, 5, 7, 8, 10],
    'dorian': [0, 2, 3, 5, 7, 9, 10],
    'pentatonic_minor': [0, 3, 5, 7, 10],
}

def note_name(root, scale_degree, octave=0, scale='minor'):
    """Get note frequency from scale degree"""
    scale_intervals = SCALES[scale]
    note_idx = scale_intervals[scale_degree % len(scale_intervals)]
    octave_shift = scale_degree // len(scale_intervals) + octave
    # Find base note
    base_notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    root_idx = base_notes.index(root.replace('b', '').replace('#', ''))
    target_idx = (root_idx + note_idx) % 12
    target_octave = 4 + octave_shift + (root_idx + note_idx) // 12
    target_name = base_notes[target_idx] + str(target_octave)
    return NOTES.get(target_name, 440)

def generate_music(mood, duration, style='emerald'):
    """Generate background music for a mood"""
    moods = {
        'tension': {'root': 'E', 'scale': 'phrygian', 'tempo': 60, 'density': 0.3},
        'mystery': {'root': 'D', 'scale': 'minor', 'tempo': 70, 'density': 0.4},
        'cold': {'root': 'F#', 'scale': 'minor', 'tempo': 50, 'density': 0.2},
        'warm': {'root': 'A', 'scale': 'major', 'tempo': 80, 'density': 0.5},
        'drone': {'root': 'C', 'scale': 'minor', 'tempo': 40, 'density': 0.1},
        'resolve': {'root': 'G', 'scale': 'major', 'tempo': 65, 'density': 0.4},
    }

    params = moods.get(mood, moods['mystery'])
    return generate_ambient_track(params, duration)

def generate_ambient_track(params, duration):
    """Generate an ambient music track"""
    total_samples = int(SR * duration)
    track = np.zeros(total_samples)

    beat_duration = 60 / params['tempo']
    beats = int(duration / beat_duration)

    root = params['root']
    scale = params['scale']

    # Drone layer
    drone_freq = note_name(root, 0, -2, scale)
    drone = low_drone(drone_freq, duration) * 0.15
    track += drone[:len(track)]

    # Pad chords
    chord_degrees = [0, 2, 4]  # Root, third, fifth
    for beat in range(beats):
        if np.random.random() < params['density']:
            start = int(beat * beat_duration * SR)
            chord_dur = beat_duration * (2 + np.random.random() * 2)
            chord_samples = int(chord_dur * SR)
            end = min(start + chord_samples, total_samples)

            for degree in chord_degrees:
                freq = note_name(root, degree, -1, scale)
                note_sig = tone(freq, chord_dur, 'sine',
                               lambda l: envelope_adsr(l, attack=0.5, decay=1.0, sustain=0.5, release=2.0))
                track[start:end] += note_sig[:end-start] * 0.05

    # Melodic fragments
    for beat in range(beats):
        if np.random.random() < params['density'] * 0.5:
            start = int(beat * beat_duration * SR)
            note_dur = beat_duration * 0.5
            note_samples = int(note_dur * SR)
            end = min(start + note_samples, total_samples)

            degree = np.random.choice([0, 2, 4, 5, 7, 9, 11])
            freq = note_name(root, degree, 0, scale)
            note_sig = tone(freq, note_dur, 'sine',
                           lambda l: envelope_adsr(l, attack=0.1, decay=0.2, sustain=0.6, release=0.5))
            track[start:end] += note_sig[:end-start] * 0.1

    # Normalize
    max_val = np.max(np.abs(track))
    if max_val > 0:
        track = track / max_val * 0.3

    return track

def generate_sting(mood, duration=3.0):
    """Generate a musical sting/hit"""
    moods = {
        'tension': {'root': 'E', 'scale': 'phrygian'},
        'reveal': {'root': 'C', 'scale': 'major'},
        'shock': {'root': 'F#', 'scale': 'minor'},
        'resolve': {'root': 'G', 'scale': 'major'},
    }
    params = moods.get(mood, moods['tension'])

    total_samples = int(SR * duration)
    track = np.zeros(total_samples)

    root = params['root']
    scale = params['scale']

    # Deep hit
    hit_freq = note_name(root, 0, -2, scale)
    hit = tone(hit_freq, duration, 'sine',
              lambda l: envelope_adsr(l, attack=0.01, decay=0.1, sustain=0.2, release=1.5))
    track += hit * 0.3

    # Harmonic series
    for i, mult in enumerate([2, 3, 4, 5]):
        freq = hit_freq * mult
        harm = tone(freq, duration, 'sine',
                   lambda l: envelope_adsr(l, attack=0.05, decay=0.2, sustain=0.1, release=1.0))
        track += harm * (0.1 / (i + 1))

    # Normalize
    max_val = np.max(np.abs(track))
    if max_val > 0:
        track = track / max_val * 0.5

    return track