// fx2d.js - 2D effects for GrowKaz Stickman Studio
import * as THREE from 'three';

export class ParticleSystem {
  constructor(options = {}) {
    this.count = options.count || 100;
    this.color = options.color || '#ffffff';
    this.size = options.size || 2;
    this.speed = options.speed || 1;
    this.direction = options.direction || { x: 0, y: -1 };
    this.spread = options.spread || Math.PI / 4;
    this.lifetime = options.lifetime || 2;
    this.particles = [];
    this.init();
  }

  init() {
    for (let i = 0; i < this.count; i++) {
      this.particles.push(this.createParticle());
    }
  }

  createParticle() {
    const angle = this.direction.y < 0 ? Math.PI * 1.5 : Math.PI * 0.5;
    const spread = (Math.random() - 0.5) * this.spread;
    return {
      x: (Math.random() - 0.5) * 100,
      y: (Math.random() - 0.5) * 100,
      vx: Math.cos(angle + spread) * this.speed * (0.5 + Math.random()),
      vy: Math.sin(angle + spread) * this.speed * (0.5 + Math.random()),
      life: Math.random() * this.lifetime,
      maxLife: this.lifetime,
      size: this.size * (0.5 + Math.random() * 0.5)
    };
  }

  update(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.life -= dt;
      if (p.life <= 0) {
        Object.assign(p, this.createParticle());
        p.life = p.maxLife;
      }
    }
  }

  render(ctx, camera) {
    ctx.save();
    ctx.fillStyle = this.color;
    for (const p of this.particles) {
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha * 0.6;
      ctx.beginPath();
      ctx.arc(p.x - camera.x, p.y - camera.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export class SnowEffect extends ParticleSystem {
  constructor(options = {}) {
    super({
      ...options,
      color: '#ffffff',
      count: options.count || 300,
      speed: 0.5,
      direction: { x: 0.2, y: 1 },
      spread: Math.PI / 6,
      lifetime: 10,
      size: 1.5
    });
  }
}

export class WindLines {
  constructor(options = {}) {
    this.count = options.count || 20;
    this.length = options.length || 200;
    this.color = options.color || '#ffffff';
    this.lines = [];
    this.init();
  }

  init() {
    for (let i = 0; i < this.count; i++) {
      this.lines.push({
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        length: this.length * (0.5 + Math.random() * 0.5),
        speed: 2 + Math.random() * 3,
        opacity: 0.1 + Math.random() * 0.3
      });
    }
  }

  update(dt) {
    for (const line of this.lines) {
      line.x -= line.speed * dt * 60;
      if (line.x < -line.length) {
        line.x = 1920 + line.length;
        line.y = Math.random() * 1080;
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1;
    for (const line of this.lines) {
      ctx.globalAlpha = line.opacity;
      ctx.beginPath();
      ctx.moveTo(line.x, line.y);
      ctx.lineTo(line.x - line.length, line.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawRimLight(ctx, x, y, radius, color, intensity = 1) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color.replace(')', `, ${0.3 * intensity})`).replace('rgb', 'rgba'));
  gradient.addColorStop(1, color.replace(')', ', 0)').replace('rgb', 'rgba'));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGlow(ctx, x, y, radius, color) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = radius;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.restore();
}