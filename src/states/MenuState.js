import { CONFIG } from '../config.js';
import { WaterBackground } from '../game/WaterBackground.js';

export class MenuState {
  constructor(stateManager, input) {
    this.stateManager = stateManager;
    this.input = input;
    this.background = new WaterBackground();
    this.pulseTime = 0;
  }

  enter() {
    this.pulseTime = 0;
  }

  update(dt) {
    this.pulseTime += dt;
    this.background.update(dt, 45);

    if (this.input.consumeAction('CONFIRM') || this.input.consumeAction('ROW')) {
      this.stateManager.change(CONFIG.STATES.PLAYING);
    }
  }

  render(ctx) {
    this.background.render(ctx);

    const cx = CONFIG.VIRTUAL_WIDTH / 2;
    const cy = CONFIG.VIRTUAL_HEIGHT / 2;

    ctx.save();
    ctx.textAlign = 'center';

    // Title
    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.fillText('ROWING RHYTHM', cx, cy - 80);

    // Subtitle
    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Row on the beat to build speed and cross the 500m finish line', cx, cy - 25);

    // Pulsing Start Prompt
    const alpha = 0.55 + 0.45 * Math.sin(this.pulseTime * 4);
    ctx.fillStyle = `rgba(251, 191, 36, ${alpha})`;
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE, ENTER, OR CLICK TO START', cx, cy + 65);

    // Controls hint
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Controls: [SPACE / W / UP / CLICK] Row   •   [P / ESC] Pause', cx, CONFIG.VIRTUAL_HEIGHT - 50);

    ctx.restore();
  }
}
