import { CONFIG } from '../config.js';

export class RhythmSystem {
  constructor(bpm = CONFIG.RHYTHM.BPM) {
    this.bpm = bpm;
    this.beatInterval = 60 / this.bpm;
    this.elapsed = 0;
    this.lastBeatIndex = -1;
    this.scoredBeats = new Set();
  }

  reset() {
    this.elapsed = 0;
    this.lastBeatIndex = -1;
    this.scoredBeats.clear();
  }

  update(dt) {
    this.elapsed += dt;
  }

  /**
   * Returns normalized phase [0, 1) within the current beat.
   * 0 (or 1) is the exact beat hit point.
   */
  getBeatPhase() {
    return (this.elapsed % this.beatInterval) / this.beatInterval;
  }

  /**
   * Evaluates a player's stroke input against the nearest beat.
   * Returns { rating: 'PERFECT' | 'GOOD' | 'MISS', offset: number }.
   */
  evaluateStroke() {
    const exactBeat = Math.round(this.elapsed / this.beatInterval);
    const beatTime = exactBeat * this.beatInterval;
    const offset = Math.abs(this.elapsed - beatTime);

    if (this.scoredBeats.has(exactBeat)) {
      return { rating: 'MISS', offset };
    }

    if (offset <= CONFIG.RHYTHM.PERFECT_WINDOW) {
      this.scoredBeats.add(exactBeat);
      return { rating: 'PERFECT', offset };
    }

    if (offset <= CONFIG.RHYTHM.GOOD_WINDOW) {
      this.scoredBeats.add(exactBeat);
      return { rating: 'GOOD', offset };
    }

    return { rating: 'MISS', offset };
  }
}
