# common.py - Shared utilities for GrowKaz Stickman Studio tools
import json
from pathlib import Path

def load_config(project_dir):
    config_path = Path(project_dir) / 'config.json'
    with open(config_path) as f:
        return json.load(f)

def load_shots(project_dir):
    shots_path = Path(project_dir) / 'story' / 'shots.json'
    with open(shots_path) as f:
        data = json.load(f)
    return data.get('shots', data)

def save_shots(project_dir, shots):
    shots_path = Path(project_dir) / 'story' / 'shots.json'
    with open(shots_path, 'w') as f:
        json.dump({'shots': shots}, f, indent=2)

def get_project_paths(project_dir):
    base = Path(project_dir)
    return {
        'base': base,
        'input': base / 'input',
        'timeline': base / 'timeline',
        'story': base / 'story',
        'scenes': base / 'scenes',
        'sets': base / 'scenes' / 'sets',
        'shots': base / 'scenes' / 'shots',
        'build': base / 'build',
        'frames': base / 'build' / 'frames',
        'sheets': base / 'build' / 'sheets',
        'out': base / 'out'
    }