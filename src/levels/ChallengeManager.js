/**
 * ChallengeManager — Manages countdowns, run timers, collected coins, falls, and objectives.
 */

export class ChallengeManager {
  constructor() {
    this.elapsedTime = 0;
    this.countdownTime = 0;
    this.lastCountdownDigit = 4;
    this.coinsCollected = 0;
    this.totalCoins = 0;
    this.falls = 0;
    this.active = false;
  }

  prepare(levelDef) {
    this.elapsedTime = 0;
    this.countdownTime = 2.4; // Crisp, snappy 3-2-1 countdown
    this.lastCountdownDigit = 4;
    this.coinsCollected = 0;
    this.totalCoins = (levelDef.coins || []).length;
    this.falls = 0;
    this.active = false;
  }

  updateCountdown(dt) {
    this.countdownTime -= dt;
    const digit = Math.ceil(this.countdownTime / 0.8);
    let tick = null;
    if (digit !== this.lastCountdownDigit && digit >= 1 && digit <= 3) {
      this.lastCountdownDigit = digit;
      tick = digit;
    }
    if (this.countdownTime <= 0) {
      this.active = true;
      return { done: true, tick: 'GO' };
    }
    return { done: false, tick };
  }

  updateRun(dt) {
    if (!this.active) return;
    this.elapsedTime += dt;
  }

  addCoins(n) {
    this.coinsCollected += n;
  }

  recordFall() {
    this.falls += 1;
  }

  stop() {
    this.active = false;
  }
}
