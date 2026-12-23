/**
 * CrazyGamesAdapter — Cleanly isolated integration layer for CrazyGames HTML5 SDK v3.
 * Runs completely safely in standalone/local/offline environments without blocking gameplay or throwing errors.
 */

export class CrazyGamesAdapter {
  constructor() {
    this.sdk = null;
    this.ready = false;
    this.environment = 'local'; // 'crazygames' | 'local' | 'disabled'
    this.gameplayActive = false;
  }

  async init() {
    try {
      // Wait briefly for the async SDK script if present and online
      if (!window.CrazyGames?.SDK) {
        await new Promise((resolve) => setTimeout(resolve, 180));
      }
      const sdk = window.CrazyGames?.SDK;
      if (!sdk || typeof sdk.init !== 'function') {
        this.environment = 'local';
        this.ready = true;
        return;
      }

      // Guard init with a timeout so slow networks or blockers never stall loading
      await Promise.race([
        sdk.init(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('SDK init timeout')), 1500))
      ]);
      this.sdk = sdk;
      this.environment = sdk.environment || 'local';
      this.ready = true;

      // Safe check for adblock / mute listener if available
      if (sdk.game?.addSettingsChangeListener) {
        sdk.game.addSettingsChangeListener((settings) => {
          if (typeof this.onSettingsChange === 'function') {
            this.onSettingsChange(settings);
          }
        });
      }
    } catch {
      // Offline or blocked script — continue cleanly in standalone mode.
      this.sdk = null;
      this.environment = 'local';
      this.ready = true;
    }
  }

  loadingStart() {
    try {
      this.sdk?.game?.loadingStart?.();
    } catch {
      // no-op
    }
  }

  loadingStop() {
    try {
      this.sdk?.game?.loadingStop?.();
    } catch {
      // no-op
    }
  }

  gameplayStart() {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    try {
      if (this.sdk?.game?.gameplayStart) {
        this.sdk.game.gameplayStart();
      }
    } catch {
      // no-op
    }
  }

  gameplayStop() {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    try {
      if (this.sdk?.game?.gameplayStop) {
        this.sdk.game.gameplayStop();
      }
    } catch {
      // no-op
    }
  }

  /**
   * Call sparingly on major milestones (e.g., completing Level 12 or unlocking a new skin).
   */
  happytime() {
    try {
      if (this.sdk?.game?.happytime) {
        const res = this.sdk.game.happytime();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch {
      // no-op
    }
  }

  /**
   * Optional midgame break ad placeholder — disabled during local testing so nothing interrupts gameplay.
   */
  async requestMidgameAd() {
    return false;
  }

  getStatusLabel() {
    return this.sdk ? `CrazyGames SDK v3 (${this.environment})` : 'Standalone / Local Mode';
  }
}
