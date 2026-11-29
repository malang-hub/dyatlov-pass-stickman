// render.js - Main rendering pipeline for GrowKaz Stickman Studio
import fs from 'fs';
import path from 'path';
import { Engine } from './core.js';
import { loadShots } from './shot-loader.js';
import { loadSets } from './set-loader.js';
import { renderShot } from './shot-renderer.js';
import { writeFrames, createVideo } from './video-writer.js';

export async function renderProject(config, args) {
  console.log(`Rendering project: ${config.title}`);
  console.log(`Resolution: ${config.width}x${config.height} @ ${config.fps}fps`);
  console.log(`Style: ${config.style}`);

  // Load shots and sets
  const shots = await loadShots(config.projectPath);
  const sets = await loadSets(config.projectPath);

  // Create output directories
  const buildDir = path.join(config.projectPath, 'build');
  const framesDir = path.join(buildDir, 'frames');
  const sheetsDir = path.join(buildDir, 'sheets');
  fs.mkdirSync(framesDir, { recursive: true });
  fs.mkdirSync(sheetsDir, { recursive: true });

  // Create engine
  const engine = new Engine(config);

  // Determine frame range
  const startFrame = Math.floor((args.from || 0) * config.fps);
  const endFrame = args.to > 0 ? Math.floor(args.to * config.fps) : shots.reduce((max, s) => Math.max(max, s.endFrame), 0);

  if (args.sheet) {
    await renderContactSheets(engine, shots, sets, config, args, sheetsDir);
  } else if (args.stills) {
    await renderStills(engine, shots, sets, config, args, framesDir);
  } else if (args.preview || args.from >= 0) {
    await renderPreview(engine, shots, sets, config, args, framesDir, buildDir);
  } else {
    await renderFull(engine, shots, sets, config, args, framesDir, buildDir);
  }

  engine.dispose();
}

async function renderContactSheets(engine, shots, sets, config, args, sheetsDir) {
  console.log('Rendering contact sheets...');
  const scale = args.scale || 0.5;
  const sheetWidth = Math.floor(config.width * scale);
  const sheetHeight = Math.floor(config.height * scale);

  // Group shots into sheets of ~14 shots
  const shotsPerSheet = 14;
  for (let i = 0; i < shots.length; i += shotsPerSheet) {
    const sheetShots = shots.slice(i, i + shotsPerSheet);
    const canvas = createCanvas(sheetWidth * 4, sheetHeight * 4); // 4x4 grid
    const ctx = canvas.getContext('2d');

    for (let j = 0; j < sheetShots.length; j++) {
      const shot = sheetShots[j];
      engine.setTime(shot.startTime + (shot.endTime - shot.startTime) / 2);
      await renderShot(engine, shot, sets, config);

      const frame = engine.getCanvas();
      const x = (j % 4) * sheetWidth;
      const y = Math.floor(j / 4) * sheetHeight;
      ctx.drawImage(frame, 0, 0, config.width, config.height, x, y, sheetWidth, sheetHeight);
    }

    const sheetNum = String(Math.floor(i / shotsPerSheet) + 1).padStart(2, '0');
    const outPath = path.join(sheetsDir, `sheet_${sheetNum}.png`);
    fs.writeFileSync(outPath, canvas.toBuffer('image/png'));
    console.log(`  Saved ${outPath}`);
  }
}

async function renderStills(engine, shots, sets, config, args, framesDir) {
  console.log('Rendering stills...');
  const times = args.stills.split(',').map(t => parseFloat(t));
  for (const t of times) {
    const shot = shots.find(s => t >= s.startTime && t < s.endTime);
    if (shot) {
      engine.setTime(t);
      await renderShot(engine, shot, sets, config);
      const frame = engine.getCanvas();
      const outPath = path.join(framesDir, `still_${t.toFixed(2)}.png`);
      fs.writeFileSync(outPath, frame.toBuffer('image/png'));
      console.log(`  Saved ${outPath}`);
    }
  }
}

async function renderPreview(engine, shots, sets, config, args, framesDir, buildDir) {
  console.log('Rendering preview...');
  const startFrame = Math.floor((args.from || 0) * config.fps);
  const endFrame = args.to > 0 ? Math.floor(args.to * config.fps) : startFrame + 30 * config.fps;

  for (let f = startFrame; f < endFrame; f++) {
    const t = f / config.fps;
    const shot = shots.find(s => t >= s.startTime && t < s.endTime);
    if (shot) {
      engine.setTime(t);
      await renderShot(engine, shot, sets, config);
      const frame = engine.getCanvas();
      const outPath = path.join(framesDir, `frame_${String(f).padStart(6, '0')}.png`);
      fs.writeFileSync(outPath, frame.toBuffer('image/png'));
    }
    if (f % 30 === 0) console.log(`  Frame ${f}/${endFrame}`);
  }

  // Create preview video
  await createVideo(framesDir, path.join(buildDir, 'preview.mp4'), config.fps);
  console.log(`Preview saved to ${path.join(buildDir, 'preview.mp4')}`);
}

async function renderFull(engine, shots, sets, config, args, framesDir, buildDir) {
  console.log('Rendering full video...');
  const totalFrames = shots.reduce((max, s) => Math.max(max, s.endFrame), 0);

  for (let f = 0; f < totalFrames; f++) {
    const t = f / config.fps;
    const shot = shots.find(s => t >= s.startTime && t < s.endTime);
    if (shot) {
      engine.setTime(t);
      await renderShot(engine, shot, sets, config);
      const frame = engine.getCanvas();
      const outPath = path.join(framesDir, `frame_${String(f).padStart(6, '0')}.png`);
      fs.writeFileSync(outPath, frame.toBuffer('image/png'));
    }
    if (f % 60 === 0) console.log(`  Frame ${f}/${totalFrames} (${((f/totalFrames)*100).toFixed(1)}%)`);
  }

  await createVideo(framesDir, path.join(buildDir, `${config.title}.mp4`), config.fps);
  console.log(`Full video saved to ${path.join(buildDir, `${config.title}.mp4`)}`);
}

function createCanvas(width, height) {
  const { createCanvas } = await import('canvas');
  return createCanvas(width, height);
}