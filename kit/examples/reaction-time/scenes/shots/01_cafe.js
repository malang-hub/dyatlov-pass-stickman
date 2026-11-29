// 01_cafe.js - Café shot for Reaction Time
export function registerShot(register) {
  register('01', {
    async render(ctx, engine, shot, config) {
      const width = engine.width;
      const height = engine.height;
      const cx = width / 2;
      const gy = height * 0.68;

      // Warm café lighting
      const lightGrad = ctx.createRadialGradient(cx, gy - 100, 0, cx, gy - 100, 400);
      lightGrad.addColorStop(0, '#2a1a0a');
      lightGrad.addColorStop(1, '#0d0805');
      ctx.fillStyle = lightGrad;
      ctx.fillRect(0, 0, width, gy);

      // Characters
      if (shot.characters) {
        for (const char of shot.characters) {
          drawCharacter(ctx, cx + (char.x || 0), gy + (char.y || 0), char, config);
        }
      }
    }
  });
}

function drawCharacter(ctx, x, y, char, config) {
  const scale = char.scale || 1;
  const color = char.color || config.style.rim;
  const rimColor = char.rimColor || config.style.key;

  ctx.strokeStyle = color;
  ctx.lineWidth = 3 * scale;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(x, y - 50 * scale, 12 * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Rim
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

  if (char.label) {
    ctx.fillStyle = '#888';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(char.label, x, y + 40 * scale);
  }
}