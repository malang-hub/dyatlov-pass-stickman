#!/usr/bin/env python3
# parse_script.py - Parse timestamped script (SRT/VTT/JSON/TXT with [mm:ss])
import argparse
import json
import re
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description='Parse timestamped script')
    parser.add_argument('--project', required=True, help='Project directory')
    parser.add_argument('--script', required=True, help='Script file path')
    args = parser.parse_args()

    project_dir = Path(args.project)
    script_path = Path(args.script)
    if not script_path.is_absolute():
        script_path = project_dir / 'input' / script_path

    with open(script_path) as f:
        content = f.read()

    # Try different formats
    segments = []

    # Format 1: [mm:ss] or [mm:ss.xx] at start of line
    for line in content.split('\n'):
        match = re.match(r'\[(\d+):(\d+(?:\.\d+)?)\]\s*(.+)', line)
        if match:
            minutes = int(match.group(1))
            seconds = float(match.group(2))
            start = minutes * 60 + seconds
            segments.append({'start': start, 'text': match.group(3).strip()})

    # Format 2: [mm:ss -> mm:ss]
    if not segments:
        for line in content.split('\n'):
            match = re.match(r'\[(\d+):(\d+(?:\.\d+)?)\s*->\s*(\d+):(\d+(?:\.\d+)?)\]\s*(.+)', line)
            if match:
                start = int(match.group(1)) * 60 + float(match.group(2))
                end = int(match.group(3)) * 60 + float(match.group(4))
                segments.append({'start': start, 'end': end, 'text': match.group(5).strip()})

    # Format 3: SRT
    if not segments:
        blocks = content.strip().split('\n\n')
        for block in blocks:
            lines = block.split('\n')
            if len(lines) >= 3:
                time_match = re.match(r'(\d+):(\d+):(\d+),(\d+)\s*-->\s*(\d+):(\d+):(\d+),(\d+)', lines[1])
                if time_match:
                    start = int(time_match.group(1))*3600 + int(time_match.group(2))*60 + int(time_match.group(3)) + int(time_match.group(4))/1000
                    end = int(time_match.group(5))*3600 + int(time_match.group(6))*60 + int(time_match.group(7)) + int(time_match.group(8))/1000
                    text = ' '.join(lines[2:])
                    segments.append({'start': start, 'end': end, 'text': text})

    # Add end times if missing
    for i, seg in enumerate(segments):
        if 'end' not in seg:
            if i + 1 < len(segments):
                seg['end'] = segments[i + 1]['start']
            else:
                seg['end'] = seg['start'] + 5  # Default 5s

    # Save timeline
    timeline_dir = project_dir / 'timeline'
    timeline_dir.mkdir(exist_ok=True)

    transcript_path = timeline_dir / 'transcript.txt'
    with open(transcript_path, 'w') as f:
        for seg in segments:
            f.write(f"[{seg['start']:.2f} -> {seg['end']:.2f}] {seg['text']}\n")

    print(f"Parsed {len(segments)} segments")
    print(f"Transcript saved to {transcript_path}")

if __name__ == '__main__':
    main()