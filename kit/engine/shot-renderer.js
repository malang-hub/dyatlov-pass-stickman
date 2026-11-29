// shot-renderer.js - Render individual shots for GrowKaz Stickman Studio
import * as THREE from 'three';
import { createCanvas } from 'canvas';

export async function renderShot(engine, shot, sets, config) {
  const ctx = engine.renderer.ctx;
  const width = engine.width;
  const height = engine.height;

  // Clear
  ctx.fillStyle = config.style.bg || '#0a0a0f';
  ctx.fillRect(0, 0, width, height);

  // Get the set for this shot
  const set = sets[shot.set] || sets.default;
  if (set && set.render) {
    await set.render(ctx, engine, shot, config);
  }

  // Render shot-specific content
  if (shot.type === 'bigFace') {
    await renderBigFace(ctx, engine, shot, config);
  } else if (shot.type === 'blueprint') {
    await renderBlueprint(ctx, engine, shot, config);
  } else if (shot.type === 'lowPoly3D') {
    await renderLowPoly3D(ctx, engine, shot, config);
  } else if (shot.type === 'dataOverlay') {
    await renderDataOverlay(ctx, engine, shot, config);
  } else if (shot.type === 'titleCard') {
    await renderTitleCard(ctx, engine, shot, config);
  } else if (shot.type === 'freezeFrame') {
    await renderFreezeFrame(ctx, engine, shot, config);
  } else {
    await renderDefault(ctx, engine, shot, config);
  }

  // Render captions if enabled
  if (config.captions && shot.caption) {
    renderCaption(ctx, shot.caption, width, height, config);
  }
}

async function renderDefault(ctx, engine, shot, config) {
  // Default wide shot with characters
  const cx = width / 2;
  const gy = height * 0.68;

  // Draw ground line
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, gy);
  ctx.lineTo(width, gy);
  ctx.stroke();

  // Draw characters if specified
  if (shot.characters) {
    for (const char of shot.characters) {
      drawStickFigure(ctx, cx + (char.x || 0), gy + (char.y || 0), char);
    }
  }
}

async function renderBigFace(ctx, engine, shot, config) {
  const cx = width / 2;
  const cy = height / 2;
  const scale = shot.scale || 2;

  // Large face close-up
  const faceSize = 120 * scale;

  // Face circle
  ctx.fillStyle = shot.skinColor || '#f5deb3';
  ctx.beginPath();
  ctx.arc(cx, cy, faceSize, 0, Math.PI * 2);
  ctx.fill();

  // Rim light
  const rimGradient = ctx.createRadialGradient(
    cx + faceSize * 0.3, cy - faceSize * 0.3, 0,
    cx + faceSize * 0.3, cy - faceSize * 0.3, faceSize * 1.5
  );
  rimGradient.addColorStop(0, config.style.rim + '80');
  rimGradient.addColorStop(1, config.style.rim + '00');
  ctx.fillStyle = rimGradient;
  ctx.beginPath();
  ctx.arc(cx, cy, faceSize * 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  const eyeY = cy - faceSize * 0.15;
  const eyeSpacing = faceSize * 0.35;

  // Left eye
  drawEye(ctx, cx - eyeSpacing, eyeY, faceSize * 0.25, shot.eyeState || 'wide');
  // Right eye
  drawEye(ctx, cx + eyeSpacing, eyeY, faceSize * 0.25, shot.eyeState || 'wide');

  // Breath frost if cold
  if (shot.breathFrost) {
    drawBreathFrost(ctx, cx, cy + faceSize * 0.5, faceSize);
  }
}

function drawEye(ctx, x, y, size, state) {
  // Eye white
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pupil
  const pupilSize = state === 'dilated' ? size * 0.8 : size * 0.4;
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x, y, pupilSize, 0, Math.PI * 2);
  ctx.fill();

  // Highlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - size * 0.2, y - size * 0.2, size * 0.15, 0, Math.PI * 2);
  ctx.fill();
}

function drawBreathFrost(ctx, x, y, scale) {
  ctx.strokeStyle = 'rgba(200, 230, 255, 0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - scale * 0.3 + i * 10, y);
    ctx.bezierCurveTo(
      x - scale * 0.2 + i * 10, y - 20,
      x + scale * 0.2 + i * 10, y - 40,
      x + scale * 0.3 + i * 10, y - 60
    );
    ctx.stroke();
  }
}

