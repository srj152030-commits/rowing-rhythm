import { CONFIG } from '../config.js';

export class Boat {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speed = 0;
    this.distance = 0; // meters
    this.oarAngle = 0;
    this.strokeAnimTime = 0;
    this.isStroking = false;
    this.wakeParticles = [];
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.speed = 0;
    this.distance = 0;
    this.oarAngle = 0;
    this.strokeAnimTime = 0;
    this.isStroking = false;
    this.wakeParticles = [];
  }

  applyStroke(rating) {
    if (rating === 'PERFECT') {
      this.speed = Math.min(this.speed + CONFIG.BOAT.PERFECT_IMPULSE, CONFIG.BOAT.MAX_SPEED);
      this.triggerOarAnimation();
      this.spawnWake(8);
    } else if (rating === 'GOOD') {
      this.speed = Math.min(this.speed + CONFIG.BOAT.GOOD_IMPULSE, CONFIG.BOAT.MAX_SPEED);
      this.triggerOarAnimation();
      this.spawnWake(5);
    } else {
      this.speed *= CONFIG.BOAT.MISS_PENALTY;
    }
  }

  triggerOarAnimation() {
    this.isStroking = true;
    this.strokeAnimTime = 0;
  }

  spawnWake(count) {
    for (let i = 0; i < count; i++) {
      this.wakeParticles.push({
        x: this.x - 52 + (Math.random() - 0.5) * 14,
        y: this.y + (Math.random() - 0.5) * 20,
        vx: -40 - Math.random() * 50,
        vy: (Math.random() - 0.5) * 25,
        radius: 3 + Math.random() * 5,
        alpha: 0.7,
      });
    }
  }

  update(dt) {
    // Apply water drag
    this.speed *= Math.pow(CONFIG.BOAT.BASE_DRAG, dt * 60);
    if (this.speed < 1) this.speed = 0;

    // Convert pixel-speed to meters (12 px/s ≈ 1 m/s)
    this.distance += (this.speed / 12) * dt;

    // Oar stroke animation
    if (this.isStroking) {
      this.strokeAnimTime += dt * 4.5;
      if (this.strokeAnimTime >= 1) {
        this.isStroking = false;
        this.oarAngle = 0;
      } else {
        this.oarAngle = Math.sin(this.strokeAnimTime * Math.PI) * 0.85;
      }
    }

    // Update wake particles
    for (let i = this.wakeParticles.length - 1; i >= 0; i--) {
      const p = this.wakeParticles[i];
      p.x += (p.vx - this.speed * 0.5) * dt;
      p.y += p.vy * dt;
      p.radius += dt * 10;
      p.alpha -= dt * 0.9;
      if (p.alpha <= 0) {
        this.wakeParticles.splice(i, 1);
      }
    }
  }

  render(ctx) {
    // Render wake
    for (const p of this.wakeParticles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(this.x, this.y);

    // Oars (top & bottom)
    const oarLength = 54;
    const sweep = this.oarAngle;

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    // Top oar
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-Math.sin(sweep) * oarLength, -10 - Math.cos(sweep) * oarLength);
    ctx.stroke();

    // Bottom oar
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(-Math.sin(sweep) * oarLength, 10 + Math.cos(sweep) * oarLength);
    ctx.stroke();

    // Hull
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(72, 0);
    ctx.quadraticCurveTo(36, -15, -60, -10);
    ctx.lineTo(-68, 0);
    ctx.lineTo(-60, 10);
    ctx.quadraticCurveTo(36, 15, 72, 0);
    ctx.closePath();
    ctx.fill();

    // Racing stripe
    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.fillRect(-35, -3, 75, 6);

    // Rower seat / helmet
    ctx.fillStyle = CONFIG.COLORS.ACCENT_GOLD;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
