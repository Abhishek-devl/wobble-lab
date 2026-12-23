/**
 * PlayerController — Cute, hilarious, wobbly 3D lab test subject with:
 * - 4 distinct stylized skins (1 starter + 3 unlockable)
 * - Expressive blinking goggle eyes that react to jumping/falling/bonks
 * - Spring-physics antenna orb
 * - Squash & stretch on jump/land
 * - Funny wobble reactions & dizzy stars when hit
 * - Responsive movement with ice sliding, coyote time, and jump buffering
 */

import * as THREE from 'three';
import { PHYSICS } from '../core/PhysicsController.js';

export const SKINS = [
  {
    id: 'mint',
    name: 'Lab Mint',
    cost: 0,
    desc: 'Classic wobbly test subject #01.',
    swatch: '#2dd4bf',
    bodyColor: 0x2dd4bf,
    bellyColor: 0xccfbf1,
    limbColor: 0x0f766e,
    collarColor: 0xffffff,
    visorColor: 0x0f172a,
    orbColor: 0xfde047,
    emissive: 0x042f2e,
    metalness: 0.08,
    roughness: 0.32,
    accessory: 'antenna'
  },
  {
    id: 'hazard',
    name: 'Hazard Bot',
    cost: 80,
    desc: 'Built for giant hammer collisions.',
    swatch: '#facc15',
    bodyColor: 0xfacc15,
    bellyColor: 0xfef9c3,
    limbColor: 0x1e293b,
    collarColor: 0xf97316,
    visorColor: 0x0f172a,
    orbColor: 0x38bdf8,
    emissive: 0x422006,
    metalness: 0.25,
    roughness: 0.28,
    accessory: 'helmet'
  },
  {
    id: 'plasma',
    name: 'Plasma Violet',
    cost: 180,
    desc: 'Charged with unstable bounce energy.',
    swatch: '#a855f7',
    bodyColor: 0xa855f7,
    bellyColor: 0xf3e8ff,
    limbColor: 0x4c1d95,
    collarColor: 0x22d3ee,
    visorColor: 0x1e1b4b,
    orbColor: 0xf472b6,
    emissive: 0x2e1065,
    metalness: 0.32,
    roughness: 0.24,
    accessory: 'halo'
  },
  {
    id: 'golden',
    name: 'Golden Spec',
    cost: 320,
    desc: 'Champion edition. Extra shiny wobble!',
    swatch: '#f59e0b',
    bodyColor: 0xfbbf24,
    bellyColor: 0xfffbeb,
    limbColor: 0x92400e,
    collarColor: 0xef4444,
    visorColor: 0x1e293b,
    orbColor: 0x67e8f9,
    emissive: 0x451a03,
    metalness: 0.72,
    roughness: 0.18,
    accessory: 'crown'
  }
];

export function getSkinById(id) {
  return SKINS.find((s) => s.id === id) || SKINS[0];
}

export class PlayerController {
  constructor(scene, physics, particles, audio) {
    this.scene = scene;
    this.physics = physics;
    this.particles = particles;
    this.audio = audio;

    this.root = new THREE.Group();
    this.visual = new THREE.Group();
    this.root.add(this.visual);
    this.scene.add(this.root);

    this.position = this.root.position;
    this.velocity = new THREE.Vector3();
    this.grounded = false;
    this.groundPlatform = null;

    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.hitCooldown = 0;
    this.stunTimer = 0;
    this.wobbleAmp = 0;
    this.wobbleTime = 0;
    this.runCycle = 0;
    this.facingAngle = Math.PI; // Facing -Z (away from camera)
    this.squash = new THREE.Vector3(1, 1, 1);
    this.targetSquash = new THREE.Vector3(1, 1, 1);
    this.blinkTimer = 2.6;
    this.isBlinking = false;
    this.expression = 'happy'; // 'happy' | 'shock' | 'dizzy' | 'win'
    this.expressionTimer = 0;
    this.skinId = 'mint';
    this.spawnPoint = new THREE.Vector3(0, 2, 0);

    // Build initial character geometry
    this._buildMesh(getSkinById('mint'));
    this.shadowBlob = this._createBlobShadow();
    this.scene.add(this.shadowBlob);
  }

