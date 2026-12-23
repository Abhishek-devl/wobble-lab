/**
 * UIManager — Builds and coordinates all Wobble Lab HTML/CSS screens, HUD, modals,
 * level grid, character skins shop, audio/graphics settings, fullscreen, and mobile controls.
 */

import { SKINS } from '../world/PlayerController.js';

export class UIManager {
  constructor(rootEl, callbacks, saveManager, scoreManager, inputManager, audioManager, cgAdapter) {
    this.root = rootEl;
    this.cb = callbacks;
    this.save = saveManager;
    this.score = scoreManager;
    this.input = inputManager;
    this.audio = audioManager;
    this.cg = cgAdapter;

    this.screens = {};
    this.currentScreen = 'loading';
    this.toastTimer = null;
    this.objTimer = null;

    this._buildDOM();
    this._bindGlobalButtons();
    this._bindTouchControls();
  }

  _buildDOM() {
    this.root.innerHTML = `
      <!-- LOADING -->
      <div id="loading-screen" class="screen active">
        <div class="loader-logo">WOBBLE <span style="color:#fde047">LAB</span></div>
        <div class="loader-tagline">Every challenge is ridiculous. Every mistake is hilarious.</div>
        <div class="loader-bar-wrap"><div id="loader-bar" class="loader-bar"></div></div>
      </div>

      <!-- MAIN MENU -->
      <div id="menu-screen" class="screen backdrop-clear">
        <div class="menu-top-bar">
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <div class="pill-badge">🪙 <span id="menu-coins">0</span></div>
            <div class="pill-badge">⭐ <span id="menu-stars">0</span>/36</div>
          </div>
          <div class="menu-top-actions">
            <button id="btn-mute-quick" class="btn btn-light btn-icon" title="Toggle Sound" aria-label="Toggle Sound">🔊</button>
            <button id="btn-fullscreen" class="btn btn-light btn-icon" title="Fullscreen" aria-label="Fullscreen">⛶</button>
          </div>
        </div>

        <div class="menu-center">
          <h1 class="game-logo">WOBBLE <span>LAB</span></h1>
          <div class="game-tagline">Every challenge is ridiculous. Every mistake is hilarious.</div>
          <div class="menu-buttons">
            <button id="btn-play" class="btn btn-primary" style="width:100%; max-width:290px;">▶ PLAY</button>
            <div class="menu-secondary-row">
              <button id="btn-levels" class="btn btn-secondary">🗺 Levels</button>
              <button id="btn-characters" class="btn btn-accent">🧬 Lab Skins</button>
              <button id="btn-howto" class="btn btn-light">❓ Guide</button>
              <button id="btn-settings" class="btn btn-light">⚙ Settings</button>
            </div>
          </div>
        </div>

        <div class="menu-footer">
          <span><span class="kbd">WASD</span> / <span class="kbd">Arrows</span> Move</span>
          <span><span class="kbd">Space</span> Jump</span>
          <span><span class="kbd">R</span> Restart</span>
          <span><span class="kbd">Esc</span> Pause</span>
        </div>
      </div>

      <!-- LEVEL SELECT -->
      <div id="level-select-screen" class="screen backdrop-dim">
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">🗺 Choose Lab Challenge</h2>
            <button class="btn btn-light btn-sm" data-nav="menu">← Back</button>
          </div>
          <div class="panel-scroll">
            <div id="level-grid" class="level-grid"></div>
          </div>
        </div>
      </div>

      <!-- CHARACTER SKINS -->
      <div id="character-screen" class="screen backdrop-clear">
        <div class="panel char-panel">
          <div class="panel-header">
            <h2 class="panel-title">🧬 Lab Skins</h2>
            <button class="btn btn-light btn-sm" data-nav="menu">← Back</button>
          </div>
          <div class="pill-badge" style="align-self:flex-start;">🪙 <span id="char-coins">0</span> Coins</div>
          <div class="panel-scroll">
            <div id="skin-list" class="skin-list"></div>
          </div>
        </div>
      </div>

      <!-- HOW TO PLAY -->
      <div id="howto-screen" class="screen backdrop-dim">
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">❓ How to Survive Wobble Lab</h2>
            <button class="btn btn-light btn-sm" data-nav="menu">← Back</button>
          </div>
          <div class="panel-scroll">
            <div class="how-grid">
              <div class="how-card">
                <h4>🎮 Controls</h4>
                Desktop: <b>WASD</b> or <b>Arrow Keys</b> to run, <b>Space</b> to jump, <b>R</b> to quick restart, <b>Esc</b> to pause.<br><br>
                Mobile: Use the left thumbstick to move and the green button to jump.
              </div>
              <div class="how-card">
                <h4>🏁 Goal & Stars</h4>
                Reach the glowing green <b>Finish Arch</b> in each of the 12 rooms. Faster runs earn up to <b>3 Stars</b>!
              </div>
              <div class="how-card">
                <h4>🪙 Coins & Skins</h4>
                Collect shiny golden coins on every course and earn clear bonuses to unlock <b>3 extra lab skins</b>!
              </div>
              <div class="how-card">
                <h4>⚠ Crazy Lab Traps</h4>
                Watch out for swinging caution hammers, vanishing fragile tiles, slippery ice, spring bounce pads, timed lasers, and rotating sweepers!
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SETTINGS -->
      <div id="settings-screen" class="screen backdrop-dim">
        <div class="panel panel-narrow">
          <div class="panel-header">
            <h2 class="panel-title">⚙ Settings</h2>
            <button class="btn btn-light btn-sm" id="btn-settings-back">← Back</button>
          </div>
          <div class="setting-row">
            <span>Music Volume</span>
            <input id="opt-music" type="range" min="0" max="100" step="5" />
          </div>
          <div class="setting-row">
            <span>SFX Volume</span>
            <input id="opt-sfx" type="range" min="0" max="100" step="5" />
          </div>
          <div class="setting-row">
            <span>Mute All Audio</span>
            <button id="opt-mute" class="toggle-btn">OFF</button>
          </div>
          <div class="setting-row">
            <span>Dynamic Shadows</span>
            <button id="opt-shadows" class="toggle-btn">ON</button>
          </div>
          <div class="setting-row">
            <span>Camera Sway</span>
            <input id="opt-cam" type="range" min="50" max="150" step="10" />
          </div>
          <div class="setting-row">
            <span>Touch Controls</span>
            <select id="opt-touch">
              <option value="auto">Auto</option>
              <option value="on">Always On</option>
              <option value="off">Off</option>
            </select>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:4px;">
            <span id="sdk-status" style="font-size:0.75rem; font-weight:800; color:#64748b;"></span>
            <button id="btn-reset-save" class="btn btn-danger btn-sm">Reset Progress</button>
          </div>
        </div>
      </div>

      <!-- GAMEPLAY HUD -->
      <div id="hud-screen" class="screen backdrop-clear">
        <div class="hud-top">
          <div class="hud-cluster">
            <div class="hud-chip">🧪 <span id="hud-level">L1</span></div>
            <div class="hud-chip hud-timer">⏱ <span id="hud-time">00:00.0</span></div>
            <div class="hud-chip">🪙 <span id="hud-coins">0/0</span></div>
          </div>
          <div class="hud-actions">
            <button id="btn-hud-restart" class="btn btn-gold btn-icon" title="Restart (R)" aria-label="Restart">↻</button>
            <button id="btn-hud-pause" class="btn btn-light btn-icon" title="Pause (Esc)" aria-label="Pause">⏸</button>
          </div>
        </div>
        <div id="hud-objective" class="hud-objective"></div>
      </div>

      <!-- COUNTDOWN & TOAST (independent overlay inside ui-layer) -->
      <div id="countdown-overlay" class="countdown-overlay">3</div>
      <div id="hud-toast" class="toast">CHECKPOINT!</div>

      <!-- PAUSE MENU -->
      <div id="pause-screen" class="screen backdrop-dim">
        <div class="panel panel-narrow" style="text-align:center;">
          <h2 class="panel-title">⏸ Paused</h2>
          <p id="pause-level-name" style="font-weight:800; color:#475569; margin-top:-6px;"></p>
          <div class="btn-row" style="flex-direction:column;">
            <button id="btn-resume" class="btn btn-primary" style="width:100%;">▶ Resume</button>
            <button id="btn-pause-restart" class="btn btn-gold" style="width:100%;">↻ Restart Level</button>
            <button id="btn-pause-settings" class="btn btn-light" style="width:100%;">⚙ Settings</button>
            <button id="btn-pause-levels" class="btn btn-secondary" style="width:100%;">🗺 Level Select</button>
            <button id="btn-pause-menu" class="btn btn-danger btn-sm" style="width:100%;">🏠 Main Menu</button>
          </div>
        </div>
      </div>

      <!-- RESULTS SCREEN -->
      <div id="results-screen" class="screen backdrop-dim">
        <div class="panel panel-narrow" style="text-align:center;">
          <h2 id="results-title" class="panel-title">🎉 LEVEL CLEAR!</h2>
          <div id="results-level-name" style="font-weight:800; color:#475569; margin-top:-8px;"></div>
          <div id="results-stars" class="results-stars"></div>
          <div id="results-new-best" class="new-best-badge hidden">🏆 NEW BEST TIME!</div>
          <div class="results-grid">
            <div class="stat-box">
              <div class="stat-label">Time</div>
              <div id="res-time" class="stat-val">00:00.0</div>
            </div>
            <div class="stat-box">
              <div class="stat-label">Best Time</div>
              <div id="res-best" class="stat-val">00:00.0</div>
            </div>
            <div class="stat-box">
              <div class="stat-label">Coins Found</div>
              <div id="res-coins" class="stat-val">0/0</div>
            </div>
            <div class="stat-box">
              <div class="stat-label">Reward</div>
              <div id="res-reward" class="stat-val" style="color:#d97706;">+0</div>
            </div>
          </div>
          <div class="btn-row">
            <button id="btn-res-retry" class="btn btn-gold">↻ Retry</button>
            <button id="btn-res-next" class="btn btn-primary" style="padding:12px 28px; font-size:1.18rem;">Next ▶</button>
            <button id="btn-res-menu" class="btn btn-light btn-sm" style="width:100%;">🏠 Main Menu</button>
          </div>
        </div>
      </div>

      <!-- TOUCH CONTROLS -->
      <div id="touch-controls" class="touch-controls">
        <div id="joystick-base" class="joystick-base">
          <div id="joystick-knob" class="joystick-knob"></div>
        </div>
        <button id="touch-jump-btn" class="touch-jump-btn">JUMP</button>
      </div>
    `;

    const ids = [
      'loading', 'menu', 'level-select', 'character', 'howto',
      'settings', 'hud', 'pause', 'results'
    ];
    ids.forEach((id) => {
      this.screens[id] = document.getElementById(`${id}-screen`);
    });
  }

