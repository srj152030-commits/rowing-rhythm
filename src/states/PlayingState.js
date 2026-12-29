import { CONFIG } from '../config.js';
import { Boat } from '../game/Boat.js';
import { ObstacleManager } from '../game/ObstacleManager.js';
import { RhythmSystem } from '../game/RhythmSystem.js';
import { WaterBackground } from '../game/WaterBackground.js';

const BEST_SCORE_KEY = 'rowing_rhythm_best_score';

export class PlayingState {
  constructor(stateManager, input, sound) {
    this.stateManager = stateManager;
    this.input = input;
    this.sound = sound;
    this.level = 1;
    this.targetDistance = CONFIG.RACE.TARGET_DISTANCE;
    this.timeLimit = 90;

    this.background = new WaterBackground();
    this.boat = new Boat(280, CONFIG.VIRTUAL_HEIGHT / 2 + 40);
    this.rhythm = new RhythmSystem(76); // Beginner-friendly Level 1 BPM
    this.secondaryRhythm = new RhythmSystem(76);
    this.obstacles = new ObstacleManager();
    this.obstacles.loadLevel1();

    this.score = 0;
    this.bestScore = Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
    this.lastScoredDistance = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.elapsedTime = 0;
    this.perfectCount = 0;
    this.goodCount = 0;
    this.missCount = 0;

    this.feedbackText = '';
    this.feedbackColor = CONFIG.COLORS.TEXT_PRIMARY;
    this.feedbackTimer = 0;
    this.countdownTimer = 2.6;
    this.lastCountdownStep = 4;
  }

  enter(payload) {
    if (payload && payload.resume) {
      return;
    }
    this.level = payload?.level || 1;
    this.targetDistance = this.level === 2 ? 650 : CONFIG.RACE.TARGET_DISTANCE;
    this.timeLimit = this.level === 2 ? 95 : 90;

    this.boat.reset(280, CONFIG.VIRTUAL_HEIGHT / 2 + 40);
    this.rhythm = new RhythmSystem(this.level === 2 ? 96 : 76);
    this.secondaryRhythm = new RhythmSystem(this.level === 2 ? 96 : 76);
    this.secondaryRhythm.elapsed = this.secondaryRhythm.beatInterval * 0.5; // Offset second target

    if (this.level === 2) {
      this.obstacles.loadLevel2();
    } else {
      this.obstacles.loadLevel1();
    }
    this.obstacles.reset();
    this.score = 0;
    this.lastScoredDistance = 0;
    this.bestScore = Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.elapsedTime = 0;
    this.perfectCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.feedbackText = '';
    this.feedbackTimer = 0;
    this.countdownTimer = 2.6;
    this.lastCountdownStep = 4;
  }

  update(dt) {
    if (this.input.consumeAction('MUTE')) {
      this.sound?.toggleMute();
    }

    if (this.input.consumeAction('PAUSE')) {
      this.stateManager.change(CONFIG.STATES.PAUSED, {
        renderBehind: (ctx) => this.render(ctx),
      });
      return;
    }

    // Pre-race 3-2-1-GO countdown
    if (this.countdownTimer > 0) {
      this.countdownTimer -= dt;
      const step = Math.ceil(this.countdownTimer);
      if (step < this.lastCountdownStep && step >= 1) {
        this.lastCountdownStep = step;
        this.sound?.playCountdownBeep(false);
      } else if (this.countdownTimer <= 0 && this.lastCountdownStep !== 0) {
        this.lastCountdownStep = 0;
        this.sound?.playCountdownBeep(true);
        this.feedbackText = 'GO!';
        this.feedbackColor = CONFIG.COLORS.ACCENT_GREEN;
        this.feedbackTimer = 0.7;
      }
      this.background.update(dt, 20);
      return;
    }

    this.elapsedTime += dt;
    this.rhythm.update(dt);
    if (this.level === 2) {
      this.secondaryRhythm.update(dt);
    }

    if (this.input.consumeAction('ROW')) {
      const primary = this.rhythm.evaluateStroke();
      let result = primary;
      if (this.level === 2 && primary.rating === 'MISS') {
        const secondary = this.secondaryRhythm.evaluateStroke();
        if (secondary.rating !== 'MISS') {
          result = secondary;
        }
      }
      this.boat.applyStroke(result.rating);
      this._handleRating(result.rating);
    }

    // Steering (W/S or ArrowUp/ArrowDown)
    if (this.input.pressedKeys.has('ArrowUp') || this.input.pressedKeys.has('KeyW')) {
      this.boat.steer(-1, dt);
    }
    if (this.input.pressedKeys.has('ArrowDown') || this.input.pressedKeys.has('KeyS')) {
      this.boat.steer(1, dt);
    }

    this.boat.update(dt);
    this.obstacles.update(dt);
    this.background.update(dt, this.boat.speed);

    if (this.obstacles.checkCollisions(this.boat)) {
      this.boat.speed *= 0.55;
      this.combo = 0;
      this.feedbackText = 'HIT OBSTACLE!';
      this.feedbackColor = CONFIG.COLORS.ACCENT_RED;
      this.feedbackTimer = 0.8;
      this.sound?.playCollision();
    }

    // Distance travelled score (+2 pts per meter)
    const distDelta = this.boat.distance - this.lastScoredDistance;
    if (distDelta > 0) {
      this.score += distDelta * 2;
      this.lastScoredDistance = this.boat.distance;
    }

    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
    }

