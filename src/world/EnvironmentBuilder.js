/**
 * EnvironmentBuilder — Creates a vibrant, stylized futuristic laboratory chamber around each level.
 * Each level's theme sets sky gradients, fog, ambient/directional lighting, floating rings,
 * giant glass lab pillars, glowing beacons, and themed decorative props.
 */

import * as THREE from 'three';

export class EnvironmentBuilder {
  constructor(scene, textures) {
    this.scene = scene;
    this.textures = textures;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.animatedProps = [];
    this.skyMesh = null;
  }

  build(theme, courseLength = 70) {
    this.clear();

    // Fog & background (crisp, vivid laboratory depth without washing out platforms)
    this.scene.fog = new THREE.FogExp2(theme.fogColor, (theme.fogDensity || 0.0072) * 0.58);
    this.scene.background = new THREE.Color(theme.skyMid);

    // Stylized gradient sky dome
    const skyGeo = new THREE.SphereGeometry(180, 24, 16);
    const skyTex = this.textures.skyGradient(theme.skyTop, theme.skyMid, theme.skyBottom);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.group.add(this.skyMesh);

    const midZ = -courseLength * 0.45;

    // Giant futuristic floating lab rings framing the arena
    const ringMatA = new THREE.MeshStandardMaterial({
      color: theme.ringColor,
      emissive: theme.ringColor,
      emissiveIntensity: 0.25,
      roughness: 0.3,
      metalness: 0.5
    });
    const ringMatB = new THREE.MeshStandardMaterial({
      color: theme.accent,
      emissive: theme.accent,
      emissiveIntensity: 0.38,
      roughness: 0.25,
      metalness: 0.4
    });

    for (let i = 0; i < 4; i++) {
      const radius = 38 + (i % 2) * 14;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.48 + (i % 2) * 0.16, 10, 48),
        i % 2 === 0 ? ringMatA : ringMatB
      );
      ring.position.set(0, -1 + (i % 2) * 5, midZ - i * 16 + 22);
      ring.rotation.x = Math.PI * 0.5 + (i % 2 === 0 ? 0.14 : -0.18);
      ring.rotation.y = i * 0.35;
      this.group.add(ring);
      this.animatedProps.push({ mesh: ring, type: 'ring', speed: (i % 2 === 0 ? 1 : -1) * (0.08 + i * 0.025) });
    }

    // Background futuristic lab towers & glowing cryo-capsules
    const pillarMat = new THREE.MeshStandardMaterial({
      color: theme.pillarColor,
      roughness: 0.55,
      metalness: 0.2
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: theme.accent,
      emissive: theme.accent,
      emissiveIntensity: 0.55,
      roughness: 0.2
    });
    const towerGeo = new THREE.CylinderGeometry(1.8, 2.8, 48, 8);
    const bandGeo = new THREE.TorusGeometry(2.6, 0.26, 8, 16);

    const sideCount = 5;
    for (let i = 0; i < sideCount; i++) {
      const zPos = 8 - i * (courseLength / (sideCount - 1) + 5);
      [-1, 1].forEach((side) => {
        const xPos = side * (22 + (i % 2) * 8);
        const tower = new THREE.Mesh(towerGeo, pillarMat);
        tower.position.set(xPos, -18 + (i % 2) * 6, zPos);
        this.group.add(tower);

        const band = new THREE.Mesh(bandGeo, capMat);
        band.rotation.x = Math.PI / 2;
        band.position.set(xPos, 4 + (i % 2) * 4, zPos);
        this.group.add(band);

        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), capMat);
        orb.position.set(xPos, 8 + (i % 2) * 4, zPos);
        this.group.add(orb);
        this.animatedProps.push({
          mesh: orb,
          type: 'bob',
          baseY: orb.position.y,
          speed: 1.4 + i * 0.2,
          phase: i * 1.1 + side
        });
      });
    }

    // Floating holographic diamond cubes drifting far away
    const cubeMat = new THREE.MeshStandardMaterial({
      color: theme.accentAlt || theme.accent,
      roughness: 0.3,
      metalness: 0.3,
      transparent: true,
      opacity: 0.65
    });
    for (let i = 0; i < 14; i++) {
      const size = 1.2 + Math.random() * 2.2;
      const cube = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), cubeMat);
      const side = i % 2 === 0 ? -1 : 1;
      cube.position.set(
        side * (16 + Math.random() * 24),
        Math.random() * 18 - 4,
        12 - Math.random() * (courseLength + 26)
      );
      cube.rotation.set(Math.random(), Math.random(), Math.random());
      this.group.add(cube);
      this.animatedProps.push({
        mesh: cube,
        type: 'float',
        baseY: cube.position.y,
        speed: 0.4 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Lower hazard plane (stylized bright energy sea or lava floor far beneath platforms)
    const seaColor = theme.voidPlaneColor || theme.skyBottom;
    const seaGeo = new THREE.PlaneGeometry(280, 280);
    seaGeo.rotateX(-Math.PI / 2);
    const seaMat = new THREE.MeshStandardMaterial({
      color: seaColor,
      emissive: theme.voidEmissive || 0x000000,
      emissiveIntensity: theme.voidEmissive ? 0.55 : 0,
      roughness: 0.5,
      metalness: 0.1,
      transparent: true,
      opacity: theme.voidOpacity ?? 0.72
    });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.position.set(0, -14, midZ);
    this.group.add(sea);
  }

  update(dt, time) {
    for (let i = 0; i < this.animatedProps.length; i++) {
      const p = this.animatedProps[i];
      if (p.type === 'ring') {
        p.mesh.rotation.z += p.speed * dt;
      } else if (p.type === 'bob') {
        p.mesh.position.y = p.baseY + Math.sin(time * p.speed + p.phase) * 1.1;
        p.mesh.rotation.y += dt * 0.9;
      } else if (p.type === 'float') {
        p.mesh.position.y = p.baseY + Math.sin(time * p.speed + p.phase) * 1.4;
        p.mesh.rotation.x += dt * 0.25;
        p.mesh.rotation.y += dt * 0.35;
      }
    }
  }

  clear() {
    while (this.group.children.length > 0) {
      const obj = this.group.children[0];
      this.group.remove(obj);
      obj.traverse((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
          else node.material.dispose();
        }
      });
    }
    this.animatedProps = [];
    this.skyMesh = null;
  }

  dispose() {
    this.clear();
  }
}
