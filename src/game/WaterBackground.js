import { CONFIG } from '../config.js';

export class WaterBackground {
  constructor() {
    this.scrollX = 0;
    this.time = 0;

    this.clouds = [
      { x: 140, y: 46, scale: 1.0, speed: 8 },
      { x: 520, y: 34, scale: 0.75, speed: 5 },
      { x: 930, y: 58, scale: 1.15, speed: 10 },
      { x: 1180, y: 38, scale: 0.85, speed: 6 },
    ];

    this.ripples = Array.from({ length: 36 }, () => ({
      x: Math.random() * CONFIG.VIRTUAL_WIDTH,
      y: 230 + Math.random() * (CONFIG.VIRTUAL_HEIGHT - 260),
      length: 28 + Math.random() * 58,
      alpha: 0.08 + Math.random() * 0.14,
      speedFactor: 0.7 + Math.random() * 0.4,
    }));
  }

  update(dt, speed) {
    this.time += dt;
    this.scrollX += speed * dt;

    for (const c of this.clouds) {
      c.x -= (c.speed + speed * 0.03) * dt;
      if (c.x < -160) {
        c.x = CONFIG.VIRTUAL_WIDTH + 160;
      }
    }

    for (const r of this.ripples) {
      r.x -= (speed * r.speedFactor + 24) * dt;
      if (r.x + r.length < 0) {
        r.x = CONFIG.VIRTUAL_WIDTH + Math.random() * 90;
        r.y = 230 + Math.random() * (CONFIG.VIRTUAL_HEIGHT - 260);
      }
    }
  }

  render(ctx, distance = 0, boatX = 280, targetDistance = CONFIG.RACE.TARGET_DISTANCE) {
    const w = CONFIG.VIRTUAL_WIDTH;
    const h = CONFIG.VIRTUAL_HEIGHT;
    const horizonY = 175;
    const waterTopY = 212;

    this._renderSky(ctx, w, horizonY);
    this._renderDistantTrees(ctx, w, horizonY);
    this._renderShoreline(ctx, w, horizonY, waterTopY);
    this._renderRiver(ctx, w, h, waterTopY);
    this._renderTrackMarkers(ctx, w, h, waterTopY, distance, boatX, targetDistance);
    this._renderFinishLine(ctx, w, h, waterTopY, distance, boatX, targetDistance);
  }

