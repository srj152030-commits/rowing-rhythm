import { CONFIG } from '../config.js';

export class PausedState {
  constructor(stateManager, input) {
    this.stateManager = stateManager;
    this.input = input;
    this.renderBehind = null;
  }

  enter(payload) {
    this.renderBehind = payload?.renderBehind || null;
  }

  update() {
    if (this.input.consumeAction('PAUSE') || this.input.consumeAction('CONFIRM')) {
      this.stateManager.change(CONFIG.STATES.PLAYING, { resume: true });
      return;
    }

    if (this.input.consumeAction('RESTART')) {
      this.stateManager.change(CONFIG.STATES.PLAYING);
    }
  }

  render(ctx) {
    if (this.renderBehind) {
      this.renderBehind(ctx);
    }

    ctx.save();
    ctx.fillStyle = 'rgba(6, 16, 25, 0.72)';
    ctx.fillRect(0, 0, CONFIG.VIRTUAL_WIDTH, CONFIG.VIRTUAL_HEIGHT);

    const cx = CONFIG.VIRTUAL_WIDTH / 2;
    const cy = CONFIG.VIRTUAL_HEIGHT / 2;

    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('PAUSED', cx, cy - 30);

    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Press [P], [ESC], or [ENTER] to Resume', cx, cy + 30);

    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Press [R] to Restart Race', cx, cy + 72);
    ctx.restore();
  }
}
