import { CONFIG } from '../config.js';

export class Boat {
  constructor(x, y) {
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.speed = 0;
    this.distance = 0; // meters

    // Motion & rotation
    this.tiltAngle = 0;
    this.targetTilt = 0;
    this.bobPhase = 0;
    this.surgeOffset = 0;

    // Rowing cycle: 0 = idle/ready, 0..1 = catch -> drive -> finish -> recovery
    this.strokeProgress = 0;
    this.isStroking = false;
    this.oarAngle = -0.35; // resting forward angle
    this.bodyLean = 0.25;  // radians, positive = leaning forward

    this.wakeParticles = [];
    this.splashParticles = [];
    this.wasSubmerged = false;
  }

  reset(x, y) {
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.speed = 0;
    this.distance = 0;
    this.tiltAngle = 0;
    this.targetTilt = 0;
    this.bobPhase = 0;
    this.surgeOffset = 0;
    this.strokeProgress = 0;
    this.isStroking = false;
    this.oarAngle = -0.35;
    this.bodyLean = 0.25;
    this.wakeParticles = [];
    this.splashParticles = [];
    this.wasSubmerged = false;
  }

  steer(direction, dt) {
    const steerSpeed = 210;
    this.baseY += direction * steerSpeed * dt;
    this.baseY = Math.max(245, Math.min(675, this.baseY));
  }

  applyStroke(rating) {
    if (rating === 'PERFECT') {
      this.speed = Math.min(this.speed + CONFIG.BOAT.PERFECT_IMPULSE, CONFIG.BOAT.MAX_SPEED);
      this.targetTilt = -0.045;
      this.surgeOffset = 10;
      this.triggerOarAnimation();
      this.spawnWake(10);
    } else if (rating === 'GOOD') {
      this.speed = Math.min(this.speed + CONFIG.BOAT.GOOD_IMPULSE, CONFIG.BOAT.MAX_SPEED);
      this.targetTilt = -0.028;
      this.surgeOffset = 6;
      this.triggerOarAnimation();
      this.spawnWake(6);
    } else {
      this.speed *= CONFIG.BOAT.MISS_PENALTY;
      this.targetTilt = 0.03; // slight nose-dip on miss
    }
  }

  triggerOarAnimation() {
    this.isStroking = true;
    this.strokeProgress = 0;
  }

  spawnWake(count) {
    for (let i = 0; i < count; i++) {
      // Spawn wake near oar blades and stern
      const isOarWake = i % 2 === 0;
      const spawnX = isOarWake ? this.x - 10 + (Math.random() - 0.5) * 30 : this.x - 95;
      const spawnY = isOarWake
        ? this.y + (Math.random() > 0.5 ? 28 : -28)
        : this.y + (Math.random() - 0.5) * 10;

      this.wakeParticles.push({
        x: spawnX,
        y: spawnY,
        vx: -45 - Math.random() * 55,
        vy: (Math.random() - 0.5) * 24,
        radius: 3 + Math.random() * 5,
        alpha: 0.75,
      });
    }
  }

  spawnSplash(count, intensity = 1) {
    const rowerOffsets = [-28, 22];
    const oarLen = 58;
    const riggerOut = 19;

    for (let i = 0; i < count; i++) {
      const rx = rowerOffsets[i % rowerOffsets.length];
      const dir = i % 2 === 0 ? -1 : 1;
      const tipX = this.x + rx - Math.sin(this.oarAngle) * oarLen;
      const tipY = this.y + dir * (riggerOut + Math.cos(this.oarAngle) * oarLen);

      this.splashParticles.push({
        x: tipX,
        y: tipY,
        vx: (-30 - Math.random() * 65) * intensity,
        vy: dir * (15 + Math.random() * 40) * intensity - 25,
        gravity: 140,
        radius: 1.8 + Math.random() * 2.4,
        alpha: 0.9,
      });
    }
  }

