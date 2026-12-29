import { CONFIG } from '../config.js';

export class WaterBackground {
  constructor() {
    this.scrollX = 0;
    this.ripples = Array.from({ length: 28 }, () => ({
      x: Math.random() * CONFIG.VIRTUAL_WIDTH,
      y: Math.random() * CONFIG.VIRTUAL_HEIGHT,
      length: 25 + Math.random() * 55,
      alpha: 0.06 + Math.random() * 0.1,
    }));
  }

  update(dt, speed) {
    this.scrollX = (this.scrollX + speed * dt) % 160;

    for (const r of this.ripples) {
      r.x -= (speed * 0.8 + 25) * dt;
      if (r.x + r.length < 0) {
        r.x = CONFIG.VIRTUAL_WIDTH + Math.random() * 80;
        r.y = Math.random() * CONFIG.VIRTUAL_HEIGHT;
      }
    }
  }

  render(ctx) {
    const w = CONFIG.VIRTUAL_WIDTH;
    const h = CONFIG.VIRTUAL_HEIGHT;

    // Deep water gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, CONFIG.COLORS.WATER_DEEP);
    grad.addColorStop(0.5, CONFIG.COLORS.WATER_MID);
    grad.addColorStop(1, CONFIG.COLORS.WATER_DEEP);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle ripples
    ctx.lineWidth = 2;
    for (const r of this.ripples) {
      ctx.strokeStyle = `rgba(186, 230, 253, ${r.alpha})`;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + r.length, r.y);
      ctx.stroke();
    }

    // Lane lines
    ctx.strokeStyle = CONFIG.COLORS.WATER_LANE;
    ctx.setLineDash([24, 24]);
    ctx.lineDashOffset = this.scrollX;
    ctx.lineWidth = 2;

    const lanes = [h * 0.25, h * 0.5 - 80, h * 0.5 + 80, h * 0.75];
    for (const ly of lanes) {
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(w, ly);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
}
