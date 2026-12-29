import { CONFIG } from '../config.js';
import { WaterBackground } from '../game/WaterBackground.js';

export class MenuState {
  constructor(stateManager, input, sound) {
    this.stateManager = stateManager;
    this.input = input;
    this.sound = sound;
    this.background = new WaterBackground();
    this.pulseTime = 0;
  }

  enter() {
    this.pulseTime = 0;
  }

  update(dt) {
    this.pulseTime += dt;
    this.background.update(dt, 45);

    const cx = CONFIG.VIRTUAL_WIDTH / 2;
    const cy = CONFIG.VIRTUAL_HEIGHT / 2;

    if (this.input.consumeClickInRect(cx - 230, cy + 30, 210, 64)) {
      this.stateManager.change(CONFIG.STATES.PLAYING, { level: 1 });
      return;
    }

    if (this.input.consumeClickInRect(cx + 20, cy + 30, 210, 64)) {
      this.stateManager.change(CONFIG.STATES.PLAYING, { level: 2 });
      return;
    }

    if (this.input.consumeClickInRect(cx - 90, cy + 120, 180, 42)) {
      this.sound?.toggleMute();
      return;
    }

    if (this.input.consumeAction('MUTE')) {
      this.sound?.toggleMute();
    }

    if (this.input.consumeAction('CONFIRM') || this.input.consumeAction('ROW')) {
      this.stateManager.change(CONFIG.STATES.PLAYING, { level: 1 });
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
    ctx.fillText('ROWING RHYTHM', cx, cy - 100);

    // Subtitle
    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Row on the beat, dodge river hazards, and cross the finish line', cx, cy - 45);

    // Level 1 Button
    this._drawButton(ctx, cx - 230, cy + 30, 210, 64, 'LEVEL 1: TUTORIAL', '#22c55e');
    // Level 2 Button
    this._drawButton(ctx, cx + 20, cy + 30, 210, 64, 'LEVEL 2: PRO RACE', '#f59e0b');

    // Sound Toggle Button
    const soundText = this.sound?.isMuted ? 'SOUND: OFF [M]' : 'SOUND: ON [M]';
    this._drawButton(ctx, cx - 90, cy + 120, 180, 42, soundText, '#334155', '#f8fafc', 15);

    // Controls hint
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Controls: [SPACE / CLICK] Row   •   [W/S or UP/DOWN] Steer   •   [P / ESC] Pause', cx, CONFIG.VIRTUAL_HEIGHT - 40);

    ctx.restore();
  }

  _drawButton(ctx, x, y, w, h, label, bgColor, textColor = '#0f172a', fontSize = 18) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + fontSize * 0.35);
  }
}
