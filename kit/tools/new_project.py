#!/usr/bin/env python3
# new_project.py - Create a new GrowKaz Stickman Studio project
import argparse
import os
import shutil
import json
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description='Create new GrowKaz Stickman Studio project')
    parser.add_argument('--name', required=True, help='Project slug/name')
    parser.add_argument('--voice', required=True, help='Path to voiceover audio file')
    parser.add_argument('--script', help='Path to script file (optional)')
    parser.add_argument('--aspect', default='16:9', choices=['16:9', '9:16'], help='Aspect ratio')
    parser.add_argument('--resolution', default='1080p', choices=['720p', '1080p', '1440p', '2160p'], help='Resolution')
    parser.add_argument('--title', required=True, help='Video title')
    parser.add_argument('--captions', action='store_true', help='Enable captions')
    args = parser.parse_args()

    # Determine workspace
    workspace = Path.cwd()
    project_dir = workspace / 'projects' / args.name
    project_dir.mkdir(parents=True, exist_ok=True)

    # Create directory structure
    dirs = [
        'input', 'timeline', 'story', 'scenes/sets', 'scenes/shots',
        'build/frames', 'build/sheets', 'out'
    ]
    for d in dirs:
        (project_dir / d).mkdir(parents=True, exist_ok=True)

    # Copy voiceover to input
    voice_src = Path(args.voice)
    voice_dst = project_dir / 'input' / voice_src.name
    shutil.copy2(voice_src, voice_dst)

    # Copy script if provided
    script_dst = None
    if args.script:
        script_src = Path(args.script)
        script_dst = project_dir / 'input' / script_src.name
        shutil.copy2(script_src, script_dst)

    # Determine resolution
    res_map = {
        '720p': {'16:9': (1280, 720), '9:16': (720, 1280)},
        '1080p': {'16:9': (1920, 1080), '9:16': (1080, 1920)},
        '1440p': {'16:9': (2560, 1440), '9:16': (1440, 2560)},
        '2160p': {'16:9': (3840, 2160), '9:16': (2160, 3840)}
    }
    width, height = res_map[args.resolution][args.aspect]

    # Create config.json
    config = {
        'name': args.name,
        'title': args.title,
        'aspect': args.aspect,
        'resolution': args.resolution,
        'width': width,
        'height': height,
        'fps': 24,
        'style': 'emerald',
        'captions': args.captions,
        'voiceover': voice_src.name,
        'script': script_dst.name if script_dst else None,
        'projectPath': str(project_dir)
    }

    config_path = project_dir / 'config.json'
    with open(config_path, 'w') as f:
        json.dump(config, f, indent=2)

    # Create empty shots.json
    shots_path = project_dir / 'story' / 'shots.json'
    with open(shots_path, 'w') as f:
        json.dump({'shots': []}, f, indent=2)

    # Create empty cast.js
    cast_path = project_dir / 'scenes' / 'cast.js'
    with open(cast_path, 'w') as f:
        f.write('// Cast definitions - add your characters here\nexport const CAST = {};\n')

    # Create default set
    set_path = project_dir / 'scenes' / 'sets' / 'default.js'
    with open(set_path, 'w') as f:
        f.write('// Default set\nexport default {\n  async render(ctx, engine, shot, config) {\n    // Default empty set\n  }\n};\n')

    print(f'Created project: {project_dir}')
    print(f'Config: {config_path}')
    print(f'Voiceover: {voice_dst}')
    if script_dst:
        print(f'Script: {script_dst}')
    print(f'Next: Run transcribe.py or parse_script.py to create timeline')

if __name__ == '__main__':
    main()