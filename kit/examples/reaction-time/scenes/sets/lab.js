// lab.js - Neuro lab set for Reaction Time example
export default {
  async render(ctx, engine, shot, config) {
    const width = engine.width;
    const height = engine.height;
    const gy = height * 0.68;
    const cx = width / 2;

    // Floor
    ctx.fillStyle = '#0a100a';
    ctx.fillRect(0, gy, width, height - gy);

    // Back wall - clinical green tint
    const wallGrad = ctx.createLinearGradient(0, 0, 0, gy);
    wallGrad.addColorStop(0, '#081208');
    wallGrad.addColorStop(1, '#0a1a0a');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, gy);

    // Grid lines on wall (subtle)
    ctx.strokeStyle = '#00ff8810';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, gy);
      ctx.stroke();
    }
    for (let y = 0; y < gy; y += 80) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Monitor bank
    ctx.fillStyle = '#050805';
    ctx.fillRect(cx - 300, 50, 600, 180);
    ctx.strokeStyle = '#00ff8840';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 300, 50, 600, 180);

    // Monitor screens
    for (let i = 0; i < 3; i++) {
      const x = cx - 250 + i * 250;
      ctx.fillStyle = '#001a00';
      ctx.fillRect(x, 70, 200, 140);
      // Waveform on screen
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let px = 0; px < 200; px += 4) {
        const py = 70 + 70 + Math.sin(px * 0.1 + Date.now() * 0.001) * 30;
        if (px === 0) ctx.moveTo(x + px, py);
        else ctx.lineTo(x + px, py);
      }
      ctx.stroke();
    }

    // EEG machine
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(cx - 400, gy - 100, 200, 80);
    ctx.strokeStyle = '#333';
    ctx.strokeRect(cx - 400, gy - 100, 200, 80);

    // Lab bench
    ctx.fillStyle = '#151515';
    ctx.fillRect(0, gy - 20, width, 20);
  }
};