async function renderBlueprint(ctx, engine, shot, config) {
  const cx = width / 2;
  const cy = height / 2;

  // Grid background
  ctx.strokeStyle = config.style.rim + '40';
  ctx.lineWidth = 1;
  const gridSize = 50;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Blueprint elements
  if (shot.elements) {
    ctx.fillStyle = config.style.rim;
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';

    for (const el of shot.elements) {
      if (el.type === 'text') {
        ctx.fillText(el.text, el.x, el.y);
      } else if (el.type === 'rect') {
        ctx.strokeRect(el.x, el.y, el.w, el.h);
      } else if (el.type === 'line') {
        ctx.beginPath();
        ctx.moveTo(el.x1, el.y1);
        ctx.lineTo(el.x2, el.y2);
        ctx.stroke();
      } else if (el.type === 'circle') {
        ctx.beginPath();
        ctx.arc(el.x, el.y, el.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
}

async function renderLowPoly3D(ctx, engine, shot, config) {
  // Render a low-poly 3D scene to canvas
  // This would use Three.js to render to an offscreen canvas
  // For now, draw a placeholder
  ctx.fillStyle = '#1a1f2a';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = config.style.rim;
  ctx.font = '24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('[LOW-POLY 3D: ' + (shot.description || 'Scene') + ']', width / 2, height / 2);
}

async function renderDataOverlay(ctx, engine, shot, config) {
  const cx = width / 2;
  const cy = height / 2;

  ctx.fillStyle = 'rgba(10, 15, 10, 0.9)';
  ctx.fillRect(cx - 300, cy - 100, 600, 200);

  ctx.strokeStyle = config.style.rim;
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 300, cy - 100, 600, 200);

  ctx.fillStyle = config.style.rim;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(shot.title || 'DATA', cx, cy - 50);

  ctx.font = '16px monospace';
  if (shot.lines) {
    shot.lines.forEach((line, i) => {
      ctx.fillText(line, cx, cy - 10 + i * 30);
    });
  }
}

async function renderTitleCard(ctx, engine, shot, config) {
  ctx.fillStyle = config.style.bg;
  ctx.fillRect(0, 0, width, height);

  // Glitch effect
  if (shot.glitch) {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = `rgba(255, 0, 100, ${0.1 * Math.random()})`;
      ctx.fillRect(0, Math.random() * height, width, Math.random() * 20);
    }
  }

  ctx.fillStyle = config.style.fg;
  ctx.font = 'bold 80px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(shot.title || 'TITLE', width / 2, height / 2);

  if (shot.subtitle) {
    ctx.font = '30px sans-serif';
    ctx.fillStyle = config.style.rim;
    ctx.fillText(shot.subtitle, width / 2, height / 2 + 60);
  }
}

async function renderFreezeFrame(ctx, engine, shot, config) {
  // Render as a held frame with subtle vignette
  await renderDefault(ctx, engine, shot, config);

  // Vignette
  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, Math.max(width, height) * 0.7
  );
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Freeze indicator
  ctx.fillStyle = config.style.accent || '#facc15';
  ctx.font = '14px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('⏸ FREEZE FRAME', width - 20, 30);
}

function drawStickFigure(ctx, x, y, char) {
  const scale = char.scale || 1;
  const color = char.color || '#ffffff';
  const rimColor = char.rimColor || '#4ade80';

  ctx.strokeStyle = color;
  ctx.lineWidth = 3 * scale;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(x, y - 50 * scale, 12 * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Rim on head
  ctx.strokeStyle = rimColor + '80';
  ctx.lineWidth = 1 * scale;
  ctx.beginPath();
  ctx.arc(x, y - 50 * scale, 13 * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Torso
  ctx.strokeStyle = color;
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y - 38 * scale);
  ctx.lineTo(x, y - 10 * scale);
  ctx.stroke();

  // Arms
  ctx.beginPath();
  ctx.moveTo(x, y - 30 * scale);
  ctx.lineTo(x - 25 * scale, y - 5 * scale);
  ctx.moveTo(x, y - 30 * scale);
  ctx.lineTo(x + 25 * scale, y - 5 * scale);
  ctx.stroke();

  // Legs
  ctx.beginPath();
  ctx.moveTo(x, y - 10 * scale);
  ctx.lineTo(x - 15 * scale, y + 25 * scale);
  ctx.moveTo(x, y - 10 * scale);
  ctx.lineTo(x + 15 * scale, y + 25 * scale);
  ctx.stroke();

  // Label
  if (char.label) {
    ctx.fillStyle = '#888';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(char.label, x, y + 40 * scale);
  }
}

function renderCaption(ctx, caption, width, height, config) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, height - 120, width, 120);

  ctx.fillStyle = '#ffffff';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption, width / 2, height - 70);
}