/**
 * GameManager — Central orchestrator connecting Three.js renderer, scene, lighting,
 * game state machine, physics, levels, audio, UI, persistence, and CrazyGames SDK adapter.
 */

import * as THREE from 'three';
import { SaveManager } from './SaveManager.js';
import { AudioManager } from './AudioManager.js';
import { CrazyGamesAdapter } from './CrazyGamesAdapter.js';
import { InputManager } from './InputManager.js';
import { PhysicsController } from './PhysicsController.js';
import { CameraController } from './CameraController.js';
import { TextureFactory } from '../world/TextureFactory.js';
import { ParticleSystem } from '../world/ParticleSystem.js';
import { PlayerController } from '../world/PlayerController.js';
import { EnvironmentBuilder } from '../world/EnvironmentBuilder.js';
import { ObstacleManager } from '../world/ObstacleManager.js';
import { LevelManager } from '../levels/LevelManager.js';
import { ChallengeManager } from '../levels/ChallengeManager.js';
import { ScoreManager } from '../levels/ScoreManager.js';
import { UIManager } from '../ui/UIManager.js';

export const STATE = {
  LOADING: 'LOADING',
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  CHARACTERS: 'CHARACTERS',
  SETTINGS: 'SETTINGS',
  COUNTDOWN: 'COUNTDOWN',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE'
};

export class GameManager {
  constructor(canvas, uiRoot) {
    this.canvas = canvas;
    this.uiRoot = uiRoot;
    this.state = STATE.LOADING;
    this.settingsReturnTo = 'menu';
    this.totalTime = 0;
    this.lastFrameTime = 0;
    this.rafId = null;

    // Core services
    this.save = new SaveManager();
    this.audio = new AudioManager(this.save.getSettings());
    this.cg = new CrazyGamesAdapter();
    this.input = new InputManager();
    this.physics = new PhysicsController();
    this.score = new ScoreManager();
    this.challenge = new ChallengeManager();

    // Renderer & Scene
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = this.save.getSettings().shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 320);
    this.camCtrl = new CameraController(this.camera);
    this.camCtrl.setSensitivity(this.save.getSettings().cameraSensitivity);

    this._setupLights();

    // World systems
    this.textures = new TextureFactory();
    this.particles = new ParticleSystem(this.scene);
    this.player = new PlayerController(this.scene, this.physics, this.particles, this.audio);
    this.player.setSkin(this.save.getEquippedSkin());
    this.environment = new EnvironmentBuilder(this.scene, this.textures);
    this.obstacles = new ObstacleManager(this.scene, this.textures, this.particles, this.audio);
    this.levels = new LevelManager(this.environment, this.obstacles, this.particles, this.player);

    // UI Manager
    this.ui = new UIManager(
      this.uiRoot,
      {
        onPlayNext: () => this.startLevel(this.save.getUnlockedLevel()),
        onStartLevel: (id) => this.startLevel(id),
        onOpenLevels: () => this.openLevelSelect(),
        onOpenCharacters: () => this.openCharacters(),
        onOpenSettings: (from) => this.openSettings(from),
        onCloseSettings: () => this.closeSettings(),
        onSettingsChanged: () => this.applySettings(),
        onSkinSelected: (skinId) => this.player.setSkin(skinId),
        onReturnMenu: () => this.goToMenu(),
        onPause: () => this.pauseGame(),
        onResume: () => this.resumeGame(),
        onRestartLevel: () => this.restartLevel(),
        onNextLevel: () => this.nextLevel(),
        onProgressReset: () => {
          this.player.setSkin(this.save.getEquippedSkin());
          this.ui.refreshMenuStats();
        }
      },
      this.save,
      this.score,
      this.input,
      this.audio,
      this.cg
    );

    // Input shortcuts
    this.input.callbacks.onPause = () => {
      if (this.state === STATE.PLAYING || this.state === STATE.COUNTDOWN) this.pauseGame();
      else if (this.state === STATE.PAUSED) this.resumeGame();
    };
    this.input.callbacks.onRestart = () => {
      if (
        this.state === STATE.PLAYING ||
        this.state === STATE.COUNTDOWN ||
        this.state === STATE.PAUSED ||
        this.state === STATE.LEVEL_COMPLETE
      ) {
        this.restartLevel();
      }
    };
    this.input.callbacks.onAnyInteract = () => this.audio.ensureContext();