  _createBlobShadow() {
    const geo = new THREE.CircleGeometry(0.62, 18);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    const m = new THREE.Mesh(geo, mat);
    return m;
  }

  _buildMesh(skin) {
    while (this.visual.children.length > 0) {
      const child = this.visual.children[0];
      this.visual.remove(child);
      child.traverse((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
          else node.material.dispose();
        }
      });
    }

    const bodyMat = new THREE.MeshStandardMaterial({
      color: skin.bodyColor,
      emissive: skin.emissive,
      emissiveIntensity: 0.22,
      roughness: skin.roughness,
      metalness: skin.metalness
    });
    const bellyMat = new THREE.MeshStandardMaterial({
      color: skin.bellyColor,
      roughness: 0.45,
      metalness: 0.05
    });
    const limbMat = new THREE.MeshStandardMaterial({
      color: skin.limbColor,
      roughness: 0.4,
      metalness: 0.15
    });
    const collarMat = new THREE.MeshStandardMaterial({
      color: skin.collarColor,
      roughness: 0.35,
      metalness: 0.2
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: skin.visorColor,
      roughness: 0.15,
      metalness: 0.55
    });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const orbMat = new THREE.MeshStandardMaterial({
      color: skin.orbColor,
      emissive: skin.orbColor,
      emissiveIntensity: 0.65,
      roughness: 0.2
    });

