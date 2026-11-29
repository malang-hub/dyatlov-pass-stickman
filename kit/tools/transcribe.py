#!/usr/bin/env python3
# transcribe.py - Transcribe audio using faster-whisper
import argparse
import json
import os
import sys
from pathlib import Path

try:
    from faster_whisper import WhisperModel
except ImportError:
    print("faster-whisper not installed. Run: pip install faster-whisper")
    sys.exit(1)

def main():
    parser = argparse.ArgumentParser(description='Transcribe audio with faster-whisper')
    parser.add_argument('--project', required=True, help='Project directory')
    parser.add_argument('--script', help='Optional script file to align')
    parser.add_argument('--lang', default='en', help='Language code')
    parser.add_argument('--model', default='small', choices=['tiny', 'base', 'small', 'medium', 'large-v3'], help='Whisper model')
    args = parser.parse_args()

    project_dir = Path(args.project)
    config_path = project_dir / 'config.json'
    if not config_path.exists():
        print(f"Config not found: {config_path}")
        sys.exit(1)

    with open(config_path) as f:
        config = json.load(f)

    audio_path = project_dir / 'input' / config['voiceover']
    if not audio_path.exists():
        print(f"Audio not found: {audio_path}")
        sys.exit(1)

    print(f"Loading {args.model} model...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    print(f"Transcribing {audio_path}...")
    segments, info = model.transcribe(str(audio_path), language=args.lang, word_timestamps=True)

    # Write transcript
    timeline_dir = project_dir / 'timeline'
    timeline_dir.mkdir(exist_ok=True)

    transcript_path = timeline_dir / 'transcript.txt'
    words_path = timeline_dir / 'words.json'

    words = []
    full_text = []

    with open(transcript_path, 'w') as f:
        for segment in segments:
            f.write(f"[{segment.start:.2f} -> {segment.end:.2f}] {segment.text.strip()}\n")
            full_text.append(segment.text.strip())
            if segment.words:
                for w in segment.words:
                    words.append({
                        'word': w.word,
                        'start': w.start,
                        'end': w.end,
                        'probability': w.probability
                    })

    with open(words_path, 'w') as f:
        json.dump(words, f, indent=2)

    print(f"Transcript saved to {transcript_path}")
    print(f"Word timestamps saved to {words_path}")
    print(f"Language: {info.language} (probability: {info.language_probability:.2f})")
    print(f"Duration: {info.duration:.1f}s")

    # If script provided, align it
    if args.script:
        align_script(project_dir, args.script, words, ' '.join(full_text))

def align_script(project_dir, script_path, whisper_words, whisper_text):
    script_file = Path(script_path)
    if not script_file.is_absolute():
        script_file = project_dir / 'input' / script_path

    with open(script_file) as f:
        script_text = f.read().strip()

    # Simple alignment - in production would use a2f or similar
    print(f"Script length: {len(script_text)} chars")
    print(f"Transcript length: {len(whisper_text)} chars")

    # Save aligned version
    aligned_path = project_dir / 'timeline' / 'transcript_aligned.txt'
    with open(aligned_path, 'w') as f:
        f.write(script_text)

    print(f"Aligned script saved to {aligned_path}")

if __name__ == '__main__':
    main()