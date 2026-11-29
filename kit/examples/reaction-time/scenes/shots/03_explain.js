// 03_explain.js - Explanation/blueprint shot for Reaction Time
export function registerShot(register) {
  register('03', {
    async render(ctx, engine, shot, config) {
      const width = engine.width;
      const height = engine.height;
      const cx = width / 2;
      const cy = height / 2;

      // Dark grid background
      ctx.fillStyle = config.style.bg;
      ctx.fillRect(0, 0, width, height);

      // Grid
      ctx.strokeStyle = config.style.rim + '30';
      ctx.lineWidth = 1;
      const gridSize = 60;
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

      // Central diagram - eye to brain to hand
      const centers = [
        { x: cx - 300, y: cy, label: 'RETINA', color: config.style.rim },
        { x: cx - 100, y: cy, label: 'THALAMUS', color: config.style.key },
        { x: cx + 100, y: cy, label: 'VISUAL\nCORTEX', color: config.style.accent },
        { x: cx + 300, y: cy, label: 'MOTOR\nCORTEX', color: config.style.rim },
        { x: cx + 500, y: cy, label: 'FINGER', color: config.style.key }
      ];

      // Draw connections
      ctx.strokeStyle = config.style.rim + '80';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 5]);
      for (let i = 0; i < centers.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(centers[i].x + 60, centers[i].y);
        ctx.lineTo(centers[i + 1].x - 60, centers[i + 1].y);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Draw nodes
      for (const c of centers) {
        // Outer glow
        const glow = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 80);
        glow.addColorStop(0, c.color + '60');
        glow.addColorStop(1, c.color + '00');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 80, 0, Math.PI * 2);
        ctx.fill();

        // Node circle
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 50, 0, Math.PI * 2);
        ctx.fill();

        // Rim
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 52, 0, Math.PI * 2);
        ctx.stroke();

        // Label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        const lines = c.label.split('\n');
        lines.forEach((line, i) => {
          ctx.fillText(line, c.x, c.y + 80 + i * 20);
        });
      }

      // Timing annotations
      ctx.fillStyle = config.style.accent;
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      const timings = ['~1ms', '~2ms', '~40ms', '~20ms', '~50ms'];
      timings.forEach((t, i) => {
        if (i < centers.length) {
          ctx.fillText(t, centers[i].x, centers[i].y - 70);
        }
      });

      // Total
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('TOTAL: ~113ms  ( + 13ms visual processing = 126ms )', cx, height - 60);
    }
  });
}