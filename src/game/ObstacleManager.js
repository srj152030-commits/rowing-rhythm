import { CONFIG } from '../config.js';

export class ObstacleManager {
  constructor() {
    this.obstacles = [];
  }

  loadLevel1() {
    // Static obstacles placed at fixed meter marks & Y lanes
    this.obstacles = [
      { meter: 95, y: 360, radius: 22, type: 'buoy', hit: false },
      { meter: 165, y: 490, radius: 26, type: 'log', hit: false },
      { meter: 235, y: 320, radius: 22, type: 'buoy', hit: false },
      { meter: 310, y: 410, radius: 26, type: 'log', hit: false },
      { meter: 390, y: 530, radius: 22, type: 'buoy', hit: false },
    ];
  }

  reset() {
    for (const obs of this.obstacles) {
      obs.hit = false;
    }
  }

  checkCollisions(boat) {
    const pxPerMeter = 12;
    for (const obs of this.obstacles) {
      if (obs.hit) continue;
      const obsX = boat.x + (obs.meter - boat.distance) * pxPerMeter;
      const dx = obsX - boat.x;
      const dy = obs.y - boat.y;
      if (Math.abs(dx) < 68 + obs.radius && Math.abs(dy) < 16 + obs.radius) {
        obs.hit = true;
        return true;
      }
    }
    return false;
  }

  render(ctx, boatDistance, boatX) {
    const pxPerMeter = 12;
    for (const obs of this.obstacles) {
      const obsX = boatX + (obs.meter - boatDistance) * pxPerMeter;
      if (obsX < -80 || obsX > CONFIG.VIRTUAL_WIDTH + 80) continue;

      ctx.save();
      ctx.translate(obsX, obs.y);
      if (obs.hit) ctx.globalAlpha = 0.45;

      if (obs.type === 'buoy') {
        // Floating hazard buoy
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef2f2';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, obs.radius * 0.55, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Floating river log
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.roundRect(-obs.radius * 1.4, -12, obs.radius * 2.8, 24, 10);
        ctx.fill();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
    }
  }
}
