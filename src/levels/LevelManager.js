/**
 * LevelManager — Loads, resets, and disposes level environments & obstacles cleanly.
 */

import { LEVELS } from './levelDefinitions.js';

export class LevelManager {
  constructor(environment, obstacles, particles, player) {
    this.environment = environment;
    this.obstacles = obstacles;
    this.particles = particles;
    this.player = player;
    this.currentLevel = null;
  }

  getAllLevels() {
    return LEVELS;
  }

  getLevelCount() {
    return LEVELS.length;
  }

  getLevelById(id) {
    return LEVELS.find((l) => l.id === id) || LEVELS[0];
  }

  loadLevel(id) {
    const def = this.getLevelById(id);
    this.currentLevel = def;
    this.particles.clear();
    this.environment.build(def.theme, def.courseLength || 70);
    this.obstacles.buildLevel(def);
    this.particles.setAmbientColor(def.theme.accent);
    this.player.setSpawnPoint({ x: def.spawn[0], y: def.spawn[1], z: def.spawn[2] });
    this.player.respawn();
    return def;
  }

  restartCurrent() {
    if (!this.currentLevel) return null;
    this.obstacles.resetDynamicState();
    this.particles.clear();
    this.player.setSpawnPoint({
      x: this.currentLevel.spawn[0],
      y: this.currentLevel.spawn[1],
      z: this.currentLevel.spawn[2]
    });
    this.player.respawn();
    return this.currentLevel;
  }

  dispose() {
    this.environment.clear();
    this.obstacles.clear();
  }
}