    // Main rounded jelly body (capsule)
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.58, 12, 20), bodyMat);
    body.position.y = 0.84;
    body.castShadow = true;
    body.receiveShadow = true;
    this.visual.add(body);

    // Cute belly patch
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), bellyMat);
    belly.scale.set(0.9, 1.15, 0.55);
    belly.position.set(0, 0.72, 0.28);
    this.visual.add(belly);

    // Lab collar ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.075, 10, 22), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.46;
    collar.castShadow = true;
    this.visual.add(collar);

    // Lab backpack capsule (so player looks awesome from behind!)
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.24), collarMat);
    pack.position.set(0, 0.84, -0.44);
    pack.castShadow = true;
    this.visual.add(pack);
    const packLight = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12), orbMat);
    packLight.rotation.x = Math.PI / 2;
    packLight.position.set(0, 0.88, -0.56);
    this.visual.add(packLight);

    // Goggle visor frame (on +Z front face)
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.31, 0.22), visorMat);
    visor.position.set(0, 1.07, 0.38);
    this.visual.add(visor);
    // Side goggle caps
    const sideL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), collarMat);
    sideL.rotation.z = Math.PI / 2;
    sideL.position.set(-0.36, 1.07, 0.34);
    const sideR = sideL.clone();
    sideR.position.x = 0.36;
    this.visual.add(sideL, sideR);

    // Eyes
    this.leftEyeGroup = new THREE.Group();
    this.leftEyeGroup.position.set(-0.17, 1.07, 0.49);
    const eyeGeo = new THREE.SphereGeometry(0.105, 12, 10);
    const pupilGeo = new THREE.SphereGeometry(0.052, 10, 8);
    const eyeL = new THREE.Mesh(eyeGeo, whiteMat);
    const pupilL = new THREE.Mesh(pupilGeo, pupilMat);
    pupilL.position.z = 0.068;
    this.leftEyeGroup.add(eyeL, pupilL);

    this.rightEyeGroup = new THREE.Group();
    this.rightEyeGroup.position.set(0.17, 1.07, 0.49);
    const eyeR = new THREE.Mesh(eyeGeo, whiteMat);
    const pupilR = new THREE.Mesh(pupilGeo, pupilMat);
    pupilR.position.z = 0.068;
    this.rightEyeGroup.add(eyeR, pupilR);
    this.visual.add(this.leftEyeGroup, this.rightEyeGroup);

    // Rosy cheeks
    const cheekGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.65 });
    const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
    cheekL.scale.set(1.2, 0.7, 0.5);
    cheekL.position.set(-0.29, 0.90, 0.41);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.29;
    this.visual.add(cheekL, cheekR);

    // Bouncy Arms
    const armGeo = new THREE.CapsuleGeometry(0.105, 0.26, 6, 10);
    this.leftArm = new THREE.Mesh(armGeo, limbMat);
    this.leftArm.position.set(-0.56, 0.78, 0);
    this.leftArm.rotation.z = 0.35;
    this.leftArm.castShadow = true;
    this.rightArm = new THREE.Mesh(armGeo, limbMat);
    this.rightArm.position.set(0.56, 0.78, 0);
    this.rightArm.rotation.z = -0.35;
    this.rightArm.castShadow = true;
    this.visual.add(this.leftArm, this.rightArm);

    // Rubbery Feet
    const footGeo = new THREE.SphereGeometry(0.16, 10, 8);
    this.leftFoot = new THREE.Mesh(footGeo, limbMat);
    this.leftFoot.scale.set(0.9, 0.65, 1.35);
    this.leftFoot.position.set(-0.20, 0.14, 0.04);
    this.leftFoot.castShadow = true;
    this.rightFoot = new THREE.Mesh(footGeo, limbMat);
    this.rightFoot.scale.set(0.9, 0.65, 1.35);
    this.rightFoot.position.set(0.20, 0.14, 0.04);
    this.rightFoot.castShadow = true;
    this.visual.add(this.leftFoot, this.rightFoot);

    // Skin-specific top accessory
    this.antennaGroup = new THREE.Group();
    this.antennaGroup.position.set(0, 1.54, 0);
    if (skin.accessory === 'crown') {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.18, 6), orbMat);
      band.position.y = 0.08;
      this.antennaGroup.add(band);
      for (let i = 0; i < 4; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 4), orbMat);
        const a = (i / 4) * Math.PI * 2;
        spike.position.set(Math.cos(a) * 0.18, 0.23, Math.sin(a) * 0.18);
        this.antennaGroup.add(spike);
      }
    } else if (skin.accessory === 'halo') {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.048, 8, 24), orbMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.22;
      this.antennaGroup.add(halo);
    } else if (skin.accessory === 'helmet') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), collarMat);
      cap.position.y = -0.14;
      this.antennaGroup.add(cap);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), orbMat);
      beacon.position.y = 0.25;
      this.antennaGroup.add(beacon);
    } else {
      // Classic bouncy lab antenna
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.34, 8), collarMat);
      stalk.position.y = 0.14;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), orbMat);
      orb.position.y = 0.34;
      this.antennaGroup.add(stalk, orb);
    }
    this.visual.add(this.antennaGroup);

    // Dizzy stars ring (visible on bonk!)
    this.dizzyGroup = new THREE.Group();
    this.dizzyGroup.position.set(0, 1.88, 0);
    this.dizzyGroup.visible = false;
    const starGeo = new THREE.OctahedronGeometry(0.11, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    for (let i = 0; i < 4; i++) {
      const st = new THREE.Mesh(starGeo, starMat);
      const a = (i / 4) * Math.PI * 2;
      st.position.set(Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52);
      this.dizzyGroup.add(st);
    }
    this.visual.add(this.dizzyGroup);
  }

  setSkin(skinId) {
    if (this.skinId === skinId) return;
    this.skinId = skinId;
    this._buildMesh(getSkinById(skinId));
  }

  setSpawnPoint(pos) {
    this.spawnPoint.set(pos.x, pos.y, pos.z);
  }

  respawn() {
    this.position.copy(this.spawnPoint);
    this.velocity.set(0, 0, 0);
    this.grounded = false;
    this.groundPlatform = null;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.hitCooldown = 0.5;
    this.stunTimer = 0;
    this.wobbleAmp = 0.35;
    this.facingAngle = Math.PI;
    this.squash.set(1.25, 0.72, 1.25);
    this.visual.rotation.set(0, this.facingAngle, 0);
    this.dizzyGroup.visible = false;
    this.particles?.emitDustRing(this.position, 0x38bdf8, 1.15);
  }

  applyKnockback(dirX, dirZ, force = 12, upward = 8.2, playLaserSound = false) {
    if (this.hitCooldown > 0) return false;
    this.hitCooldown = 0.65;
    this.stunTimer = 0.28;
    const len = Math.hypot(dirX, dirZ) || 1;
    this.velocity.x = (dirX / len) * force;
    this.velocity.z = (dirZ / len) * force;
    this.velocity.y = Math.max(this.velocity.y, upward);
    this.grounded = false;
    this.groundPlatform = null;
    this.wobbleAmp = 1.0;
    this.expression = 'dizzy';
    this.expressionTimer = 0.9;
    this.squash.set(1.38, 0.66, 1.38);
    this.dizzyGroup.visible = true;

    if (playLaserSound) this.audio?.playLaser();
    else this.audio?.playHit();
    this.particles?.emitHitBurst(this.position);
    return true;
  }

  celebrate() {
    this.expression = 'win';
    this.expressionTimer = 999;
    this.velocity.x *= 0.2;
    this.velocity.z *= 0.2;
    this.velocity.y = 8.5;
    this.squash.set(0.84, 1.24, 0.84);
    this.dizzyGroup.visible = false;
  }

  update(dt, input, platforms, allowControl = true, isVictory = false) {
    this.wobbleTime += dt;
    if (this.hitCooldown > 0) this.hitCooldown -= dt;
    if (this.stunTimer > 0) this.stunTimer -= dt;
    if (this.expressionTimer > 0) {
      this.expressionTimer -= dt;
      if (this.expressionTimer <= 0 && !isVictory) {
        this.expression = 'happy';
        this.dizzyGroup.visible = false;
      }
    }

    const onIce = this.grounded && this.groundPlatform?.type === 'ice';
    const move = allowControl && this.stunTimer <= 0 ? input.getMoveVector() : { x: 0, z: 0 };

    if (allowControl && input.consumeJump()) {
      this.jumpBufferTimer = PHYSICS.JUMP_BUFFER;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Horizontal acceleration & drag
    const maxSpeed = onIce ? PHYSICS.ICE_MAX_SPEED : PHYSICS.MOVE_SPEED;
    const accel = onIce
      ? PHYSICS.ICE_ACCEL
      : this.grounded
      ? PHYSICS.GROUND_ACCEL
      : PHYSICS.AIR_ACCEL;
    const drag = onIce
      ? PHYSICS.ICE_DRAG
      : this.grounded
      ? PHYSICS.GROUND_DRAG
      : PHYSICS.AIR_DRAG;

    const moveMag = Math.hypot(move.x, move.z);
    if (moveMag > 0.05) {
      this.velocity.x += move.x * accel * dt;
      this.velocity.z += move.z * accel * dt;
      const hSpeed = Math.hypot(this.velocity.x, this.velocity.z);
      if (hSpeed > maxSpeed && this.stunTimer <= 0) {
        const s = maxSpeed / hSpeed;
        this.velocity.x *= s;
        this.velocity.z *= s;
      }
    } else {
      // Apply smooth friction drag
      const hSpeed = Math.hypot(this.velocity.x, this.velocity.z);
      if (hSpeed > 0.001) {
        const drop = Math.min(hSpeed, drag * dt);
        const factor = (hSpeed - drop) / hSpeed;
        this.velocity.x *= factor;
        this.velocity.z *= factor;
      }
    }

    // Coyote time & buffered jumping
    if (this.grounded) {
      this.coyoteTimer = PHYSICS.COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (allowControl && this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.velocity.y = PHYSICS.JUMP_VELOCITY;
      this.grounded = false;
      this.groundPlatform = null;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squash.set(0.76, 1.32, 0.76);
      this.audio?.playJump();
      this.particles?.emitDustRing(this.position, 0xffffff, 0.8);
    }

    // Physics resolution
    const res = this.physics.resolvePlatforms(this, platforms, dt);
    this.grounded = res.grounded;
    this.groundPlatform = res.groundPlatform;

    if (res.hitBounce) {
      this.squash.set(0.68, 1.44, 0.68);
      this.wobbleAmp = 0.55;
      this.expression = 'shock';
      this.expressionTimer = 0.45;
      this.audio?.playBounce();
      this.particles?.emitBounceBurst(this.position);
      res.hitBounce.bounceAnim = 1.0;
    } else if (res.landed) {
      const k = Math.min(1, res.impactSpeed / 22);
      this.squash.set(1 + 0.34 * k, 1 - 0.30 * k, 1 + 0.34 * k);
      this.wobbleAmp = Math.max(this.wobbleAmp, 0.25 * k);
      this.audio?.playLand(k);
      this.particles?.emitDustRing(this.position, onIce ? 0xbae6fd : 0xffffff, 0.65 + k * 0.55);
    }

    // Character facing rotation
    const speedXZ = Math.hypot(this.velocity.x, this.velocity.z);
    if (moveMag > 0.1) {
      const targetAngle = Math.atan2(move.x, move.z);
      let diff = targetAngle - this.facingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingAngle += diff * (1 - Math.exp(-13 * dt));
    }

    // Squash & stretch recovery
    this.targetSquash.set(1, 1, 1);
    if (!this.grounded && this.velocity.y > 4) {
      this.targetSquash.set(0.88, 1.15, 0.88);
    } else if (!this.grounded && this.velocity.y < -8) {
      this.targetSquash.set(0.9, 1.12, 0.9);
    }
    this.squash.lerp(this.targetSquash, 1 - Math.exp(-14 * dt));
    this.visual.scale.copy(this.squash);

    // Funny wobble + run cycle animation
    this.wobbleAmp = Math.max(0, this.wobbleAmp - dt * 1.45);
    const wobbleX = Math.sin(this.wobbleTime * 22) * this.wobbleAmp * 0.32;
    const wobbleZ = Math.cos(this.wobbleTime * 19) * this.wobbleAmp * 0.38;

    const tiltForward = this.grounded ? Math.min(0.24, speedXZ * 0.022) : -Math.min(0.18, this.velocity.y * 0.014);
    const runLean = this.grounded && speedXZ > 0.6 ? Math.sin(this.runCycle * 2) * 0.07 : 0;

    if (this.stunTimer > 0) {
      this.visual.rotation.y += dt * 14;
    } else if (isVictory) {
      this.visual.rotation.y = this.facingAngle + Math.sin(this.wobbleTime * 5) * 0.28;
      if (this.grounded) this.velocity.y = 7.4;
    } else {
      this.visual.rotation.y = this.facingAngle;
    }
    this.visual.rotation.x = tiltForward + wobbleX;
    this.visual.rotation.z = runLean + wobbleZ;

    // Limbs animation
    if (this.grounded && speedXZ > 0.4) {
      this.runCycle += dt * (4 + speedXZ * 1.05);
      const s = Math.sin(this.runCycle);
      this.leftFoot.position.z = s * 0.22;
      this.leftFoot.position.y = 0.14 + Math.max(0, s) * 0.14;
      this.rightFoot.position.z = -s * 0.22;
      this.rightFoot.position.y = 0.14 + Math.max(0, -s) * 0.14;
      this.leftArm.rotation.x = -s * 0.65;
      this.rightArm.rotation.x = s * 0.65;
      this.leftArm.rotation.z = 0.35 + Math.abs(s) * 0.15;
      this.rightArm.rotation.z = -0.35 - Math.abs(s) * 0.15;
    } else if (!this.grounded) {
      this.leftArm.rotation.z = 1.15;
      this.rightArm.rotation.z = -1.15;
      this.leftArm.rotation.x = 0.2;
      this.rightArm.rotation.x = 0.2;
      this.leftFoot.position.z = -0.08;
      this.rightFoot.position.z = 0.12;
      this.leftFoot.position.y = 0.10;
      this.rightFoot.position.y = 0.22;
    } else {
      // Gentle idle breathing bob
      const b = Math.sin(this.wobbleTime * 3.8);
      this.leftFoot.position.set(-0.2, 0.14, 0.04);
      this.rightFoot.position.set(0.2, 0.14, 0.04);
      this.leftArm.rotation.set(0, 0, 0.35 + b * 0.08);
      this.rightArm.rotation.set(0, 0, -0.35 - b * 0.08);
    }

    // Antenna spring wobble
    this.antennaGroup.rotation.z = Math.sin(this.wobbleTime * 9.5) * (0.14 + this.wobbleAmp * 0.45);
    this.antennaGroup.rotation.x = -tiltForward * 1.4 + Math.cos(this.wobbleTime * 8) * 0.08;

    // Dizzy stars spin
    if (this.dizzyGroup.visible) {
      this.dizzyGroup.rotation.y += dt * 6.5;
    }

    // Blink & expressions
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.isBlinking = !this.isBlinking;
      this.blinkTimer = this.isBlinking ? 0.12 : 2.1 + Math.random() * 2.5;
    }
    const eyeScaleY = this.isBlinking
      ? 0.15
      : this.expression === 'shock' || this.expression === 'dizzy'
      ? 1.25
      : 1.0;
    this.leftEyeGroup.scale.set(1, eyeScaleY, 1);
    this.rightEyeGroup.scale.set(1, eyeScaleY, 1);

    // Update contact shadow directly beneath player
    this._updateBlobShadow(platforms);

    return res;
  }

  updatePreview(dt) {
    this.wobbleTime += dt;
    this.visual.rotation.y += dt * 0.72;
    const bob = Math.sin(this.wobbleTime * 3.2) * 0.04;
    this.visual.scale.set(1 - bob, 1 + bob, 1 - bob);
    this.visual.rotation.x = 0;
    this.visual.rotation.z = Math.sin(this.wobbleTime * 2.4) * 0.06;
    this.leftArm.rotation.set(0, 0, 0.42 + Math.sin(this.wobbleTime * 3.5) * 0.18);
    this.rightArm.rotation.set(0, 0, -0.42 - Math.sin(this.wobbleTime * 3.5) * 0.18);
    this.antennaGroup.rotation.z = Math.sin(this.wobbleTime * 7) * 0.16;
    this.dizzyGroup.visible = false;
    this.shadowBlob.position.set(this.position.x, this.position.y + 0.03, this.position.z);
    this.shadowBlob.scale.setScalar(1.0);
    this.shadowBlob.material.opacity = 0.25;
  }

  _updateBlobShadow(platforms) {
    let bestY = -999;
    const px = this.position.x;
    const py = this.position.y;
    const pz = this.position.z;

    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (!p.solid || p.active === false || p.fallen) continue;
      const cp = p.currentPos;
      if (p.shape === 'cylinder') {
        const top = cp.y + p.height * 0.5;
        if (top <= py + 0.08 && top > bestY && Math.hypot(px - cp.x, pz - cp.z) <= p.radius + 0.1) {
          bestY = top;
        }
      } else {
        const top = cp.y + p.size.y * 0.5;
        if (
          top <= py + 0.08 &&
          top > bestY &&
          Math.abs(px - cp.x) <= p.size.x * 0.5 + 0.1 &&
          Math.abs(pz - cp.z) <= p.size.z * 0.5 + 0.1
        ) {
          bestY = top;
        }
      }
    }

    if (bestY > -500) {
      const dist = Math.max(0, py - bestY);
      this.shadowBlob.visible = true;
      this.shadowBlob.position.set(px, bestY + 0.04, pz);
      const s = Math.max(0.35, 1.0 - dist * 0.08);
      this.shadowBlob.scale.setScalar(s);
      this.shadowBlob.material.opacity = Math.max(0.06, 0.28 - dist * 0.03);
    } else {
      this.shadowBlob.visible = false;
    }
  }
}
