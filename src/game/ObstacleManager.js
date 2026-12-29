import { CONFIG } from '../config.js';

export class ObstacleManager {
  constructor() {
    this.obstacles = [];
  }

  loadLevel1() {
    // Static obstacles placed at fixed meter marks & Y lanes
    this.obstacles = [
      { meter: 95, y: 360, radius: 22, type: 'buoy', hit: false, vy: 0 },
      { meter: 165, y: 490, radius: 26, type: 'log', hit: false, vy: 0 },
      { meter: 235, y: 320, radius: 22, type: 'buoy', hit: false, vy: 0 },
      { meter: 310, y: 410, radius: 26, type: 'log', hit: false, vy: 0 },
      { meter: 390, y: 530, radius: 22, type: 'buoy', hit: false, vy: 0 },
    ];
  }

  loadLevel2() {
    // Dynamic hazards: moving logs and drifting buoys across lanes
    this.obstacles = [
      { meter: 85, y: 320, radius: 24, type: 'buoy', hit: false, vy: 75, minY: 260, maxY: 640 },
      { meter: 155, y: 560, radius: 28, type: 'log', hit: false, vy: -95, minY: 260, maxY: 640 },
      { meter: 230, y: 400, radius: 24, type: 'buoy', hit: false, vy: 110, minY: 260, maxY: 640 },
      { meter: 310, y: 290, radius: 28, type: 'log', hit: false, vy: 105, minY: 260, maxY: 640 },
      { meter: 390, y: 580, radius: 24, type: 'buoy', hit: false, vy: -120, minY: 260, maxY: 640 },
      { meter: 470, y: 360, radius: 28, type: 'log', hit: false, vy: 115, minY: 260, maxY: 640 },
      { meter: 555, y: 500, radius: 24, type: 'buoy', hit: false, vy: -125, minY: 260, maxY: 640 },
    ];
  }

  update(dt) {
    for (const obs of this.obstacles) {
      if (!obs.vy) continue;
      obs.y += obs.vy * dt;
      if (obs.y <= obs.minY) {
        obs.y = obs.minY;
        obs.vy = Math.abs(obs.vy);
      } else if (obs.y >= obs.maxY) {
        obs.y = obs.maxY;
        obs.vy = -Math.abs(obs.vy);
      }
    }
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