  update(dt) {
    // Water drag
    this.speed *= Math.pow(CONFIG.BOAT.BASE_DRAG, dt * 60);
    if (this.speed < 1) this.speed = 0;

    // Distance in meters (12 px/s = 1 m/s)
    this.distance += (this.speed / 12) * dt;

    // Smooth bobbing & surge
    this.bobPhase += dt * (2.4 + this.speed * 0.01);
    const bobY = Math.sin(this.bobPhase) * 2.5;
    this.surgeOffset *= Math.pow(0.88, dt * 60);
    this.x = this.baseX + this.surgeOffset;
    this.y = this.baseY + bobY;

    // Smooth boat rotation (pitch/roll)
    this.targetTilt *= Math.pow(0.9, dt * 60);
    const idleTilt = Math.sin(this.bobPhase * 0.7) * 0.012;
    this.tiltAngle += ((this.targetTilt + idleTilt) - this.tiltAngle) * Math.min(1, dt * 10);

    // Realistic rowing stroke cycle (drive + recovery)
    if (this.isStroking) {
      this.strokeProgress += dt * 2.1; // ~0.48s full stroke
      const submerged = this.strokeProgress >= 0.04 && this.strokeProgress <= 0.45;

      if (submerged && !this.wasSubmerged) {
        this.spawnSplash(8, 1.15);
      } else if (submerged && Math.random() < dt * 18) {
        this.spawnSplash(2, 0.7);
      }
      this.wasSubmerged = submerged;

      if (this.strokeProgress >= 1) {
        this.isStroking = false;
        this.strokeProgress = 0;
        this.wasSubmerged = false;
        this.oarAngle = -0.35;
        this.bodyLean = 0.25;
      } else if (this.strokeProgress < 0.45) {
        // Drive phase: pull oars back, lean body back
        const t = this.strokeProgress / 0.45;
        const ease = 1 - Math.pow(1 - t, 2);
        this.oarAngle = -0.35 + ease * 1.15; // -0.35 -> +0.80
        this.bodyLean = 0.25 - ease * 0.55;  // +0.25 -> -0.30
      } else {
        // Recovery phase: return oars & body forward
        const t = (this.strokeProgress - 0.45) / 0.55;
        const ease = t * t * (3 - 2 * t);
        this.oarAngle = 0.80 - ease * 1.15;
        this.bodyLean = -0.30 + ease * 0.55;
      }
    }

    // Continuous stern wake when moving
    if (this.speed > 25 && Math.random() < (this.speed / CONFIG.BOAT.MAX_SPEED) * dt * 14) {
      this.wakeParticles.push({
        x: this.x - 95,
        y: this.y + (Math.random() - 0.5) * 8,
        vx: -35 - this.speed * 0.25,
        vy: (Math.random() - 0.5) * 18,
        radius: 2.5 + Math.random() * 3.5,
        alpha: 0.45,
      });
    }

    // Update wake particles
    for (let i = this.wakeParticles.length - 1; i >= 0; i--) {
      const p = this.wakeParticles[i];
      p.x += (p.vx - this.speed * 0.55) * dt;
      p.y += p.vy * dt;
      p.radius += dt * 11;
      p.alpha -= dt * 0.95;
      if (p.alpha <= 0) {
        this.wakeParticles.splice(i, 1);
      }
    }

    // Update splash droplets
    for (let i = this.splashParticles.length - 1; i >= 0; i--) {
      const s = this.splashParticles[i];
      s.x += (s.vx - this.speed * 0.4) * dt;
      s.y += s.vy * dt;
      s.vy += s.gravity * dt;
      s.alpha -= dt * 1.8;
      if (s.alpha <= 0) {
        this.splashParticles.splice(i, 1);
      }
    }
  }

  render(ctx) {
    // Render wake behind/around boat
    for (const p of this.wakeParticles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Render splash droplets
    for (const s of this.splashParticles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tiltAngle);

    // Draw 2-rower racing shell
    const rowerOffsets = [-28, 22];

    // 1. Outriggers & Oars (behind/beside hull)
    for (const rx of rowerOffsets) {
      this._renderOarPair(ctx, rx, this.oarAngle);
    }

    // 2. Racing Shell Hull
    this._renderHull(ctx);

    // 3. Animated Rowers
    for (let i = 0; i < rowerOffsets.length; i++) {
      this._renderRower(ctx, rowerOffsets[i], i === 0 ? '#fbbf24' : '#38bdf8');
    }

    ctx.restore();
  }

  _renderHull(ctx) {
    // Subtle water shadow
    ctx.fillStyle = 'rgba(7, 25, 42, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 98, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main sleek hull
    const hullGrad = ctx.createLinearGradient(0, -14, 0, 14);
    hullGrad.addColorStop(0, '#ffffff');
    hullGrad.addColorStop(0.5, '#e2e8f0');
    hullGrad.addColorStop(1, '#94a3b8');

    ctx.fillStyle = hullGrad;
    ctx.beginPath();
    ctx.moveTo(104, 0);
    ctx.quadraticCurveTo(58, -15, -82, -10);
    ctx.lineTo(-96, -3);
    ctx.lineTo(-96, 3);
    ctx.lineTo(-82, 10);
    ctx.quadraticCurveTo(58, 15, 104, 0);
    ctx.closePath();
    ctx.fill();

    // Racing stripe
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-68, -2.5, 140, 5);

    // Cockpit interior
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-52, -6, 96, 12, 6);
    ctx.fill();

    // Bow ball (safety tip)
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(104, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderOarPair(ctx, rx, angle) {
    const riggerOut = 19;
    const oarLen = 58;

    // Metal outriggers
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(rx - 6, -8);
    ctx.lineTo(rx, -riggerOut);
    ctx.lineTo(rx + 6, -8);
    ctx.moveTo(rx - 6, 8);
    ctx.lineTo(rx, riggerOut);
    ctx.lineTo(rx + 6, 8);
    ctx.stroke();

    // Oar shafts + blades (top & bottom)
    for (const dir of [-1, 1]) {
      const pivotY = dir * riggerOut;
      const tipX = rx - Math.sin(angle) * oarLen;
      const tipY = pivotY + dir * Math.cos(angle) * oarLen;

      // Shaft
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx + Math.sin(angle) * 12, pivotY - dir * Math.cos(angle) * 12);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // Painted oar blade
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(dir * -angle);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(-4, dir > 0 ? -2 : -14, 8, 16, 3);
      ctx.fill();
      ctx.restore();
    }
  }

  _renderRower(ctx, rx, capColor) {
    ctx.save();
    ctx.translate(rx, 0);

    // Torso leaning with stroke
    const leanX = Math.sin(this.bodyLean) * 8;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(leanX * 0.5, 0, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arms reaching toward oar handles
    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leanX * 0.5, -5);
    ctx.lineTo(leanX + 7, -11);
    ctx.moveTo(leanX * 0.5, 5);
    ctx.lineTo(leanX + 7, 11);
    ctx.stroke();

    // Head & racing cap
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(leanX, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = capColor;
    ctx.beginPath();
    ctx.arc(leanX + 1, 0, 6.5, -Math.PI * 0.65, Math.PI * 0.65);
    ctx.fill();

    ctx.restore();
  }
}
