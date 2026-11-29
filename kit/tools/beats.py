#!/usr/bin/env python3
# beats.py - Generate beat sheet and draft shots.json from transcript
import argparse
import json
import re
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description='Generate beat sheet and shots from transcript')
    parser.add_argument('--project', required=True, help='Project directory')
    args = parser.parse_args()

    project_dir = Path(args.project)
    transcript_path = project_dir / 'timeline' / 'transcript.txt'
    words_path = project_dir / 'timeline' / 'words.json'

    if not transcript_path.exists():
        print(f"Transcript not found: {transcript_path}")
        return

    with open(transcript_path) as f:
        transcript = f.read()

    words = []
    if words_path.exists():
        with open(words_path) as f:
            words = json.load(f)

    # Parse transcript segments
    segments = []
    for line in transcript.strip().split('\n'):
        match = re.match(r'\[(\d+\.?\d*)\s*->\s*(\d+\.?\d*)\]\s*(.+)', line)
        if match:
            segments.append({
                'start': float(match.group(1)),
                'end': float(match.group(2)),
                'text': match.group(3).strip()
            })

    # Generate beats (group segments into topical beats)
    beats = generate_beats(segments)

    # Generate draft shots
    shots = generate_shots(beats, words)

    # Save beats
    beats_path = project_dir / 'story' / 'beats.json'
    with open(beats_path, 'w') as f:
        json.dump(beats, f, indent=2)

    # Save shots
    shots_path = project_dir / 'story' / 'shots.json'
    with open(shots_path, 'w') as f:
        json.dump({'shots': shots}, f, indent=2)

    print(f"Generated {len(beats)} beats and {len(shots)} shots")
    print(f"Beats: {beats_path}")
    print(f"Shots: {shots_path}")

def generate_beats(segments):
    """Group segments into narrative beats"""
    beats = []
    current_beat = None

    for seg in segments:
        # Simple heuristic: new beat on long pauses or topic shifts
        if current_beat is None:
            current_beat = {'start': seg['start'], 'end': seg['end'], 'text': seg['text'], 'segments': [seg]}
        elif seg['start'] - current_beat['end'] > 2.0:  # 2+ second gap
            beats.append(current_beat)
            current_beat = {'start': seg['start'], 'end': seg['end'], 'text': seg['text'], 'segments': [seg]}
        else:
            current_beat['end'] = seg['end']
            current_beat['text'] += ' ' + seg['text']
            current_beat['segments'].append(seg)

    if current_beat:
        beats.append(current_beat)

    return beats

def generate_shots(beats, words):
    """Generate shot list from beats"""
    shots = []
    shot_id = 0

    for beat in beats:
        duration = beat['end'] - beat['start']
        num_shots = max(1, round(duration / 3.0))  # ~3 seconds per shot

        for i in range(num_shots):
            shot_start = beat['start'] + (duration * i / num_shots)
            shot_end = beat['start'] + (duration * (i + 1) / num_shots)

            shot = {
                'id': f'{shot_id:02d}',
                'startTime': shot_start,
                'endTime': shot_end,
                'startFrame': int(shot_start * 24),
                'endFrame': int(shot_end * 24),
                'duration': shot_end - shot_start,
                'type': determine_shot_type(beat['text'], i, num_shots),
                'set': determine_set(beat['text']),
                'description': beat['text'][:100],
                'caption': beat['text'] if i == 0 else '',
                'characters': []
            }
            shots.append(shot)
            shot_id += 1

    return shots

def determine_shot_type(text, index, total):
    text_lower = text.lower()
    if any(kw in text_lower for kw in ['close.up', 'closeup', 'face', 'eyes', 'giant face']):
        return 'bigFace'
    elif any(kw in text_lower for kw in ['blueprint', 'diagram', 'cross.section', 'cut.away']):
        return 'blueprint'
    elif any(kw in text_lower for kw in ['low.poly', '3d', '3-d', 'map', 'route']):
        return 'lowPoly3D'
    elif any(kw in text_lower for kw in ['data', 'overlay', 'forensic', 'status', 'radiation']):
        return 'dataOverlay'
    elif any(kw in text_lower for kw in ['title', 'dyatlov pass', 'card']):
        return 'titleCard'
    elif any(kw in text_lower for kw in ['freeze', 'hold', 'freeze.frame']):
        return 'freezeFrame'
    elif index == 0 and total > 1:
        return 'establishing'
    else:
        return 'wide'

def determine_set(text):
    text_lower = text.lower()
    if any(kw in text_lower for kw in ['mountain', 'kholat', 'ridge', 'slope']):
        return 'mountain'
    elif any(kw in text_lower for kw in ['tent', 'camp']):
        return 'tent'
    elif any(kw in text_lower for kw in ['cedar', 'tree', 'fire']):
        return 'cedar'
    elif any(kw in text_lower for kw in ['ravine', 'den', 'stream']):
        return 'ravine'
    elif any(kw in text_lower for kw in ['search', 'party', 'helicopter']):
        return 'search'
    elif any(kw in text_lower for kw in ['lab', 'coroner', 'geiger', 'report']):
        return 'lab'
    elif any(kw in text_lower for kw in ['theory', 'board', 'avalanche', 'military']):
        return 'theory'
    elif any(kw in text_lower for kw in ['memorial', 'cairn', 'stone', 'today']):
        return 'memorial'
    else:
        return 'default'

if __name__ == '__main__':
    main()