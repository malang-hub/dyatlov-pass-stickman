// cafe.js - Café set for Reaction Time example
export default {
  async render(ctx, engine, shot, config) {
    const width = engine.width;
    const height = engine.height;
    const gy = height * 0.68;
    const cx = width / 2;

    // Floor
    ctx.fillStyle = '#1a1510';
    ctx.fillRect(0, gy, width, height - gy);

    // Back wall
    ctx.fillStyle = '#0d0a08';
    ctx.fillRect(0, 0, width, gy);

    // Window
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(cx - 200, 50, 400, 200);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 200, 50, 400, 200);
    // Window panes
    ctx.beginPath();
    ctx.moveTo(cx, 50);
    ctx.lineTo(cx, 250);
    ctx.moveTo(cx - 200, 150);
    ctx.lineTo(cx + 200, 150);
    ctx.stroke();

    // Table
    ctx.fillStyle = '#2d2018';
    ctx.fillRect(cx - 150, gy - 40, 300, 60);
    ctx.strokeStyle = '#3d2a1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 150, gy - 40, 300, 60);

    // Coffee cups
    for (let i = -1; i <= 1; i++) {
      const x = cx + i * 80;
      ctx.fillStyle = '#1a1008';
      ctx.beginPath();
      ctx.ellipse(x, gy - 50, 15, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Steam
      ctx.strokeStyle = '#ffffff40';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 5, gy - 50);
      ctx.lineTo(x - 5, gy - 80);
      ctx.stroke();
    }
  }
};