/**
 * PhysicsController — Lightweight, deterministic, buttery-smooth custom 3D platformer physics.
 * Handles boxes, cylinders, moving platforms (carry velocity), spinning platforms (tangential velocity),
 * slippery ice surfaces, bounce pads, coyote time, and jump buffering.
 */

export const PHYSICS = {
  GRAVITY: 34.0,
  MOVE_SPEED: 10.6,
  ICE_MAX_SPEED: 12.6,
  GROUND_ACCEL: 56.0,
  GROUND_DRAG: 46.0,
  AIR_ACCEL: 28.0,
  AIR_DRAG: 7.5,
  ICE_ACCEL: 15.0,
  ICE_DRAG: 2.1,
  JUMP_VELOCITY: 13.4,
  BOUNCE_VELOCITY: 21.8,
  COYOTE_TIME: 0.14,
  JUMP_BUFFER: 0.14,
  PLAYER_RADIUS: 0.52,
  PLAYER_HEIGHT: 1.56,
  MAX_FALL_SPEED: 44.0
};

export class PhysicsController {
  /**
   * Resolves player position against all active collidable platforms.
   * Returns { grounded, groundPlatform, landed, impactSpeed, hitBounce }.
   */
  resolvePlatforms(player, platforms, dt) {
    const pos = player.position;
    const vel = player.velocity;
    const r = PHYSICS.PLAYER_RADIUS;
    const h = PHYSICS.PLAYER_HEIGHT;

    const wasGrounded = player.grounded;
    const prevVy = vel.y;
    let grounded = false;
    let groundPlatform = null;
    let hitBounce = null;

    // 1) Apply carry velocity from the platform stood on last frame
    if (wasGrounded && player.groundPlatform && player.groundPlatform.active !== false && player.groundPlatform.solid && !player.groundPlatform.fallen) {
      const gp = player.groundPlatform;
      if (gp.deltaPos) {
        pos.x += gp.deltaPos.x;
        pos.y += gp.deltaPos.y;
        pos.z += gp.deltaPos.z;
      }
      if (gp.spinSpeed) {
        const dx = pos.x - gp.currentPos.x;
        const dz = pos.z - gp.currentPos.z;
        const angle = gp.spinSpeed * dt;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        // Rotate clockwise/ccw matching Three.js rotation.y (+angle rotates X->-Z)
        pos.x = gp.currentPos.x + dx * cos + dz * sin;
        pos.z = gp.currentPos.z - dx * sin + dz * cos;
      }
    }

    // 2) Horizontal integration & vertical gravity
    pos.x += vel.x * dt;
    pos.z += vel.z * dt;
    vel.y = Math.max(-PHYSICS.MAX_FALL_SPEED, vel.y - PHYSICS.GRAVITY * dt);
    const prevY = pos.y;
    pos.y += vel.y * dt;

    // 3) Resolve against each active platform
    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (!p.solid || p.active === false || p.fallen) continue;

      const cp = p.currentPos;

      if (p.shape === 'cylinder') {
        const top = cp.y + p.height * 0.5;
        const bottom = cp.y - p.height * 0.5;
        const dx = pos.x - cp.x;
        const dz = pos.z - cp.z;
        const dist = Math.hypot(dx, dz);
        const standRadius = p.radius + r * 0.62;

        // Landing on top of cylinder
        if (vel.y <= 0 && dist <= standRadius && prevY >= top - 0.58 && pos.y <= top + 0.08) {
          pos.y = top;
          if (p.type === 'bounce') {
            vel.y = p.bouncePower || PHYSICS.BOUNCE_VELOCITY;
            hitBounce = p;
            grounded = false;
            groundPlatform = null;
            break;
          }
          vel.y = 0;
          grounded = true;
          groundPlatform = p;
          continue;
        }

        // Side push-out
        const minR = p.radius + r;
        if (pos.y < top - 0.18 && pos.y + h > bottom + 0.1 && dist < minR && dist > 0.0001) {
          const push = minR - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        }
      } else {
        // Box platform (axis-aligned or rotated Y handled simply via local space transform)
        const hw = p.size.x * 0.5;
        const hh = p.size.y * 0.5;
        const hd = p.size.z * 0.5;
        const top = cp.y + hh;
        const bottom = cp.y - hh;

        let lx = pos.x - cp.x;
        let lz = pos.z - cp.z;
        let rotY = p.rotY || 0;
        let cos = 1;
        let sin = 0;
        if (rotY !== 0) {
          cos = Math.cos(rotY);
          sin = Math.sin(rotY);
          const rx = lx * cos - lz * sin;
          const rz = lx * sin + lz * cos;
          lx = rx;
          lz = rz;
        }

        const margin = r * 0.62;
        const withinXZTop = Math.abs(lx) <= hw + margin && Math.abs(lz) <= hd + margin;

        // Landing on top
        if (vel.y <= 0 && withinXZTop && prevY >= top - 0.58 && pos.y <= top + 0.08) {
          pos.y = top;
          if (p.type === 'bounce') {
            vel.y = p.bouncePower || PHYSICS.BOUNCE_VELOCITY;
            hitBounce = p;
            grounded = false;
            groundPlatform = null;
            break;
          }
          vel.y = 0;
          grounded = true;
          groundPlatform = p;
          continue;
        }

        // Head bump on underside
        if (vel.y > 0 && Math.abs(lx) <= hw + r * 0.4 && Math.abs(lz) <= hd + r * 0.4) {
          if (prevY + h <= bottom + 0.4 && pos.y + h >= bottom) {
            pos.y = bottom - h;
            vel.y = -1.5;
            continue;
          }
        }

        // Side collision
        if (pos.y < top - 0.22 && pos.y + h > bottom + 0.12) {
          const clampX = Math.max(-hw, Math.min(hw, lx));
          const clampZ = Math.max(-hd, Math.min(hd, lz));
          const dx = lx - clampX;
          const dz = lz - clampZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < r * r) {
            let nlx = 0;
            let nlz = 0;
            let pen = 0;
            if (distSq > 0.00001) {
              const dist = Math.sqrt(distSq);
              nlx = dx / dist;
              nlz = dz / dist;
              pen = r - dist;
            } else {
              // Inside box center fallback
              const ox = hw - Math.abs(lx);
              const oz = hd - Math.abs(lz);
              if (ox < oz) {
                nlx = lx >= 0 ? 1 : -1;
                pen = ox + r;
              } else {
                nlz = lz >= 0 ? 1 : -1;
                pen = oz + r;
              }
            }
            if (rotY !== 0) {
              const wx = nlx * cos + nlz * sin;
              const wz = -nlx * sin + nlz * cos;
              pos.x += wx * pen;
              pos.z += wz * pen;
            } else {
              pos.x += nlx * pen;
              pos.z += nlz * pen;
            }
          }
        }
      }
    }

    const landed = !wasGrounded && grounded && prevVy < -3.2;
    const impactSpeed = landed ? Math.abs(prevVy) : 0;

    return { grounded, groundPlatform, landed, impactSpeed, hitBounce };
  }
}