  _bindGlobalButtons() {
    const click = (el, fn) => {
      if (!el) return;
      el.addEventListener('click', () => {
        this.audio.playClick();
        fn();
      });
    };

    click(document.getElementById('btn-play'), () => this.cb.onPlayNext());
    click(document.getElementById('btn-levels'), () => this.cb.onOpenLevels());
    click(document.getElementById('btn-characters'), () => this.cb.onOpenCharacters());
    click(document.getElementById('btn-howto'), () => this.showScreen('howto'));
    click(document.getElementById('btn-settings'), () => this.cb.onOpenSettings('menu'));
    click(document.getElementById('btn-settings-back'), () => this.cb.onCloseSettings());

    this.root.querySelectorAll('[data-nav="menu"]').forEach((btn) => {
      click(btn, () => this.cb.onReturnMenu());
    });

    click(document.getElementById('btn-mute-quick'), () => {
      const next = !this.save.getSettings().muted;
      this.save.updateSettings({ muted: next });
      this.audio.setMuted(next);
      this.refreshQuickButtons();
    });

    click(document.getElementById('btn-fullscreen'), () => this.toggleFullscreen());

    // HUD buttons
    click(document.getElementById('btn-hud-restart'), () => this.cb.onRestartLevel());
    click(document.getElementById('btn-hud-pause'), () => this.cb.onPause());

    // Pause buttons
    click(document.getElementById('btn-resume'), () => this.cb.onResume());
    click(document.getElementById('btn-pause-restart'), () => this.cb.onRestartLevel());
    click(document.getElementById('btn-pause-settings'), () => this.cb.onOpenSettings('pause'));
    click(document.getElementById('btn-pause-levels'), () => this.cb.onOpenLevels());
    click(document.getElementById('btn-pause-menu'), () => this.cb.onReturnMenu());

    // Results buttons
    click(document.getElementById('btn-res-retry'), () => this.cb.onRestartLevel());
    click(document.getElementById('btn-res-next'), () => this.cb.onNextLevel());
    click(document.getElementById('btn-res-menu'), () => this.cb.onReturnMenu());

    // Settings controls
    const musicSlider = document.getElementById('opt-music');
    const sfxSlider = document.getElementById('opt-sfx');
    const camSlider = document.getElementById('opt-cam');
    const touchSel = document.getElementById('opt-touch');
    const muteBtn = document.getElementById('opt-mute');
    const shadowBtn = document.getElementById('opt-shadows');

    musicSlider.addEventListener('input', () => {
      const v = Number(musicSlider.value) / 100;
      this.save.updateSettings({ musicVolume: v });
      this.audio.setMusicVolume(v);
    });
    sfxSlider.addEventListener('input', () => {
      const v = Number(sfxSlider.value) / 100;
      this.save.updateSettings({ sfxVolume: v });
      this.audio.setSfxVolume(v);
    });
    camSlider.addEventListener('input', () => {
      const v = Number(camSlider.value) / 100;
      this.save.updateSettings({ cameraSensitivity: v });
      this.cb.onSettingsChanged();
    });
    touchSel.addEventListener('change', () => {
      this.save.updateSettings({ showTouchControls: touchSel.value });
      this.updateTouchVisibility();
    });
    click(muteBtn, () => {
      const next = !this.save.getSettings().muted;
      this.save.updateSettings({ muted: next });
      this.audio.setMuted(next);
      this.syncSettingsUI();
    });
    click(shadowBtn, () => {
      const next = !this.save.getSettings().shadows;
      this.save.updateSettings({ shadows: next });
      this.cb.onSettingsChanged();
      this.syncSettingsUI();
    });

    const resetBtn = document.getElementById('btn-reset-save');
    let resetConfirm = false;
    click(resetBtn, () => {
      if (!resetConfirm) {
        resetConfirm = true;
        resetBtn.textContent = 'Confirm Reset?';
        setTimeout(() => {
          resetConfirm = false;
          resetBtn.textContent = 'Reset Progress';
        }, 3200);
      } else {
        resetConfirm = false;
        resetBtn.textContent = 'Reset Progress';
        this.save.resetProgress();
        this.cb.onProgressReset();
        this.showToast('Progress Reset');
      }
    });
  }

