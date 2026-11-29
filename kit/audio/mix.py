#!/usr/bin/env python3
# mix.py - Audio mixing for GrowKaz Stickman Studio
import argparse
import json
import subprocess
import sys
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description='Mix voiceover, music, and SFX')
    parser.add_argument('--project', required=True, help='Project directory')
    parser.add_argument('--output', help='Output audio file')
    args = parser.parse_args()

    project_dir = Path(args.project)
    config_path = project_dir / 'config.json'

    with open(config_path) as f:
        config = json.load(f)

    voice_path = project_dir / 'input' / config['voiceover']
    output_path = args.output or (project_dir / 'build' / 'mix.wav')

    # For now, just copy voiceover
    # In full implementation, would mix music and SFX
    import shutil
    shutil.copy2(voice_path, output_path)

    print(f"Mixed audio saved to {output_path}")

if __name__ == '__main__':
    main()