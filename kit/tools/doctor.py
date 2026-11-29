#!/usr/bin/env python3
# doctor.py - Check system dependencies for GrowKaz Stickman Studio
import subprocess
import sys
import shutil

def check_cmd(cmd, name, install_hint):
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, shell=True)
        if result.returncode == 0:
            version = result.stdout.strip().split('\n')[0]
            print(f"  ✓ {name}: {version}")
            return True
    except Exception:
        pass
    print(f"  ✗ {name}: NOT FOUND ({install_hint})")
    return False

def main():
    print("GrowKaz Stickman Studio - Dependency Check")
    print("=" * 50)

    all_ok = True

    # Check ffmpeg
    all_ok &= check_cmd(['ffmpeg', '-version'], 'ffmpeg', 'winget install Gyan.FFmpeg / brew install ffmpeg / apt install ffmpeg')

    # Check ffprobe
    all_ok &= check_cmd(['ffprobe', '-version'], 'ffprobe', 'same as ffmpeg')

    # Check Node.js
    all_ok &= check_cmd(['node', '--version'], 'Node.js', 'winget install OpenJS.NodeJS.LTS / brew install node')

    # Check npm
    all_ok &= check_cmd(['npm', '--version'], 'npm', 'comes with Node.js')

    # Check Python
    all_ok &= check_cmd([sys.executable, '--version'], 'Python', 'python.org / brew install python / apt install python3')

    # Check pip packages
    for pkg in ['numpy', 'scipy', 'faster-whisper']:
        try:
            __import__(pkg)
            print(f"  ✓ {pkg}: installed")
        except ImportError:
            print(f"  ✗ {pkg}: NOT FOUND (pip install {pkg})")
            all_ok = False

    # Check if node_modules exists
    import os
    if os.path.exists('node_modules'):
        print("  ✓ node_modules: present")
    else:
        print("  ✗ node_modules: missing (run 'npm install')")
        all_ok = False

    # Check Chromium (Playwright)
    try:
        result = subprocess.run(['npx', 'playwright', '--version'], capture_output=True, text=True, shell=True)
        if result.returncode == 0:
            print(f"  ✓ Playwright: {result.stdout.strip()}")
        else:
            print("  ✗ Playwright: NOT INSTALLED (run 'npx playwright install chromium')")
            all_ok = False
    except Exception:
        print("  ✗ Playwright: NOT INSTALLED (run 'npx playwright install chromium')")
        all_ok = False

    print("=" * 50)
    if all_ok:
        print("All dependencies OK!")
        return 0
    else:
        print("Some dependencies missing. Run with --install to auto-fix.")
        return 1

if __name__ == '__main__':
    import sys
    if '--install' in sys.argv:
        print("Auto-install not implemented yet. Please install manually.")
    exit(main())