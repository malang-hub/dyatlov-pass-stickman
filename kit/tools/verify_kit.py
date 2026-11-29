#!/usr/bin/env python3
# verify_kit.py - Verify all kit files are present
import os
from pathlib import Path

REQUIRED_FILES = [
    'package.json',
    'render.mjs',
    'engine/config.js',
    'engine/args.js',
    'engine/core.js',
    'engine/canvas-renderer.js',
    'engine/styles.js',
    'engine/rig2d.js',
    'engine/fx2d.js',
    'engine/three-kit.js',
    'engine/render.js',
    'engine/shot-loader.js',
    'engine/set-loader.js',
    'engine/shot-renderer.js',
    'engine/video-writer.js',
    'tools/new_project.py',
    'tools/transcribe.py',
    'tools/beats.py',
    'tools/parse_script.py',
    'tools/verify_kit.py',
    'tools/doctor.py',
    'audio/mix.py',
    'audio/dsp.py',
    'audio/sfx.py',
    'audio/music.py',
    'examples/reaction-time/config.json',
    'examples/reaction-time/story/bible.md',
    'examples/reaction-time/story/shots.json',
    'examples/reaction-time/scenes/cast.js',
    'examples/reaction-time/scenes/sets/cafe.js',
    'examples/reaction-time/scenes/sets/lab.js',
    'examples/reaction-time/scenes/shots/01_cafe.js',
    'examples/reaction-time/scenes/shots/02_orbit3d.js',
    'examples/reaction-time/scenes/shots/03_explain.js',
]

def main():
    kit_dir = Path(__file__).parent.parent
    missing = []
    present = 0

    for f in REQUIRED_FILES:
        path = kit_dir / f
        if path.exists():
            present += 1
        else:
            missing.append(f)

    print(f"Kit verification: {present}/{len(REQUIRED_FILES)} files present")

    if missing:
        print("Missing files:")
        for f in missing:
            print(f"  - {f}")
        return 1
    else:
        print("All files present!")
        return 0

if __name__ == '__main__':
    exit(main())