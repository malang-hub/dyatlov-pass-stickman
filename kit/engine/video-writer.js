// video-writer.js - Video encoding for GrowKaz Stickman Studio
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

export async function writeFrames(framesDir, framePattern = 'frame_%06d.png') {
  // Frames are written by the render pipeline
  return true;
}

export function createVideo(framesDir, outputPath, fps = 24) {
  return new Promise((resolve, reject) => {
    const ffmpegArgs = [
      '-y',
      '-framerate', String(fps),
      '-i', path.join(framesDir, 'frame_%06d.png'),
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      outputPath
    ];

    const ffmpeg = spawn('ffmpeg', ffmpegArgs);

    let stderr = '';
    ffmpeg.stderr.on('data', data => {
      stderr += data.toString();
    });

    ffmpeg.on('close', code => {
      if (code === 0) {
        resolve(outputPath);
      } else {
        reject(new Error(`ffmpeg exited with code ${code}: ${stderr}`));
      }
    });

    ffmpeg.on('error', reject);
  });
}

export function mixAudio(projectPath, outputPath) {
  return new Promise((resolve, reject) => {
    const mixScript = path.join(projectPath, '..', 'audio', 'mix.py');
    const python = spawn('python', [mixScript, '--project', projectPath, '--output', outputPath]);

    let stdout = '', stderr = '';
    python.stdout.on('data', d => stdout += d.toString());
    python.stderr.on('data', d => stderr += d.toString());

    python.on('close', code => {
      if (code === 0) resolve(outputPath);
      else reject(new Error(`Audio mix failed: ${stderr}`));
    });
  });
}