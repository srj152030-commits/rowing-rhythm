import { CONFIG } from '../config.js';
import { WaterBackground } from '../game/WaterBackground.js';

export class GameOverState {
  constructor(stateManager, input, sound) {
    this.stateManager = stateManager;
    this.input = input;
    this.sound = sound;
    this.background = new WaterBackground();
    this.results = null;
  }

  enter(payload) {
    this.results = payload || {
      score: 0,
      maxCombo: 0,
      time: 0,
      perfectCount: 0,
      goodCount: 0,
      missCount: 0,
    };
    if (this.results.completed !== false) {
      this.sound?.playVictoryMusic();
    }
  }

  update(dt) {
    this.background.update(dt, 30);

    const completed = this.results.completed !== false;
    const level = this.results.level || 1;
    const nextLevel = completed && level === 1 ? 2 : level;
    const cx = CONFIG.VIRTUAL_WIDTH / 2;
    const cy = CONFIG.VIRTUAL_HEIGHT / 2;

    if (this.input.consumeClickInRect(cx - 210, cy + 115, 200, 48) || this.input.consumeAction('CONFIRM')) {
      this.stateManager.change(CONFIG.STATES.PLAYING, { level: nextLevel });
      return;
    }

    if (this.input.consumeClickInRect(cx + 10, cy + 115, 200, 48)) {
      this.stateManager.change(CONFIG.STATES.MENU);
      return;
    }

    if (this.input.consumeAction('RESTART')) {
      this.stateManager.change(CONFIG.STATES.PLAYING, { level });
    }
  }

  render(ctx) {
    this.background.render(ctx);

    const cx = CONFIG.VIRTUAL_WIDTH / 2;
    const cy = CONFIG.VIRTUAL_HEIGHT / 2;

    ctx.save();
    ctx.fillStyle = 'rgba(7, 19, 30, 0.78)';
    ctx.beginPath();
    ctx.roundRect(cx - 280, cy - 200, 560, 400, 16);
    ctx.fill();

    const completed = this.results.completed !== false;
    const level = this.results.level || 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = completed ? CONFIG.COLORS.ACCENT_GOLD : CONFIG.COLORS.ACCENT_RED;
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.fillText(completed ? `LEVEL ${level} COMPLETE!` : "TIME'S UP!", cx, cy - 125);

    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(`Final Score: ${Math.floor(this.results.score)}`, cx, cy - 65);

    ctx.fillStyle = this.results.isNewBest ? CONFIG.COLORS.ACCENT_GOLD : CONFIG.COLORS.ACCENT_CYAN;
    ctx.font = 'bold 20px system-ui, sans-serif';
    const bestLabel = this.results.isNewBest
      ? `NEW BEST SCORE: ${this.results.bestScore}!`
      : `Best Score: ${this.results.bestScore ?? Math.floor(this.results.score)}`;
    ctx.fillText(bestLabel, cx, cy - 32);

    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(`Race Time: ${this.results.time.toFixed(2)}s`, cx, cy + 5);
    ctx.fillText(`Max Combo: ${this.results.maxCombo}x`, cx, cy + 38);

    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(
      `Perfect: ${this.results.perfectCount}   •   Good: ${this.results.goodCount}   •   Miss: ${this.results.missCount}`,
      cx,
      cy + 75
    );

    const primaryLabel = completed && level === 1 ? 'NEXT LEVEL [ENTER]' : 'RACE AGAIN [ENTER]';
    this._drawButton(ctx, cx - 210, cy + 115, 200, 48, primaryLabel, CONFIG.COLORS.ACCENT_CYAN, '#0f172a');
    this._drawButton(ctx, cx + 10, cy + 115, 200, 48, 'MAIN MENU', '#334155', '#f8fafc');

    ctx.restore();
  }

  _drawButton(ctx, x, y, w, h, label, bgColor, textColor) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  }
}
