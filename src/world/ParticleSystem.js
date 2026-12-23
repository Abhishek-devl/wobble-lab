/**
 * ParticleSystem — Lightweight pooled 3D particle effects for crisp game feel:
 * jump puffs, landing dust rings, coin sparkles, bounce rings, wobble hit stars, and confetti.
 */

import * as THREE from 'three';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.maxParticles = 180;

    this.sphereGeo = new THREE.SphereGeometry(0.14, 6, 6);
    this.boxGeo = new THREE.BoxGeometry(0.18, 0.08, 0.24);
    this.ringGeo = new THREE.RingGeometry(0.35, 0.52, 20);
    this.ringGeo.rotateX(-Math.PI / 2);

    this.matCache = new Map();
    this.ambientGroup = new THREE.Group();
    this.scene.add(this.ambientGroup);
    this._createAmbientMotes();
  }

  _getMat(color, opacity = 1) {
    const key = `${color}_${opacity.toFixed(1)}`;
    if (!this.matCache.has(key)) {
      this.matCache.set(
        key,
        new THREE.MeshBasicMaterial({
          color,
          transparent: opacity < 0.99,
          opacity,
          side: THREE.DoubleSide
        })
      );
    }
    return this.matCache.get(key);
  }

  _createAmbientMotes() {
    const count = 42;
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42
    });
    this.motes = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(
        (Math.random() - 0.5) * 65,
        Math.random() * 24 - 2,
        -Math.random() * 85 + 12
      );
      m.userData = {
        baseY: m.position.y,
        speed: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2
      };
      this.ambientGroup.add(m);
      this.motes.push(m);
    }
  }

  setAmbientColor(hex) {
    if (this.motes.length > 0) {
      this.motes[0].material.color.set(hex);
    }
  }

  _spawn({ geo, color, pos, vel, life, scale = 1, gravity = 12, spin = 0, isRing = false }) {
    if (this.particles.length >= this.maxParticles) {
      const old = this.particles.shift();
      this.scene.remove(old.mesh);
      old.mesh.material.dispose();
    }
    const mat = this._getMat(color, isRing ? 0.78 : 1).clone();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.scale.setScalar(scale);
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vel: vel.clone(),
      life,
      maxLife: life,
      scale,
      gravity,
      spin,
      isRing
    });
  }

  emitDustRing(pos, color = 0xffffff, size = 1.0) {
    this._spawn({
      geo: this.ringGeo,
      color,
      pos: new THREE.Vector3(pos.x, pos.y + 0.06, pos.z),
      vel: new THREE.Vector3(0, 0.25, 0),
      life: 0.34,
      scale: 0.55 * size,
      gravity: 0,
      isRing: true
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.8 + Math.random() * 1.6;
      this._spawn({
        geo: this.sphereGeo,
        color,
        pos: new THREE.Vector3(pos.x, pos.y + 0.14, pos.z),
        vel: new THREE.Vector3(Math.cos(a) * spd, 1.3 + Math.random() * 1.2, Math.sin(a) * spd),
        life: 0.32 + Math.random() * 0.14,
        scale: 0.75 * size,
        gravity: 6
      });
    }
  }

  emitCoinBurst(pos) {
    const colors = [0xfde047, 0xfbbf24, 0xffffff];
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 3.0;
      this._spawn({
        geo: this.boxGeo,
        color: colors[i % colors.length],
        pos: pos.clone(),
        vel: new THREE.Vector3(Math.cos(a) * spd, 3.2 + Math.random() * 2.8, Math.sin(a) * spd),
        life: 0.45 + Math.random() * 0.2,
        scale: 0.85,
        gravity: 11,
        spin: 8
      });
    }
  }

  emitHitBurst(pos, color = 0xfef08a) {
    this._spawn({
      geo: this.ringGeo,
      color: 0xf43f5e,
      pos: new THREE.Vector3(pos.x, pos.y + 0.8, pos.z),
      vel: new THREE.Vector3(0, 0, 0),
      life: 0.28,
      scale: 0.85,
      gravity: 0,
      isRing: true
    });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const spd = 3.2 + Math.random() * 2.8;
      this._spawn({
        geo: this.sphereGeo,
        color: i % 2 === 0 ? color : 0xf43f5e,
        pos: new THREE.Vector3(pos.x, pos.y + 0.9, pos.z),
        vel: new THREE.Vector3(Math.cos(a) * spd, 2.5 + Math.random() * 2.4, Math.sin(a) * spd),
        life: 0.42 + Math.random() * 0.16,
        scale: 1.05,
        gravity: 13
      });
    }
  }

  emitBounceBurst(pos) {
    this.emitDustRing(pos, 0xfde047, 1.8);
    this.emitDustRing(new THREE.Vector3(pos.x, pos.y + 0.2, pos.z), 0xfb7185, 1.3);
  }

  emitConfetti(pos, count = 34) {
    const palette = [0x2dd4bf, 0xfb7185, 0xfde047, 0x38bdf8, 0xa78bfa, 0x4ade80];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 6.5;
      this._spawn({
        geo: this.boxGeo,
        color: palette[i % palette.length],
        pos: new THREE.Vector3(pos.x, pos.y + 1.2, pos.z),
        vel: new THREE.Vector3(Math.cos(a) * spd, 6.2 + Math.random() * 6.0, Math.sin(a) * spd),
        life: 1.2 + Math.random() * 0.9,
        scale: 1.15 + Math.random() * 0.5,
        gravity: 9.5,
        spin: 9
      });
    }
  }

  update(dt, time) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const ratio = p.life / p.maxLife;
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);

      if (p.isRing) {
        const s = p.scale * (1 + (1 - ratio) * 2.5);
        p.mesh.scale.setScalar(s);
        p.mesh.material.opacity = ratio * 0.78;
      } else {
        p.mesh.scale.setScalar(p.scale * Math.max(0.05, ratio));
        if (p.spin) {
          p.mesh.rotation.x += p.spin * dt;
          p.mesh.rotation.y += p.spin * 0.7 * dt;
        }
      }
    }

    // Gentle floating lab motes
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.position.y = m.userData.baseY + Math.sin(time * m.userData.speed + m.userData.phase) * 0.85;
      m.rotation.y += dt * 0.4;
    }
  }

  clear() {
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      p.mesh.material.dispose();
    }
    this.particles = [];
  }

  dispose() {
    this.clear();
    this.sphereGeo.dispose();
    this.boxGeo.dispose();
    this.ringGeo.dispose();
    if (this.motes.length > 0) {
      this.motes[0].geometry.dispose();
      this.motes[0].material.dispose();
    }
    this.motes = [];
    this.scene.remove(this.ambientGroup);
    for (const m of this.matCache.values()) m.dispose();
    this.matCache.clear();
  }
}