    // Browser lifecycle
    this._onResize = this._handleResize.bind(this);
    this._onVisibility = this._handleVisibility.bind(this);
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibility);

    this.cg.onSettingsChange = (s) => {
      if (typeof s?.muteAudio === 'boolean') this.audio.setPortalMuted(s.muteAudio);
    };

    // Expose debug hook only in development builds
    if (import.meta.env.DEV) {
      window.__WOBBLE_LAB__ = this;
    }
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.92);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
    this.sunLight.position.set(16, 30, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 140;
    const d = 42;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.45);
    this.fillLight.position.set(-18, 12, -22);
    this.scene.add(this.fillLight);
  }

  async init() {
    this.ui.setLoadingProgress(25);
    this.cg.loadingStart();
    await this.cg.init();
    this.ui.setLoadingProgress(65);

    // Load Level 1 as a lively animated background for the main menu!
    this.levels.loadLevel(1);
    this.ui.setLoadingProgress(100);

    await new Promise((r) => setTimeout(r, 240));
    this.cg.loadingStop();
    this.goToMenu();

    this.lastFrameTime = performance.now();
    this._loop(this.lastFrameTime);
  }

  applySettings() {
    const s = this.save.getSettings();
    this.renderer.shadowMap.enabled = s.shadows;
    this.sunLight.castShadow = s.shadows;
    this.camCtrl.setSensitivity(s.cameraSensitivity);
    this.audio.setMusicVolume(s.musicVolume);
    this.audio.setSfxVolume(s.sfxVolume);
    this.audio.setMuted(s.muted);
    this.ui.updateTouchVisibility();
  }

  goToMenu() {
    this.cg.gameplayStop();
    this.state = STATE.MENU;
    this.audio.setPaused(false);
    this.audio.setMusicMood('menu');
    // Ensure a bright scenic room runs behind the menu
    if (!this.levels.currentLevel || this.levels.currentLevel.id !== 1) {
      this.levels.loadLevel(1);
    }
    this.player.position.set(0, 0.62, 0);
    this.player.velocity.set(0, 0, 0);
    this.camCtrl.setMode('menu');
    this.ui.showScreen('menu');
  }

  openLevelSelect() {
    this.cg.gameplayStop();
    this.state = STATE.LEVEL_SELECT;
    this.ui.renderLevelGrid(this.levels.getAllLevels());
    this.ui.showScreen('level-select');
  }

  openCharacters() {
    this.cg.gameplayStop();
    this.state = STATE.CHARACTERS;
    if (!this.levels.currentLevel || this.levels.currentLevel.id !== 1) {
      this.levels.loadLevel(1);
    }
    this.player.position.set(0, 0.62, 0);
    this.player.velocity.set(0, 0, 0);
    this.camCtrl.setMode('character');
    this.ui.renderSkinList();
    this.ui.showScreen('character');
  }

  openSettings(from = 'menu') {
    this.settingsReturnTo = from;
    this.state = STATE.SETTINGS;
    this.ui.showScreen('settings');
  }

  closeSettings() {
    if (this.settingsReturnTo === 'pause' && this.levels.currentLevel) {
      this.state = STATE.PAUSED;
      this.ui.showPause(this.levels.currentLevel);
    } else {
      this.goToMenu();
    }
  }

  startLevel(levelId) {
    const def = this.levels.loadLevel(levelId);
    this.challenge.prepare(def);
    this.input.resetTransient();
    this.audio.setPaused(false);
    this.audio.setMusicMood(def.mood || 'play');
    this.camCtrl.setMode('intro', new THREE.Vector3(...def.finish.pos));
    this.ui.prepareHUD(def);
    this.ui.showScreen('hud');
    this.state = STATE.COUNTDOWN;
    this.cg.gameplayStop();
  }

  restartLevel() {
    if (!this.levels.currentLevel) return;
    const def = this.levels.restartCurrent();
    this.challenge.prepare(def);
    this.input.resetTransient();
    this.audio.setPaused(false);
    this.camCtrl.setMode('intro', new THREE.Vector3(...def.finish.pos));
    this.ui.prepareHUD(def);
    this.ui.showScreen('hud');
    this.state = STATE.COUNTDOWN;
    this.cg.gameplayStop();
  }

  nextLevel() {
    if (!this.levels.currentLevel) return this.goToMenu();
    const nextId = this.levels.currentLevel.id + 1;
    if (nextId <= this.levels.getLevelCount()) {
      this.startLevel(nextId);
    } else {
      this.openLevelSelect();
    }
  }

  pauseGame() {
    if (this.state !== STATE.PLAYING && this.state !== STATE.COUNTDOWN) return;
    this.state = STATE.PAUSED;
    this.audio.setPaused(true);
    this.cg.gameplayStop();
    this.ui.showPause(this.levels.currentLevel);
  }

  resumeGame() {
    if (this.state !== STATE.PAUSED) return;
    this.audio.setPaused(false);
    this.ui.showScreen('hud');
    this.state = this.challenge.active ? STATE.PLAYING : STATE.COUNTDOWN;
    if (this.state === STATE.PLAYING) this.cg.gameplayStart();
  }

  _completeLevel() {
    if (this.state === STATE.LEVEL_COMPLETE) return;
    this.state = STATE.LEVEL_COMPLETE;
    this.challenge.stop();
    this.cg.gameplayStop();

    const def = this.levels.currentLevel;
    const timeSec = this.challenge.elapsedTime;
    const stars = this.score.calculateStars(def, timeSec);
    const { isNewBest, isFirstClear } = this.save.recordLevelComplete(
      def.id,
      timeSec,
      stars,
      this.challenge.coinsCollected,
      this.levels.getLevelCount()
    );
    const reward = this.score.calculateRewardCoins(
      this.challenge.coinsCollected,
      stars,
      isFirstClear
    );
    this.save.addCoins(reward);

    this.player.celebrate();
    this.particles.emitConfetti(this.player.position, 44);
    this.audio.playVictory();
    this.camCtrl.setMode('victory');

    if (def.id === this.levels.getLevelCount() || stars === 3) {
      this.cg.happytime();
    }

    const bestTime = this.save.getLevelStat(def.id).bestTime;
    this.ui.showResults({
      levelDef: def,
      timeSec,
      bestTime,
      stars,
      coins: this.challenge.coinsCollected,
      totalCoins: this.challenge.totalCoins,
      reward,
      isNewBest,
      hasNext: def.id < this.levels.getLevelCount()
    });
  }

  _handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _handleVisibility() {
    if (document.hidden) {
      this.audio.setPaused(true);
      if (this.state === STATE.PLAYING || this.state === STATE.COUNTDOWN) {
        this.pauseGame();
      }
    } else if (this.state !== STATE.PAUSED && !(this.state === STATE.SETTINGS && this.settingsReturnTo === 'pause')) {
      this.audio.setPaused(false);
    }
  }

  _updateSunTarget() {
    // Keep shadow frustum centered near player so shadows stay crisp across long levels
    this.sunLight.position.set(
      this.player.position.x + 14,
      this.player.position.y + 28,
      this.player.position.z + 12
    );
    this.sunLight.target.position.copy(this.player.position);
  }

  _loop(now) {
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    const isPausedOrPauseSettings =
      this.state === STATE.PAUSED || (this.state === STATE.SETTINGS && this.settingsReturnTo === 'pause');

    if (!isPausedOrPauseSettings) {
      this.totalTime += dt;
      this.environment.update(dt, this.totalTime);
      this.particles.update(dt, this.totalTime);
    }

    const levelDef = this.levels.currentLevel;

    if (
      this.state === STATE.MENU ||
      this.state === STATE.LEVEL_SELECT ||
      (this.state === STATE.SETTINGS && this.settingsReturnTo !== 'pause')
    ) {
      this.obstacles.update(dt, this.player, false);
      this.player.updatePreview(dt);
      this.camCtrl.update(dt, this.player.position, this.player.velocity);
    } else if (this.state === STATE.CHARACTERS) {
      this.obstacles.update(dt, this.player, false);
      this.player.updatePreview(dt);
      this.camCtrl.update(dt, this.player.position, this.player.velocity);
    } else if (this.state === STATE.COUNTDOWN) {
      this.obstacles.update(dt, this.player, false);
      this.player.update(dt, this.input, this.obstacles.platforms, false, false);
      const cd = this.challenge.updateCountdown(dt);
      if (cd.tick === 'GO') {
        this.audio.playCountdown(true);
        this.ui.showCountdown('GO!');
        this.state = STATE.PLAYING;
        this.camCtrl.setMode('play');
        this.cg.gameplayStart();
      } else if (cd.tick) {
        this.audio.playCountdown(false);
        this.ui.showCountdown(cd.tick);
      }
      this.camCtrl.update(dt, this.player.position, this.player.velocity, levelDef?.finish?.pos ? new THREE.Vector3(...levelDef.finish.pos) : null);
    } else if (this.state === STATE.PLAYING) {
      this.challenge.updateRun(dt);
      this.player.update(dt, this.input, this.obstacles.platforms, true, false);
      const ev = this.obstacles.update(dt, this.player, true);

      if (ev.coinsCollected > 0) {
        this.challenge.addCoins(ev.coinsCollected);
      }
      if (ev.checkpointHit) {
        this.player.setSpawnPoint(ev.checkpointHit);
        this.ui.showToast('✅ CHECKPOINT!');
      }
      if (ev.knockedBack) {
        this.camCtrl.addShake(0.45);
      }
      if (ev.finishReached) {
        this._completeLevel();
      }

      // Fall detection & automatic respawn
      if (this.player.position.y < (levelDef?.fallY ?? -12)) {
        this.challenge.recordFall();
        this.audio.playFail();
        this.camCtrl.addShake(0.35);
        this.player.respawn();
        this.ui.showToast('💦 OOPS! TRY AGAIN!');
      }

      this.ui.updateHUD(
        this.challenge.elapsedTime,
        this.challenge.coinsCollected,
        this.challenge.totalCoins
      );
      this.camCtrl.update(dt, this.player.position, this.player.velocity);
    } else if (this.state === STATE.LEVEL_COMPLETE) {
      this.obstacles.update(dt, this.player, false);
      this.player.update(dt, this.input, this.obstacles.platforms, false, true);
      this.camCtrl.update(dt, this.player.position, this.player.velocity);
    }

    this._updateSunTarget();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
    this.input.dispose();
    this.audio.dispose();
    this.levels.dispose();
    this.obstacles.dispose();
    this.particles.dispose();
    this.textures.dispose();
    this.renderer.dispose();
  }
}