    if (this.boat.distance >= this.targetDistance || this.elapsedTime >= this.timeLimit) {
      const completed = this.boat.distance >= this.targetDistance;
      // Race completion bonus
      if (completed) {
        this.score += 500;
      }
      const finalScore = Math.floor(this.score);
      const isNewBest = finalScore > this.bestScore;
      if (isNewBest) {
        this.bestScore = finalScore;
        localStorage.setItem(BEST_SCORE_KEY, String(finalScore));
      }

      this.stateManager.change(CONFIG.STATES.GAME_OVER, {
        level: this.level,
        completed,
        score: finalScore,
        bestScore: this.bestScore,
        isNewBest,
        maxCombo: this.maxCombo,
        time: this.elapsedTime,
        perfectCount: this.perfectCount,
        goodCount: this.goodCount,
        missCount: this.missCount,
      });
    }
  }

  _handleRating(rating) {
    if (rating === 'PERFECT') {
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.score += 100 * (1 + Math.floor(this.combo / 5) * 0.5);
      this.perfectCount += 1;
      this.feedbackText = 'PERFECT!';
      this.feedbackColor = CONFIG.COLORS.ACCENT_GOLD;
      this.sound?.playPaddleSplash();
      this.sound?.playPerfectTiming();
    } else if (rating === 'GOOD') {
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.score += 50 * (1 + Math.floor(this.combo / 5) * 0.5);
      this.goodCount += 1;
      this.feedbackText = 'GOOD';
      this.feedbackColor = CONFIG.COLORS.ACCENT_GREEN;
      this.sound?.playPaddleSplash();
      this.sound?.playGoodTiming();
    } else {
      this.combo = 0;
      this.missCount += 1;
      this.feedbackText = 'MISS';
      this.feedbackColor = CONFIG.COLORS.ACCENT_RED;
      this.sound?.playMiss();
    }
    this.feedbackTimer = 0.65;
  }

  render(ctx) {
    this.background.render(ctx, this.boat.distance, this.boat.x, this.targetDistance);
    this.obstacles.render(ctx, this.boat.distance, this.boat.x);
    this.boat.render(ctx);
    this._renderHUD(ctx);
    this._renderTutorialBanner(ctx);
    this._renderRhythmBar(ctx);
  }

  _renderHUD(ctx) {
    ctx.save();

    // Broadcast-style top HUD bar
    ctx.fillStyle = 'rgba(7, 19, 30, 0.84)';
    ctx.fillRect(0, 0, CONFIG.VIRTUAL_WIDTH, 82);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.fillRect(0, 82, CONFIG.VIRTUAL_WIDTH, 2);

    // 1. Left: Level Badge & Distance Remaining
    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.beginPath();
    ctx.roundRect(24, 14, 74, 28, 6);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`LVL ${this.level}`, 61, 34);

    const distRemaining = Math.max(0, this.targetDistance - this.boat.distance).toFixed(0);
    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`LEFT: ${distRemaining}m`, 112, 34);

    // Boat Speed (m/s) + compact speed bar
    const speedMs = (this.boat.speed / 12).toFixed(1);
    const speedRatio = Math.min(1, this.boat.speed / CONFIG.BOAT.MAX_SPEED);
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`SPEED: ${speedMs} m/s`, 24, 64);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.roundRect(132, 54, 110, 8, 4);
    ctx.fill();
    ctx.fillStyle = speedRatio > 0.75 ? CONFIG.COLORS.ACCENT_GOLD : CONFIG.COLORS.ACCENT_GREEN;
    ctx.beginPath();
    ctx.roundRect(132, 54, 110 * speedRatio, 8, 4);
    ctx.fill();

    // 2. Center: Score, Best, Accuracy, Combo & Progress Bar
    const totalStrokes = this.perfectCount + this.goodCount + this.missCount;
    const accuracy = totalStrokes > 0
      ? Math.round(((this.perfectCount + this.goodCount * 0.6) / totalStrokes) * 100)
      : 100;
    const displayBest = Math.max(this.bestScore, Math.floor(this.score));

    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(
      `SCORE: ${Math.floor(this.score)}   •   BEST: ${displayBest}   •   ACC: ${accuracy}%   •   COMBO: ${this.combo}x`,
      CONFIG.VIRTUAL_WIDTH / 2,
      34
    );

    // Race Progress Bar (0m -> targetDistance)
    const progW = 420;
    const progH = 8;
    const progX = (CONFIG.VIRTUAL_WIDTH - progW) / 2;
    const progY = 54;
    const ratio = Math.min(1, Math.max(0, this.boat.distance / this.targetDistance));

    ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.beginPath();
    ctx.roundRect(progX, progY, progW, progH, 4);
    ctx.fill();

    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.beginPath();
    ctx.roundRect(progX, progY, progW * ratio, progH, 4);
    ctx.fill();

    ctx.fillStyle = CONFIG.COLORS.ACCENT_GOLD;
    ctx.beginPath();
    ctx.arc(progX + progW * ratio, progY + progH / 2, 6, 0, Math.PI * 2);
    ctx.fill();

    // 3. Right: Race Timer
    ctx.textAlign = 'right';
    const remainingTime = Math.max(0, this.timeLimit - this.elapsedTime);
    ctx.fillStyle = remainingTime <= 15 ? CONFIG.COLORS.ACCENT_RED : CONFIG.COLORS.TEXT_PRIMARY;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`TIME: ${this.elapsedTime.toFixed(1)}s / ${this.timeLimit}s`, CONFIG.VIRTUAL_WIDTH - 24, 34);

    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${remainingTime.toFixed(1)}s REMAINING`, CONFIG.VIRTUAL_WIDTH - 24, 62);

    // Feedback popup above boat
    if (this.feedbackTimer > 0 && this.feedbackText) {
      ctx.globalAlpha = Math.min(1, this.feedbackTimer * 2);
      ctx.textAlign = 'center';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.fillStyle = this.feedbackColor;
      ctx.fillText(this.feedbackText, this.boat.x + 15, this.boat.y - 75);
    }

    // Countdown overlay
    if (this.countdownTimer > 0) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 96px system-ui, sans-serif';
      ctx.fillStyle = CONFIG.COLORS.ACCENT_GOLD;
      ctx.fillText(String(Math.ceil(this.countdownTimer)), CONFIG.VIRTUAL_WIDTH / 2, CONFIG.VIRTUAL_HEIGHT / 2 - 40);
    }

    ctx.restore();
  }

  _renderTutorialBanner(ctx) {
    if (this.boat.distance > 120) return;

    const phase = this.rhythm.getBeatPhase();
    const isDriveWindow = phase > 0.78 || phase < 0.22;
    const stepText = isDriveWindow
      ? 'STEP 2: DRIVE! Press [SPACE] or [CLICK] NOW!'
      : 'STEP 1: CATCH... Get ready for the gold zone';

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(CONFIG.VIRTUAL_WIDTH / 2 - 270, 86, 540, 56, 10);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = isDriveWindow ? CONFIG.COLORS.ACCENT_GOLD : CONFIG.COLORS.ACCENT_CYAN;
    ctx.fillText(stepText, CONFIG.VIRTUAL_WIDTH / 2, 110);

    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = CONFIG.COLORS.TEXT_MUTED;
    ctx.fillText('LEVEL 1 TUTORIAL  •  Use [W/S] or [UP/DOWN] to steer around buoys & logs', CONFIG.VIRTUAL_WIDTH / 2, 132);
    // Countdown overlay
    if (this.countdownTimer > 0) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 96px system-ui, sans-serif';
      ctx.fillStyle = CONFIG.COLORS.ACCENT_GOLD;
      ctx.fillText(String(Math.ceil(this.countdownTimer)), CONFIG.VIRTUAL_WIDTH / 2, CONFIG.VIRTUAL_HEIGHT / 2 - 40);
    }

    ctx.restore();
  }

  _renderRhythmBar(ctx) {
    const barW = 460;
    const barH = 22;
    const barX = (CONFIG.VIRTUAL_WIDTH - barW) / 2;
    const barY = CONFIG.VIRTUAL_HEIGHT - 84;
    const centerX = barX + barW / 2;

    ctx.save();

    // Track background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 11);
    ctx.fill();
    ctx.stroke();

    // Target sweet-spot zones (GOOD outer, PERFECT inner)
    const beatInterval = this.rhythm.beatInterval;
    const goodWidth = (CONFIG.RHYTHM.GOOD_WINDOW / beatInterval) * barW;
    const perfectWidth = (CONFIG.RHYTHM.PERFECT_WINDOW / beatInterval) * barW;

    ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
    ctx.fillRect(centerX - goodWidth, barY + 2, goodWidth * 2, barH - 4);

    ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.fillRect(centerX - perfectWidth, barY + 2, perfectWidth * 2, barH - 4);

    // Center beat line (pulses on recent feedback)
    const pulse = this.feedbackTimer > 0.4 ? 4 : 0;
    ctx.fillStyle = CONFIG.COLORS.ACCENT_GOLD;
    ctx.fillRect(centerX - 3, barY - 4 - pulse / 2, 6, barH + 8 + pulse);

    // Moving beat markers from both sides toward center
    const phase = this.rhythm.getBeatPhase(); // 0..1
    const offset = (1 - phase) * (barW / 2);

    ctx.fillStyle = CONFIG.COLORS.ACCENT_CYAN;
    ctx.beginPath();
    ctx.arc(centerX - offset, barY + barH / 2, 8, 0, Math.PI * 2);
    ctx.arc(centerX + offset, barY + barH / 2, 8, 0, Math.PI * 2);
    ctx.fill();

    // Level 2: Second simultaneous rhythm target
    if (this.level === 2) {
      const phase2 = this.secondaryRhythm.getBeatPhase();
      const offset2 = (1 - phase2) * (barW / 2);
      ctx.fillStyle = CONFIG.COLORS.ACCENT_GOLD;
      ctx.beginPath();
      ctx.arc(centerX - offset2, barY + barH / 2, 7, 0, Math.PI * 2);
      ctx.arc(centerX + offset2, barY + barH / 2, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Control instructions below rhythm bar
    const soundLabel = this.sound?.isMuted ? 'SOUND: OFF [M]' : 'SOUND: ON [M]';
    ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `SPACE / CLICK / TAP on the beat to Row   •   P / ESC Pause   •   ${soundLabel}`,
      centerX,
      barY + barH + 26
    );

    // Countdown overlay
    if (this.countdownTimer > 0) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 96px system-ui, sans-serif';
      ctx.fillStyle = CONFIG.COLORS.ACCENT_GOLD;
      ctx.fillText(String(Math.ceil(this.countdownTimer)), CONFIG.VIRTUAL_WIDTH / 2, CONFIG.VIRTUAL_HEIGHT / 2 - 40);
    }

    ctx.restore();
  }
}
