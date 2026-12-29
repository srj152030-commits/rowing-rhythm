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
    const cx = CONFIG.VIRTUAL_WIDTH / 2;
    const cy = CONFIG.VIRTUAL_HEIGHT / 2;

    if (
      this.input.consumeClickInRect(cx - 110, cy - 10, 220, 48) ||
      this.input.consumeAction('PAUSE') ||
      this.input.consumeAction('CONFIRM')
    ) {
      this.stateManager.change(CONFIG.STATES.PLAYING, { resume: true });
      return;
    }

    if (
      this.input.consumeClickInRect(cx - 110, cy + 52, 220, 48) ||
      this.input.consumeAction('RESTART')
    ) {
      const playing = this.stateManager.states.get(CONFIG.STATES.PLAYING);
      this.stateManager.change(CONFIG.STATES.PLAYING, { level: playing?.level || 1 });
      return;
    }

    if (this.input.consumeClickInRect(cx - 110, cy + 114, 220, 48)) {
      this.stateManager.change(CONFIG.STATES.MENU);
    }
  }

  render(ctx) {
    if (this.renderBehind) {
      this.renderBehind(ctx);
    }

    ctx.save();
    ctx.fillStyle = 'rgba(6, 16, 25, 0.78)';
    ctx.fillRect(0, 0, CONFIG.VIRTUAL_WIDTH, CONFIG.VIRTUAL_HEIGHT);

    const cx = CONFIG.VIRTUAL_WIDTH / 2;
    const cy = CONFIG.VIRTUAL_HEIGHT / 2;

    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.fillText('PAUSED', cx, cy - 60);

    this._drawButton(ctx, cx - 110, cy - 10, 220, 48, 'RESUME [P]', CONFIG.COLORS.ACCENT_GREEN, '#0f172a');
    this._drawButton(ctx, cx - 110, cy + 52, 220, 48, 'RESTART [R]', CONFIG.COLORS.ACCENT_CYAN, '#0f172a');
    this._drawButton(ctx, cx - 110, cy + 114, 220, 48, 'MAIN MENU', '#334155', '#f8fafc');

    ctx.restore();
  }

  _drawButton(ctx, x, y, w, h, label, bgColor, textColor) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  }
}