  _bindTouchControls() {
    const base = document.getElementById('joystick-base');
    const knob = document.getElementById('joystick-knob');
    const jumpBtn = document.getElementById('touch-jump-btn');
    let activeTouchId = null;
    const maxR = 38;

    const updateStick = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.input.setTouchMove(dx / maxR, dy / maxR);
    };

    const resetStick = () => {
      activeTouchId = null;
      knob.style.transform = 'translate(-50%, -50%)';
      this.input.setTouchMove(0, 0);
    };

    base.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      activeTouchId = e.pointerId;
      base.setPointerCapture?.(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    base.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeTouchId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });
    base.addEventListener('pointerup', (e) => {
      if (e.pointerId === activeTouchId) resetStick();
    });
    base.addEventListener('pointercancel', resetStick);

    jumpBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.input.triggerTouchJump();
    });
    jumpBtn.addEventListener('pointerup', () => this.input.releaseTouchJump());
    jumpBtn.addEventListener('pointercancel', () => this.input.releaseTouchJump());
  }

  toggleFullscreen() {
    const doc = document;
    const el = doc.documentElement;
    if (!doc.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      doc.exitFullscreen?.().catch(() => {});
    }
  }

  setLoadingProgress(pct) {
    const bar = document.getElementById('loader-bar');
    if (bar) bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }

  showScreen(name) {
    this.currentScreen = name;
    Object.entries(this.screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
    if (name === 'menu') {
      this.refreshMenuStats();
      this.refreshQuickButtons();
    }
    if (name === 'settings') {
      this.syncSettingsUI();
    }
    this.updateTouchVisibility();
  }

  updateTouchVisibility() {
    const el = document.getElementById('touch-controls');
    if (!el) return;
    const mode = this.save.getSettings().showTouchControls;
    const shouldShow =
      this.currentScreen === 'hud' &&
      (mode === 'on' || (mode === 'auto' && this.input.isTouchDevice()));
    el.classList.toggle('visible', shouldShow);
  }

  refreshMenuStats() {
    document.getElementById('menu-coins').textContent = this.save.getTotalCoins();
    document.getElementById('menu-stars').textContent = this.save.getTotalStars();
  }

  refreshQuickButtons() {
    const muted = this.save.getSettings().muted;
    const btn = document.getElementById('btn-mute-quick');
    if (btn) btn.textContent = muted ? '🔇' : '🔊';
  }

  syncSettingsUI() {
    const s = this.save.getSettings();
    document.getElementById('opt-music').value = Math.round(s.musicVolume * 100);
    document.getElementById('opt-sfx').value = Math.round(s.sfxVolume * 100);
    document.getElementById('opt-cam').value = Math.round(s.cameraSensitivity * 100);
    document.getElementById('opt-touch').value = s.showTouchControls;

    const muteBtn = document.getElementById('opt-mute');
    muteBtn.textContent = s.muted ? 'ON' : 'OFF';
    muteBtn.classList.toggle('on', s.muted);

    const shadowBtn = document.getElementById('opt-shadows');
    shadowBtn.textContent = s.shadows ? 'ON' : 'OFF';
    shadowBtn.classList.toggle('on', s.shadows);

    const sdkEl = document.getElementById('sdk-status');
    if (sdkEl) sdkEl.textContent = this.cg.getStatusLabel();

    this.refreshQuickButtons();
  }

  renderLevelGrid(levels) {
    const grid = document.getElementById('level-grid');
    const unlocked = this.save.getUnlockedLevel();
    grid.innerHTML = '';

    levels.forEach((lvl) => {
      const stat = this.save.getLevelStat(lvl.id);
      const isLocked = lvl.id > unlocked;
      const diffClass = `diff-${lvl.difficulty.toLowerCase().replace(/[^a-z]+/g, '-')}`;
      const starsHtml = [1, 2, 3]
        .map((n) => `<span class="${n <= stat.stars ? 'star-on' : 'star-off'}">★</span>`)
        .join('');

      const card = document.createElement('button');
      card.className = `level-card ${isLocked ? 'locked' : ''} ${stat.completed ? 'completed' : ''}`;
      card.disabled = isLocked;
      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-num">LVL ${lvl.id}</span>
          <span class="level-diff ${diffClass}">${lvl.difficulty}</span>
        </div>
        <div class="level-name">${isLocked ? '🔒 ' : ''}${lvl.name}</div>
        <div class="level-meta">
          <span class="stars-row">${starsHtml}</span>
          <span>${stat.bestTime !== null ? this.score.formatTime(stat.bestTime) : '--:--'}</span>
        </div>
      `;
      if (!isLocked) {
        card.addEventListener('click', () => {
          this.audio.playClick();
          this.cb.onStartLevel(lvl.id);
        });
      }
      grid.appendChild(card);
    });
  }

  renderSkinList() {
    document.getElementById('char-coins').textContent = this.save.getTotalCoins();
    const list = document.getElementById('skin-list');
    const equipped = this.save.getEquippedSkin();
    list.innerHTML = '';

    SKINS.forEach((skin) => {
      const owned = this.save.hasSkin(skin.id);
      const isEquipped = equipped === skin.id;
      const canAfford = this.save.getTotalCoins() >= skin.cost;

      const card = document.createElement('div');
      card.className = `skin-card ${isEquipped ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="skin-swatch" style="background:${skin.swatch};"></div>
        <div class="skin-info">
          <div class="skin-name">${skin.name}</div>
          <div class="skin-desc">${skin.desc}</div>
        </div>
        <div class="skin-action ${isEquipped ? 'equipped' : owned ? 'owned' : ''}"
             style="${!owned && !canAfford ? 'opacity:0.55;' : ''}">
          ${isEquipped ? 'EQUIPPED' : owned ? 'EQUIP' : `🪙 ${skin.cost}`}
        </div>
      `;
      card.addEventListener('click', () => {
        if (owned) {
          this.audio.playClick();
          this.save.equipSkin(skin.id);
          this.cb.onSkinSelected(skin.id);
          this.renderSkinList();
        } else if (canAfford) {
          this.save.buySkin(skin.id, skin.cost);
          this.audio.playUnlock();
          this.cb.onSkinSelected(skin.id);
          this.showToast(`Unlocked ${skin.name}!`);
          this.renderSkinList();
          this.cg.happytime();
        } else {
          this.audio.playHit();
          this.showToast(`Need ${skin.cost - this.save.getTotalCoins()} more coins!`);
        }
      });
      list.appendChild(card);
    });
  }

  prepareHUD(levelDef) {
    document.getElementById('hud-level').textContent = `LVL ${levelDef.id}`;
    document.getElementById('hud-time').textContent = '00:00.0';
    document.getElementById('hud-coins').textContent = `0/${(levelDef.coins || []).length}`;
    const obj = document.getElementById('hud-objective');
    obj.textContent = levelDef.objective;
    obj.classList.remove('fade');
    if (this.objTimer) clearTimeout(this.objTimer);
    this.objTimer = setTimeout(() => obj.classList.add('fade'), 4200);
  }

  updateHUD(timeSec, coins, totalCoins) {
    document.getElementById('hud-time').textContent = this.score.formatTime(timeSec);
    document.getElementById('hud-coins').textContent = `${coins}/${totalCoins}`;
  }

  showCountdown(text) {
    const el = document.getElementById('countdown-overlay');
    if (!el) return;
    el.textContent = String(text);
    el.style.color = text === 'GO!' ? '#4ade80' : '#fde047';
    el.classList.remove('pop');
    void el.offsetWidth; // trigger reflow for replay animation
    el.classList.add('pop');
  }

  showToast(message) {
    const el = document.getElementById('hud-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
  }

  showPause(levelDef) {
    document.getElementById('pause-level-name').textContent = `Level ${levelDef.id}: ${levelDef.name}`;
    this.showScreen('pause');
  }

  showResults({ levelDef, timeSec, bestTime, stars, coins, totalCoins, reward, isNewBest, hasNext }) {
    document.getElementById('results-title').textContent =
      levelDef.id === 12 ? '🏆 WOBBLE LAB CHAMPION!' : '🎉 LEVEL CLEAR!';
    document.getElementById('results-level-name').textContent = `Level ${levelDef.id}: ${levelDef.name}`;

    const starsWrap = document.getElementById('results-stars');
    starsWrap.innerHTML = [1, 2, 3]
      .map(
        (n) =>
          `<span class="${n <= stars ? 'star-on' : 'star-off'}" style="animation-delay:${(n - 1) * 0.12}s">★</span>`
      )
      .join('');

    document.getElementById('results-new-best').classList.toggle('hidden', !isNewBest);
    document.getElementById('res-time').textContent = this.score.formatTime(timeSec);
    document.getElementById('res-best').textContent = this.score.formatTime(bestTime);
    document.getElementById('res-coins').textContent = `${coins}/${totalCoins}`;
    document.getElementById('res-reward').textContent = `+${reward} 🪙`;

    const nextBtn = document.getElementById('btn-res-next');
    nextBtn.style.display = hasNext ? 'inline-flex' : 'none';

    this.showScreen('results');
  }
}
