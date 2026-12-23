/**
 * ScoreManager — Calculates stars earned, coin rewards, and personal best comparisons.
 */

export class ScoreManager {
  calculateStars(levelDef, timeSec) {
    const [star1, star2, star3] = levelDef.parTimes || [30, 22, 15];
    if (timeSec <= star3) return 3;
    if (timeSec <= star2) return 2;
    if (timeSec <= star1) return 1;
    // Always reward at least 1 star for completing the level!
    return 1;
  }

  calculateRewardCoins(levelCoins, stars, isFirstClear) {
    const starBonus = stars * 5;
    const firstBonus = isFirstClear ? 15 : 5;
    return levelCoins * 4 + starBonus + firstBonus;
  }

  formatTime(sec) {
    if (sec === null || sec === undefined || Number.isNaN(sec)) return '--:--';
    const clamped = Math.max(0, sec);
    const mins = Math.floor(clamped / 60);
    const rem = clamped % 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 10);
    return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${tenths}`;
  }
}
