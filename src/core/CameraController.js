/**
 * CameraController — Smooth third-person follow camera with look-ahead,
 * gentle impact shake, menu scenic orbit, and character preview mode.
 */

import * as THREE from 'three';

export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.currentPos = new THREE.Vector3(0, 10, 14);
    this.currentLook = new THREE.Vector3(0, 1, 0);
    this.desiredPos = new THREE.Vector3();
    this.desiredLook = new THREE.Vector3();

    this.mode = 'menu'; // 'menu' | 'play' | 'character' | 'victory' | 'intro'
    this.time = 0;
    this.shake = 0;
    this.sensitivity = 1.0;

    // Gameplay offset relative to player
    this.offset = new THREE.Vector3(0, 7.6, 12.2);
    this.lookAhead = new THREE.Vector3(0, 1.4, -3.5);
    this.snapPending = true;
    this.customAnchor = new THREE.Vector3(0, 1, 0);
  }

  setMode(mode, anchor = null) {
    this.mode = mode;
    if (anchor) this.customAnchor.copy(anchor);
    if (mode === 'play' || mode === 'intro') {
      this.snapPending = true;
    }
  }

  setSensitivity(val) {
    this.sensitivity = Math.max(0.5, Math.min(2.0, val));
  }

  addShake(amount) {
    this.shake = Math.min(0.85, Math.max(this.shake, amount));
  }

  snapToPlayer(playerPos) {
    this.currentPos.set(
      playerPos.x + this.offset.x,
      playerPos.y + this.offset.y,
      playerPos.z + this.offset.z
    );
    this.currentLook.set(
      playerPos.x + this.lookAhead.x,
      playerPos.y + this.lookAhead.y,
      playerPos.z + this.lookAhead.z
    );
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
    this.snapPending = false;
  }

  update(dt, playerPos, playerVel, finishPos = null) {
    this.time += dt;

    if (this.mode === 'menu') {
      const r = 13.5;
      const angle = this.time * 0.24;
      this.desiredPos.set(
        Math.sin(angle) * r,
        5.8 + Math.sin(this.time * 0.5) * 0.8,
        -4 + Math.cos(angle) * r
      );
      this.desiredLook.set(0, 1.35, -3);
      const t = 1 - Math.exp(-3.0 * dt);
      this.currentPos.lerp(this.desiredPos, t);
      this.currentLook.lerp(this.desiredLook, t);
    } else if (this.mode === 'character') {
      this.desiredPos.set(
        playerPos.x + 1.8,
        playerPos.y + 1.85,
        playerPos.z + 5.1
      );
      this.desiredLook.set(
        playerPos.x - 0.5,
        playerPos.y + 1.05,
        playerPos.z
      );
      const t = 1 - Math.exp(-6.0 * dt);
      this.currentPos.lerp(this.desiredPos, t);
      this.currentLook.lerp(this.desiredLook, t);
    } else if (this.mode === 'victory') {
      const angle = this.time * 0.85;
      this.desiredPos.set(
        playerPos.x + Math.sin(angle) * 7.8,
        playerPos.y + 4.4,
        playerPos.z + Math.cos(angle) * 7.8
      );
      this.desiredLook.set(playerPos.x, playerPos.y + 1.2, playerPos.z);
      const t = 1 - Math.exp(-4.0 * dt);
      this.currentPos.lerp(this.desiredPos, t);
      this.currentLook.lerp(this.desiredLook, t);
    } else if (this.mode === 'intro' && finishPos) {
      // Gentle countdown framing behind player looking toward course
      this.desiredPos.set(playerPos.x, playerPos.y + 8.6, playerPos.z + 13.8);
      this.desiredLook.set(
        playerPos.x + (finishPos.x - playerPos.x) * 0.14,
        playerPos.y + 1.6,
        playerPos.z - 8
      );
      if (this.snapPending) {
        this.currentPos.copy(this.desiredPos);
        this.currentLook.copy(this.desiredLook);
        this.snapPending = false;
      } else {
        const t = 1 - Math.exp(-4.0 * dt);
        this.currentPos.lerp(this.desiredPos, t);
        this.currentLook.lerp(this.desiredLook, t);
      }
    } else {
      // Smooth third-person play camera
      const swayX = (playerVel?.x || 0) * 0.12 * this.sensitivity;
      const swayZ = (playerVel?.z || 0) * 0.08 * this.sensitivity;
      // Don't plunge too steeply when player falls off the world
      const camAnchorY = Math.max(-2.5, playerPos.y);

      this.desiredPos.set(
        playerPos.x + this.offset.x + swayX,
        camAnchorY + this.offset.y,
        playerPos.z + this.offset.z + swayZ * 0.4
      );
      this.desiredLook.set(
        playerPos.x + swayX * 1.15,
        Math.max(-3.5, playerPos.y) + this.lookAhead.y,
        playerPos.z + this.lookAhead.z
      );

      if (this.snapPending) {
        this.currentPos.copy(this.desiredPos);
        this.currentLook.copy(this.desiredLook);
        this.snapPending = false;
      } else {
        const posLerp = 1 - Math.exp(-(6.8 * Math.min(1.4, this.sensitivity)) * dt);
        const lookLerp = 1 - Math.exp(-10.5 * dt);
        this.currentPos.lerp(this.desiredPos, posLerp);
        this.currentLook.lerp(this.desiredLook, lookLerp);
      }
    }

    // Subtle damped trauma shake (never excessive)
    let sx = 0, sy = 0;
    if (this.shake > 0.001) {
      sx = (Math.random() * 2 - 1) * this.shake * 0.42;
      sy = (Math.random() * 2 - 1) * this.shake * 0.34;
      this.shake = Math.max(0, this.shake - dt * 2.4);
    }

    this.camera.position.set(
      this.currentPos.x + sx,
      this.currentPos.y + sy,
      this.currentPos.z
    );
    this.camera.lookAt(this.currentLook);
  }
}