  _renderSky(ctx, w, horizonY) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, '#1e6bb8');
    skyGrad.addColorStop(0.55, '#4ea8de');
    skyGrad.addColorStop(1, '#a9def9');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY);

    // Warm sun glow
    const sunGrad = ctx.createRadialGradient(w * 0.82, 54, 8, w * 0.82, 54, 110);
    sunGrad.addColorStop(0, 'rgba(255, 251, 214, 0.95)');
    sunGrad.addColorStop(0.3, 'rgba(253, 224, 71, 0.35)');
    sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(w * 0.82 - 110, 0, 220, 170);

    // Soft clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    for (const c of this.clouds) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.arc(22, -6, 24, 0, Math.PI * 2);
      ctx.arc(48, 0, 18, 0, Math.PI * 2);
      ctx.arc(24, 6, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _renderDistantTrees(ctx, w, horizonY) {
    // Far treeline (slow parallax)
    const farOffset = (this.scrollX * 0.12) % 160;
    ctx.fillStyle = '#1b4965';
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (let x = -160; x <= w + 160; x += 40) {
      const drawX = x - farOffset;
      const peakH = 22 + Math.sin(x * 0.05) * 12 + Math.cos(x * 0.11) * 8;
      ctx.lineTo(drawX, horizonY - peakH);
    }
    ctx.lineTo(w, horizonY);
    ctx.closePath();
    ctx.fill();

    // Closer lush green trees
    const nearOffset = (this.scrollX * 0.25) % 120;
    for (let x = -120; x <= w + 120; x += 48) {
      const drawX = x - nearOffset;
      const treeR = 20 + (Math.abs(Math.sin(x * 0.17)) * 14);
      ctx.fillStyle = '#1e6f50';
      ctx.beginPath();
      ctx.arc(drawX, horizonY - 8, treeR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#289672';
      ctx.beginPath();
      ctx.arc(drawX - 4, horizonY - 12, treeR * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderShoreline(ctx, w, horizonY, waterTopY) {
    // Grassy bank
    const bankGrad = ctx.createLinearGradient(0, horizonY, 0, waterTopY);
    bankGrad.addColorStop(0, '#2d6a4f');
    bankGrad.addColorStop(0.75, '#40916c');
    bankGrad.addColorStop(1, '#d4a373');
    ctx.fillStyle = bankGrad;
    ctx.fillRect(0, horizonY, w, waterTopY - horizonY);

    // Scrolling distance posts along the bank
    const postSpacing = 240;
    const postOffset = (this.scrollX * 0.65) % postSpacing;
    ctx.fillStyle = '#f8fafc';
    for (let x = -postSpacing; x <= w + postSpacing; x += postSpacing) {
      const drawX = x - postOffset;
      ctx.fillRect(drawX, waterTopY - 18, 4, 14);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(drawX - 4, waterTopY - 22, 12, 6);
      ctx.fillStyle = '#f8fafc';
    }
  }

  _renderRiver(ctx, w, h, waterTopY) {
    // Rich blue river gradient
    const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, h);
    waterGrad.addColorStop(0, '#0284c7');
    waterGrad.addColorStop(0.35, '#0369a1');
    waterGrad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterTopY, w, h - waterTopY);

    // Animated water waves along the top edge
    ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, waterTopY);
    for (let x = 0; x <= w; x += 24) {
      const waveY = waterTopY + Math.sin((x + this.scrollX * 0.8) * 0.035 + this.time * 2.5) * 3;
      ctx.lineTo(x, waveY);
    }
    ctx.lineTo(w, waterTopY + 8);
    ctx.lineTo(0, waterTopY + 8);
    ctx.closePath();
    ctx.fill();

    // Shimmering water ripples
    ctx.lineWidth = 2;
    for (const r of this.ripples) {
      ctx.strokeStyle = `rgba(224, 242, 254, ${r.alpha})`;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + r.length, r.y);
      ctx.stroke();
    }

    // Regatta lane lines with buoys
    const laneYs = [285, 360, 445, 535, 630];
    const buoySpacing = 140;
    const buoyOffset = this.scrollX % buoySpacing;

    for (let i = 0; i < laneYs.length; i++) {
      const ly = laneYs[i];
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.setLineDash([18, 18]);
      ctx.lineDashOffset = this.scrollX;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(w, ly);
      ctx.stroke();
      ctx.setLineDash([]);

      // Floating lane buoys
      for (let x = -buoySpacing; x <= w + buoySpacing; x += buoySpacing) {
        const bx = x - buoyOffset;
        const bob = Math.sin(this.time * 3 + bx * 0.02) * 1.5;
        ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#f87171';
        ctx.beginPath();
        ctx.arc(bx, ly + bob, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _renderTrackMarkers(ctx, w, h, waterTopY, distance, boatX, targetDistance) {
    // 12 px per meter (matching Boat.js)
    const pxPerMeter = 12;

    // Start line at 0m
    const startX = boatX - distance * pxPerMeter;
    if (startX >= -80 && startX <= w + 80) {
      ctx.save();
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(startX, waterTopY);
      ctx.lineTo(startX, h);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.roundRect(startX - 36, waterTopY - 46, 72, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('START', startX, waterTopY - 28);
      ctx.restore();
    }

    // 100m interval markers
    for (let m = 100; m < targetDistance; m += 100) {
      const markerX = boatX + (m - distance) * pxPerMeter;
      if (markerX < -60 || markerX > w + 60) continue;

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(markerX, waterTopY);
      ctx.lineTo(markerX, h);
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(markerX - 28, waterTopY - 38, 56, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${m}m`, markerX, waterTopY - 23);
      ctx.restore();
    }
  }

  _renderFinishLine(ctx, w, h, waterTopY, distance, boatX, targetDistance) {
    const remainingMeters = targetDistance - distance;
    // 12 px per meter (matching Boat.js)
    const finishX = boatX + remainingMeters * 12;

    if (finishX < -80 || finishX > w + 80) return;

    ctx.save();

    // Checkered finish line across the river
    const squareSize = 14;
    for (let y = waterTopY; y < h; y += squareSize) {
      const row = Math.floor((y - waterTopY) / squareSize);
      ctx.fillStyle = row % 2 === 0 ? 'rgba(248, 250, 252, 0.85)' : 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(finishX - 7, y, 7, squareSize);
      ctx.fillStyle = row % 2 === 0 ? 'rgba(15, 23, 42, 0.85)' : 'rgba(248, 250, 252, 0.85)';
      ctx.fillRect(finishX, y, 7, squareSize);
    }

    // Finish banner post on the bank
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(finishX - 4, waterTopY - 64, 8, 64);

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(finishX - 44, waterTopY - 92, 88, 30, 6);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FINISH', finishX, waterTopY - 72);

    ctx.restore();
  }
}
