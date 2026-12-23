/**
 * ObstacleManager — Builds, animates, resets, and resolves interactions for all platforms,
 * traps, coins, checkpoints, and finish arches in Wobble Lab.
 */

import * as THREE from 'three';

export class ObstacleManager {
  constructor(scene, textures, particles, audio) {
    this.scene = scene;
    this.textures = textures;
    this.particles = particles;
    this.audio = audio;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.platforms = [];
    this.hazards = [];
    this.coins = [];
    this.checkpoints = [];
    this.finish = null;
    this.elapsed = 0;

    // Shared geometries for coins/particles/etc.
    this.coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 18);
    this.coinGeo.rotateX(Math.PI / 2);
    this.coinMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.18
    });
  }

  buildLevel(def) {
    this.clear();
    this.elapsed = 0;
    const theme = def.theme;

    // Build platforms
    for (const p of def.platforms) {
      this._createPlatform(p, theme);
    }

    // Build hazards (hammers, lasers, bumpers, sweepers)
    for (const h of def.hazards || []) {
      this._createHazard(h, theme);
    }

    // Build coins
    for (const c of def.coins || []) {
      this._createCoin(c);
    }

    // Build checkpoints
    for (const cp of def.checkpoints || []) {
      this._createCheckpoint(cp);
    }

    // Build finish arch
    if (def.finish) {
      this._createFinish(def.finish, theme);
    }
  }

  _createPlatform(def, theme) {
    const type = def.type || 'static';
    const shape = def.shape || (type === 'spinner' || type === 'bullseye' || type === 'bounce' ? 'cylinder' : 'box');
    const basePos = new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]);
    const container = new THREE.Group();
    container.position.copy(basePos);

    let mesh;
    let height = def.height || def.size?.[1] || 1.0;
    let size = def.size ? new THREE.Vector3(def.size[0], def.size[1], def.size[2]) : null;
    let radius = def.radius || 2.0;

    if (shape === 'cylinder') {
      const geo = new THREE.CylinderGeometry(radius, radius * 0.96, height, 28);
      let topTex = null;
      let sideColor = theme.trimColor || 0x334155;
      let topColor = 0xffffff;
      let emissive = 0x000000;

      if (type === 'bounce') {
        topTex = this.textures.bouncePad();
        sideColor = 0xf43f5e;
        emissive = 0x4c0519;
      } else if (type === 'spinner') {
        topTex = this.textures.spinnerSurface(theme.spinnerColor || '#84cc16');
        sideColor = 0x1e293b;
      } else if (type === 'bullseye') {
        topTex = this.textures.bullseyePad(theme.bullseyeColor || '#ef4444');
        sideColor = 0x334155;
      } else {
        topTex = this.textures.labTile(theme.tileBase, theme.tileAccent, theme.tileDot, 2, 2);
      }

      const sideMat = new THREE.MeshStandardMaterial({
        color: sideColor,
        roughness: 0.35,
        metalness: 0.25,
        emissive
      });
      const topMat = new THREE.MeshStandardMaterial({
        map: topTex,
        color: topColor,
        roughness: type === 'ice' ? 0.08 : 0.32,
        metalness: type === 'ice' ? 0.15 : 0.1
      });
      mesh = new THREE.Mesh(geo, [sideMat, topMat, sideMat]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      container.add(mesh);

      // Decorative rim ring for cylinders
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(radius + 0.06, 0.12, 8, 28),
        new THREE.MeshStandardMaterial({
          color: type === 'bounce' ? 0xfde047 : theme.accent,
          emissive: type === 'bounce' ? 0xf59e0b : theme.accent,
          emissiveIntensity: 0.28,
          roughness: 0.3,
          metalness: 0.4
        })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = height * 0.5 - 0.1;
      container.add(rim);

      if (type === 'bounce') {
        // Spring coil beneath bounce pad
        const coil = new THREE.Mesh(
          new THREE.CylinderGeometry(radius * 0.55, radius * 0.65, 0.9, 12),
          new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.65, roughness: 0.25 })
        );
        coil.position.y = -height * 0.5 - 0.4;
        container.add(coil);
      }

      // Optional rotating sweeper arms mounted directly on spinner!
      if (type === 'spinner' && def.sweeperArms) {
        const armGroup = new THREE.Group();
        armGroup.position.y = height * 0.5 + 0.72;
        const armCount = def.sweeperArms;
        const armLen = radius * 1.92;
        const barMat = new THREE.MeshStandardMaterial({
          map: this.textures.hazardStripe('#fb7185', '#1e293b', 4, 1),
          roughness: 0.3,
          metalness: 0.2
        });
        for (let i = 0; i < armCount; i++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.56, 0.56), barMat);
          bar.rotation.y = (i / armCount) * Math.PI;
          bar.castShadow = true;
          armGroup.add(bar);
        }
        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(0.62, 0.72, 1.15, 14),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.5 })
        );
        hub.position.y = 0.05;
        armGroup.add(hub);
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 12, 10),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
        );
        cap.position.y = 0.72;
        armGroup.add(cap);
        container.add(armGroup);

        this.hazards.push({
          type: 'spinnerArm',
          parentContainer: container,
          armGroup,
          armCount,
          armHalfLen: armLen * 0.5,
          barRadius: 0.45,
          yOffset: height * 0.5 + 0.72,
          spinSpeed: def.sweeperSpeed || -1.45,
          rotY: 0,
          active: true
        });
      }
    } else {
      const geo = new THREE.BoxGeometry(size.x, size.y, size.z);
      const rx = Math.max(1, Math.round(size.x / 3.5));
      const rz = Math.max(1, Math.round(size.z / 3.5));
      let topMat;
      let sideMat;

      if (type === 'ice') {
        topMat = new THREE.MeshStandardMaterial({
          map: this.textures.iceSurface(rx, rz),
          roughness: 0.06,
          metalness: 0.25,
          transparent: true,
          opacity: 0.94
        });
        sideMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          roughness: 0.15,
          metalness: 0.2
        });
      } else if (type === 'vanish') {
        topMat = new THREE.MeshStandardMaterial({
          map: this.textures.vanishTile(),
          color: 0xffffff,
          roughness: 0.25,
          metalness: 0.1,
          transparent: true,
          opacity: 0.95
        });
        sideMat = new THREE.MeshStandardMaterial({
          color: 0x6366f1,
          roughness: 0.3,
          metalness: 0.2,
          transparent: true,
          opacity: 0.95
        });
      } else if (type === 'bounce') {
        topMat = new THREE.MeshStandardMaterial({
          map: this.textures.bouncePad(),
          roughness: 0.25
        });
        sideMat = new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          roughness: 0.3
        });
      } else if (type === 'moving') {
        topMat = new THREE.MeshStandardMaterial({
          map: this.textures.labTile('#fef9c3', '#f59e0b', '#0f172a', rx, rz),
          roughness: 0.32,
          metalness: 0.15
        });
        sideMat = new THREE.MeshStandardMaterial({
          map: this.textures.hazardStripe('#f59e0b', '#1e293b', rx, 1),
          roughness: 0.4
        });
      } else {
        const useAccent = !!def.accent;
        topMat = new THREE.MeshStandardMaterial({
          map: this.textures.labTile(
            useAccent ? theme.tileAccentBase || theme.tileBase : theme.tileBase,
            theme.tileAccent,
            theme.tileDot,
            rx,
            rz
          ),
          roughness: 0.38,
          metalness: 0.08
        });
        sideMat = new THREE.MeshStandardMaterial({
          color: def.sideColor || theme.trimColor,
          roughness: 0.48,
          metalness: 0.18
        });
      }

      mesh = new THREE.Mesh(geo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      container.add(mesh);

      // Stylized underside base bevel so platforms look substantial & sculpted
      if (type === 'static' || type === 'ice') {
        const under = new THREE.Mesh(
          new THREE.BoxGeometry(size.x * 0.9, size.y * 0.55, size.z * 0.9),
          new THREE.MeshStandardMaterial({
            color: theme.underColor || 0x1e293b,
            roughness: 0.55,
            metalness: 0.25
          })
        );
        under.position.y = -size.y * 0.72;
        container.add(under);
      }

      // Moving platform rail indicator
      if (type === 'moving' && def.moveOffset) {
        const ox = def.moveOffset[0], oy = def.moveOffset[1], oz = def.moveOffset[2];
        const railLen = Math.hypot(ox, oy, oz) * 2;
        const railGeo = new THREE.CylinderGeometry(0.11, 0.11, railLen, 6);
        const railMat = new THREE.MeshBasicMaterial({ color: theme.accent, transparent: true, opacity: 0.42 });
        const rail = new THREE.Mesh(railGeo, railMat);
        const dir = new THREE.Vector3(ox, oy, oz).normalize();
        rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        rail.position.copy(basePos).setY(basePos.y - size.y * 0.5 - 0.15);
        this.group.add(rail);
      }

      // Subtle glowing side strips on start/normal wide platforms
      if (def.railGlow) {
        const stripGeo = new THREE.BoxGeometry(0.16, 0.18, size.z * 0.96);
        const stripMat = new THREE.MeshStandardMaterial({
          color: theme.accent,
          emissive: theme.accent,
          emissiveIntensity: 0.75
        });
        const sL = new THREE.Mesh(stripGeo, stripMat);
        sL.position.set(-size.x * 0.5 - 0.04, size.y * 0.4, 0);
        const sR = sL.clone();
        sR.position.x = size.x * 0.5 + 0.04;
        container.add(sL, sR);
      }
    }

    if (def.rotY) {
      container.rotation.y = def.rotY;
    }

    this.group.add(container);

    const record = {
      ...def,
      type,
      shape,
      basePos,
      currentPos: basePos.clone(),
      prevPos: basePos.clone(),
      deltaPos: new THREE.Vector3(),
      size,
      height,
      radius,
      rotY: def.rotY || 0,
      solid: true,
      active: true,
      fallen: false,
      container,
      mesh,
      // Vanish state
      vanishState: 'idle', // 'idle' | 'shake' | 'gone'
      vanishTimer: 0,
      vanishDelay: def.vanishDelay || 0.65,
      respawnDelay: def.respawnDelay || 3.2,
      // Bounce anim
      bounceAnim: 0
    };

    this.platforms.push(record);
    return record;
  }

  _createHazard(def, theme) {
    const type = def.type;
    const basePos = new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]);

    if (type === 'hammer') {
      const armLen = def.armLen || 6.4;
      const headW = def.headW || 2.8;
      const headH = def.headH || 1.7;
      const headD = def.headD || 1.8;

      const root = new THREE.Group();
      root.position.copy(basePos);

      // Overhead gantry frame (pillars out past sweep edges)
      const gantryMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 });
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.7, 0.85), gantryMat);
      topBar.position.set(0, armLen + 0.55, 0);
      root.add(topBar);
      [-5.2, 5.2].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, armLen + 1.1, 8), gantryMat);
        post.position.set(px, armLen * 0.5, 0);
        root.add(post);
      });

      // Floor warning strip so player clearly reads swing zone
      const warn = new THREE.Mesh(
        new THREE.PlaneGeometry(def.sweepWarnWidth || 8.4, 2.2),
        new THREE.MeshBasicMaterial({
          map: this.textures.hazardStripe('#facc15', '#1e293b', 4, 1),
          transparent: true,
          opacity: 0.55
        })
      );
      warn.rotation.x = -Math.PI / 2;
      warn.position.set(0, 0.04, 0);
      root.add(warn);

      // Pendulum pivot
      const pivot = new THREE.Group();
      pivot.position.set(0, armLen + 0.3, 0);
      const axle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 1.35, 14),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 })
      );
      axle.rotation.x = Math.PI / 2;
      pivot.add(axle);

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.28, armLen - 1.1, 10),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.25 })
      );
      shaft.position.y = -(armLen - 1.1) * 0.5;
      shaft.castShadow = true;
      pivot.add(shaft);

      const headMat = new THREE.MeshStandardMaterial({
        map: this.textures.hazardStripe('#facc15', '#1e293b', 2, 1),
        roughness: 0.3,
        metalness: 0.25
      });
      const head = new THREE.Mesh(new THREE.BoxGeometry(headW, headH, headD), headMat);
      head.position.y = -(armLen - 0.9);
      head.castShadow = true;
      pivot.add(head);

      // Red end caps on mallet head for playful cartoon punch
      const capMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28 });
      [-headW * 0.5, headW * 0.5].forEach((cx) => {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(headH * 0.52, headH * 0.52, 0.28, 14), capMat);
        cap.rotation.z = Math.PI / 2;
        cap.position.set(cx, -(armLen - 0.9), 0);
        pivot.add(cap);
      });

      root.add(pivot);
      this.group.add(root);

      this.hazards.push({
        type: 'hammer',
        root,
        pivot,
        head,
        basePos,
        armLen: armLen - 0.9,
        maxAngle: def.maxAngle || 1.05,
        speed: def.speed || 2.1,
        phase: def.phase || 0,
        headRadius: Math.max(headW, headH) * 0.48,
        active: true,
        headWorldPos: new THREE.Vector3(),
        prevHeadX: 0
      });
    } else if (type === 'laser') {
      const span = def.span || 8.0;
      const height = def.height || 1.2;
      const root = new THREE.Group();
      root.position.copy(basePos);
      if (def.rotY) root.rotation.y = def.rotY;

      const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.6 });
      const glowMat = new THREE.MeshStandardMaterial({
        color: def.color || 0xf43f5e,
        emissive: def.color || 0xf43f5e,
        emissiveIntensity: 0.9,
        roughness: 0.1
      });

      [-span * 0.5, span * 0.5].forEach((px) => {
        const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, height + 1.8, 10), pylonMat);
        pylon.position.set(px, (height + 1.8) * 0.5 - 0.2, 0);
        pylon.castShadow = true;
        root.add(pylon);
        const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), glowMat);
        emitter.position.set(px, height, 0);
        root.add(emitter);
      });

      // Main laser beam
      const beamMat = new THREE.MeshBasicMaterial({
        color: def.color || 0xff2e63,
        transparent: true,
        opacity: 0.92
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, span, 10), beamMat);
      beam.rotation.z = Math.PI / 2;
      beam.position.set(0, height, 0);
      root.add(beam);

      // Core hot beam
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, span, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      core.rotation.z = Math.PI / 2;
      core.position.set(0, height, 0);
      root.add(core);

      // Optional upper beam for full-wall gate
      let beam2 = null;
      let core2 = null;
      if (def.tall) {
        beam2 = beam.clone();
        beam2.position.y = height + 1.0;
        core2 = core.clone();
        core2.position.y = height + 1.0;
        root.add(beam2, core2);
      }

      this.group.add(root);

      this.hazards.push({
        type: 'laser',
        root,
        beam,
        core,
        beam2,
        core2,
        basePos,
        span,
        height,
        tall: !!def.tall,
        rotY: def.rotY || 0,
        cycle: def.cycle || 3.4,
        onTime: def.onTime || 1.45,
        phase: def.phase || 0,
        moveZ: def.moveZ || 0,
        moveSpeed: def.moveSpeed || 1.4,
        isOn: true,
        warning: false,
        active: true
      });
    } else if (type === 'bumper') {
      const size = new THREE.Vector3(def.size?.[0] || 2.0, def.size?.[1] || 1.6, def.size?.[2] || 1.6);
      const mat = new THREE.MeshStandardMaterial({
        map: this.textures.hazardStripe(theme.bumperColor || '#fb7185', '#1e293b', 2, 1),
        roughness: 0.25,
        metalness: 0.2
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), mat);
      mesh.position.copy(basePos);
      mesh.castShadow = true;
      this.group.add(mesh);

      // Glowing top warning cap
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.5, 0.3, 12),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
      );
      cap.position.y = size.y * 0.5 + 0.14;
      mesh.add(cap);

      this.hazards.push({
        type: 'bumper',
        mesh,
        basePos,
        currentPos: basePos.clone(),
        size,
        offset: new THREE.Vector3(...(def.moveOffset || [3.5, 0, 0])),
        speed: def.speed || 1.9,
        phase: def.phase || 0,
        active: true
      });
    }
  }

  _createCoin(posArr) {
    const group = new THREE.Group();
    const pos = new THREE.Vector3(posArr[0], posArr[1], posArr[2]);
    group.position.copy(pos);

    const coin = new THREE.Mesh(this.coinGeo, this.coinMat);
    coin.castShadow = true;
    group.add(coin);

    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.045, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    group.add(inner);

    this.group.add(group);
    this.coins.push({
      group,
      baseY: pos.y,
      pos,
      collected: false,
      phase: Math.random() * Math.PI * 2
    });
  }

  _createCheckpoint(def) {
    const pos = new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]);
    const group = new THREE.Group();
    group.position.copy(pos);

    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.35 });
    const lightMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.75,
      roughness: 0.15
    });

    [-2.4, 2.4].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 3.4, 10), postMat);
      post.position.set(px, 1.7, 0);
      post.castShadow = true;
      group.add(post);

      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), lightMat);
      orb.position.set(px, 3.55, 0);
      group.add(orb);
    });

    const holo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.4),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide
      })
    );
    holo.position.set(0, 1.5, 0);
    group.add(holo);

    this.group.add(group);
    this.checkpoints.push({
      group,
      pos,
      radius: def.radius || 3.2,
      lightMat,
      holo,
      activated: false
    });
  }

  _createFinish(def, theme) {
    const pos = new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]);
    const group = new THREE.Group();
    group.position.copy(pos);

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.28,
      metalness: 0.55
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.85,
      roughness: 0.15
    });

    // Twin stylized pillars
    [-3.1, 3.1].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 5.4, 12), frameMat);
      pillar.position.set(px, 2.7, 0);
      pillar.castShadow = true;
      group.add(pillar);

      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), glowMat);
      beacon.position.set(px, 5.9, 0);
      group.add(beacon);
    });

    // Archway overhead checkered banner
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.15, 0.65),
      new THREE.MeshStandardMaterial({ map: this.textures.checkerRibbon(6, 2), roughness: 0.3 })
    );
    banner.position.set(0, 5.0, 0);
    banner.castShadow = true;
    group.add(banner);

    // Glowing finish floor ring
    const pad = new THREE.Mesh(
      new THREE.RingGeometry(1.75, 2.5, 32),
      new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, 0.08, 0);
    group.add(pad);

    // Spinning trophy diamond inside arch
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.65,
        metalness: 0.8,
        roughness: 0.1
      })
    );
    gem.position.set(0, 2.35, 0);
    group.add(gem);

    // Subtle colored portal ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.14, 10, 36),
      new THREE.MeshStandardMaterial({
        color: theme.accent,
        emissive: theme.accent,
        emissiveIntensity: 0.65
      })
    );
    ring.position.set(0, 2.35, 0);
    group.add(ring);

    this.group.add(group);
    this.finish = {
      group,
      pos,
      gem,
      ring,
      pad,
      radius: def.radius || 2.85,
      reached: false
    };
  }

  resetDynamicState() {
    this.elapsed = 0;
    for (const p of this.platforms) {
      p.currentPos.copy(p.basePos);
      p.prevPos.copy(p.basePos);
      p.deltaPos.set(0, 0, 0);
      p.container.position.copy(p.basePos);
      p.container.visible = true;
      p.container.scale.set(1, 1, 1);
      p.solid = true;
      p.active = true;
      p.fallen = false;
      p.vanishState = 'idle';
      p.vanishTimer = 0;
      p.bounceAnim = 0;
      if (p.type === 'vanish' && p.mesh?.material) {
        const topMat = p.mesh.material[2];
        const sideMat = p.mesh.material[0];
        if (topMat) {
          topMat.color.setHex(0xffffff);
          topMat.opacity = 0.95;
        }
        if (sideMat) {
          sideMat.color.setHex(0x6366f1);
          sideMat.opacity = 0.95;
        }
      }
    }
    for (const c of this.coins) {
      c.collected = false;
      c.group.visible = true;
    }
    for (const cp of this.checkpoints) {
      cp.activated = false;
      cp.lightMat.color.setHex(0x38bdf8);
      cp.lightMat.emissive.setHex(0x0ea5e9);
      cp.holo.material.color.setHex(0x38bdf8);
      cp.holo.material.opacity = 0.2;
    }
    if (this.finish) this.finish.reached = false;
  }

  update(dt, player, checkTriggers = true) {
    this.elapsed += dt;
    const t = this.elapsed;
    const events = { coinsCollected: 0, checkpointHit: null, finishReached: false, knockedBack: false };

    // 1) Animate platforms
    for (let i = 0; i < this.platforms.length; i++) {
      const p = this.platforms[i];
      p.prevPos.copy(p.currentPos);

      if (p.type === 'moving' && p.moveOffset) {
        const s = Math.sin(t * (p.speed || 1.3) + (p.phase || 0));
        p.currentPos.set(
          p.basePos.x + p.moveOffset[0] * s,
          p.basePos.y + p.moveOffset[1] * s,
          p.basePos.z + p.moveOffset[2] * s
        );
        p.container.position.copy(p.currentPos);
      } else if (p.type === 'spinner') {
        const spin = p.spinSpeed || 0.85;
        p.rotY += spin * dt;
        p.container.rotation.y = p.rotY;
      } else if (p.type === 'vanish') {
        if (p.vanishState === 'idle') {
          if (checkTriggers && player.grounded && player.groundPlatform === p) {
            p.vanishState = 'shake';
            p.vanishTimer = p.vanishDelay;
            this.audio?.playTileCrack();
          }
        } else if (p.vanishState === 'shake') {
          p.vanishTimer -= dt;
          const frac = 1 - Math.max(0, p.vanishTimer / p.vanishDelay);
          p.container.position.x = p.basePos.x + Math.sin(t * 48) * 0.09 * frac;
          p.container.position.z = p.basePos.z + Math.cos(t * 53) * 0.09 * frac;
          const topMat = p.mesh.material[2];
          if (topMat) {
            topMat.color.setHex(frac > 0.55 ? 0xfb7185 : 0xfde047);
            topMat.opacity = 0.95 - frac * 0.35;
          }
          if (p.vanishTimer <= 0) {
            p.vanishState = 'gone';
            p.vanishTimer = p.respawnDelay;
            p.solid = false;
            p.fallen = true;
            p.container.visible = false;
            this.particles?.emitDustRing(p.basePos, 0x818cf8, 1.25);
          }
        } else if (p.vanishState === 'gone') {
          p.vanishTimer -= dt;
          if (p.vanishTimer <= 0) {
            p.vanishState = 'idle';
            p.solid = true;
            p.fallen = false;
            p.container.visible = true;
            p.container.position.copy(p.basePos);
            const topMat = p.mesh.material[2];
            if (topMat) {
              topMat.color.setHex(0xffffff);
              topMat.opacity = 0.95;
            }
          }
        }
      }

      if (p.type === 'bounce' && p.bounceAnim > 0) {
        p.bounceAnim = Math.max(0, p.bounceAnim - dt * 3.8);
        const sq = Math.sin(p.bounceAnim * Math.PI * 2) * 0.28 * p.bounceAnim;
        p.container.scale.set(1 + sq, 1 - sq * 1.4, 1 + sq);
      }

      p.deltaPos.subVectors(p.currentPos, p.prevPos);
    }

    // 2) Animate hazards & check collisions
    const pPos = player.position;
    const pCenterY = pPos.y + 0.8;

    for (let i = 0; i < this.hazards.length; i++) {
      const h = this.hazards[i];
      if (!h.active) continue;

      if (h.type === 'hammer') {
        const angle = Math.sin(t * h.speed + h.phase) * h.maxAngle;
        const swingVel = Math.cos(t * h.speed + h.phase) * h.maxAngle * h.speed;
        h.pivot.rotation.z = angle;

        // World position of mallet head
        const hx = h.basePos.x + Math.sin(angle) * h.armLen;
        const hy = h.basePos.y + (h.armLen + 1.2) - Math.cos(angle) * h.armLen;
        const hz = h.basePos.z;

        if (checkTriggers) {
          const dist = Math.hypot(pPos.x - hx, pCenterY - hy, pPos.z - hz);
          if (dist < h.headRadius + 0.56) {
            const pushX = Math.abs(swingVel) > 0.2 ? Math.sign(swingVel) : (pPos.x >= hx ? 1 : -1);
            if (player.applyKnockback(pushX, (pPos.z - hz) * 0.4, 14.5, 9.2, false)) {
              events.knockedBack = true;
            }
          }
        }
      } else if (h.type === 'laser') {
        if (h.moveZ) {
          h.root.position.z = h.basePos.z + Math.sin(t * h.moveSpeed + h.phase) * h.moveZ;
        }
        const cyclePos = (t + h.phase) % h.cycle;
        const offTime = h.cycle - h.onTime;
        h.isOn = cyclePos < h.onTime;
        h.warning = !h.isOn && cyclePos > h.cycle - 0.55;

        if (h.isOn) {
          const pulse = 0.8 + Math.sin(t * 36) * 0.16;
          h.beam.visible = true;
          h.core.visible = true;
          h.beam.material.opacity = pulse;
          if (h.beam2) {
            h.beam2.visible = true;
            h.core2.visible = true;
            h.beam2.material.opacity = pulse;
          }
        } else if (h.warning) {
          const blink = Math.floor(t * 16) % 2 === 0;
          h.beam.visible = blink;
          h.core.visible = false;
          h.beam.material.opacity = 0.35;
          if (h.beam2) {
            h.beam2.visible = blink;
            h.core2.visible = false;
            h.beam2.material.opacity = 0.35;
          }
        } else {
          h.beam.visible = false;
          h.core.visible = false;
          if (h.beam2) {
            h.beam2.visible = false;
            h.core2.visible = false;
          }
        }

        if (checkTriggers && h.isOn && offTime >= 0) {
          // Check in local space of laser gate
          const lx = pPos.x - h.root.position.x;
          const lz = pPos.z - h.root.position.z;
          const cos = Math.cos(h.rotY);
          const sin = Math.sin(h.rotY);
          const rx = lx * cos - lz * sin;
          const rz = lx * sin + lz * cos;

          const minY = h.root.position.y + h.height - 0.38;
          const maxY = h.root.position.y + h.height + (h.tall ? 1.4 : 0.38);

          if (
            Math.abs(rx) <= h.span * 0.5 &&
            Math.abs(rz) <= 0.62 &&
            pPos.y + 1.35 >= minY &&
            pPos.y <= maxY
          ) {
            const pushZ = rz >= 0 ? 1 : -1;
            const wx = pushZ * sin;
            const wz = pushZ * cos;
            if (player.applyKnockback(wx, wz, 11.8, 7.6, true)) {
              events.knockedBack = true;
            }
          }
        }
      } else if (h.type === 'bumper') {
        const s = Math.sin(t * h.speed + h.phase);
        h.currentPos.set(
          h.basePos.x + h.offset.x * s,
          h.basePos.y + h.offset.y * s,
          h.basePos.z + h.offset.z * s
        );
        h.mesh.position.copy(h.currentPos);

        if (checkTriggers) {
          const dx = Math.abs(pPos.x - h.currentPos.x);
          const dy = Math.abs(pCenterY - h.currentPos.y);
          const dz = Math.abs(pPos.z - h.currentPos.z);
          if (dx < h.size.x * 0.5 + 0.52 && dy < h.size.y * 0.5 + 0.72 && dz < h.size.z * 0.5 + 0.52) {
            const pushDirX = pPos.x >= h.currentPos.x ? 1 : -1;
            const pushDirZ = (pPos.z - h.currentPos.z) * 0.5;
            if (player.applyKnockback(pushDirX, pushDirZ, 13.5, 8.0, false)) {
              events.knockedBack = true;
            }
          }
        }
      } else if (h.type === 'spinnerArm') {
        h.rotY += h.spinSpeed * dt;
        h.armGroup.rotation.y = h.rotY;

        if (checkTriggers) {
          const cPos = h.parentContainer.position;
          const worldBarY = cPos.y + h.yOffset;
          if (pPos.y + 1.2 > worldBarY - 0.35 && pPos.y < worldBarY + 0.48) {
            const totalRot = h.parentContainer.rotation.y + h.rotY;
            const px = pPos.x - cPos.x;
            const pz = pPos.z - cPos.z;
            for (let a = 0; a < h.armCount; a++) {
              const ang = totalRot + (a / h.armCount) * Math.PI;
              const cos = Math.cos(ang);
              const sin = Math.sin(ang);
              // Transform player into arm's local frame
              const along = px * cos - pz * sin;
              const perp = px * sin + pz * cos;
              if (Math.abs(along) <= h.armHalfLen + 0.25 && Math.abs(perp) <= h.barRadius + 0.45) {
                const pushSign = perp >= 0 ? 1 : -1;
                const wx = pushSign * sin;
                const wz = pushSign * cos;
                if (player.applyKnockback(wx, wz, 13.0, 7.2, false)) {
                  events.knockedBack = true;
                  break;
                }
              }
            }
          }
        }
      }
    }

    // 3) Coins
    for (let i = 0; i < this.coins.length; i++) {
      const c = this.coins[i];
      if (c.collected) continue;
      c.group.rotation.y += dt * 2.8;
      c.group.position.y = c.baseY + Math.sin(t * 3.4 + c.phase) * 0.22;

      if (checkTriggers) {
        const d = Math.hypot(pPos.x - c.pos.x, pCenterY - c.group.position.y, pPos.z - c.pos.z);
        if (d < 1.38) {
          c.collected = true;
          c.group.visible = false;
          events.coinsCollected++;
          this.audio?.playCoin();
          this.particles?.emitCoinBurst(c.group.position);
        }
      }
    }

    // 4) Checkpoints
    for (let i = 0; i < this.checkpoints.length; i++) {
      const cp = this.checkpoints[i];
      if (checkTriggers && !cp.activated) {
        const d = Math.hypot(pPos.x - cp.pos.x, pPos.z - cp.pos.z);
        if (d < cp.radius && Math.abs(pPos.y - cp.pos.y) < 3.0) {
          cp.activated = true;
          cp.lightMat.color.setHex(0x4ade80);
          cp.lightMat.emissive.setHex(0x22c55e);
          cp.holo.material.color.setHex(0x4ade80);
          cp.holo.material.opacity = 0.34;
          events.checkpointHit = cp.pos.clone().add(new THREE.Vector3(0, 1.4, 0));
          this.audio?.playCheckpoint();
          this.particles?.emitConfetti(cp.pos, 14);
        }
      }
    }

    // 5) Finish arch
    if (this.finish) {
      this.finish.gem.rotation.y += dt * 2.2;
      this.finish.gem.position.y = 2.35 + Math.sin(t * 3.0) * 0.25;
      this.finish.ring.rotation.z += dt * 0.9;
      this.finish.pad.scale.setScalar(1 + Math.sin(t * 4) * 0.05);

      if (checkTriggers && !this.finish.reached) {
        const d = Math.hypot(pPos.x - this.finish.pos.x, pPos.z - this.finish.pos.z);
        if (d < this.finish.radius && Math.abs(pPos.y - this.finish.pos.y) < 3.4) {
          this.finish.reached = true;
          events.finishReached = true;
        }
      }
    }

    return events;
  }

  clear() {
    while (this.group.children.length > 0) {
      const obj = this.group.children[0];
      this.group.remove(obj);
      obj.traverse((node) => {
        if (node.geometry && node.geometry !== this.coinGeo) {
          node.geometry.dispose();
        }
        if (node.material && node.material !== this.coinMat) {
          if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
          else node.material.dispose();
        }
      });
    }
    this.platforms = [];
    this.hazards = [];
    this.coins = [];
    this.checkpoints = [];
    this.finish = null;
  }

  dispose() {
    this.clear();
    this.coinGeo.dispose();
    this.coinMat.dispose();
  }
}
