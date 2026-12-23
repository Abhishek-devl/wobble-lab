/**
 * TextureFactory — Generates crisp, stylized procedural CanvasTextures for Wobble Lab.
 * Reuses cached textures across levels to minimize GPU memory and draw overhead.
 */

import * as THREE from 'three';

export class TextureFactory {
  constructor() {
    this.cache = new Map();
  }

  _make(key, size, drawFn, repeatX = 1, repeatY = 1) {
    const cacheKey = `${key}_${repeatX}_${repeatY}`;
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey);

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    this.cache.set(cacheKey, tex);
    return tex;
  }

  labTile(baseHex = '#f1f5f9', accentHex = '#cbd5e1', dotHex = '#38bdf8', repeatX = 2, repeatY = 2) {
    return this._make(`tile_${baseHex}_${accentHex}_${dotHex}`, 256, (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);

      // Subtle glossy quadrant shading
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, 0, s / 2, s / 2);
      ctx.fillRect(s / 2, s / 2, s / 2, s / 2);

      // Rounded inner panel bevels
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 6;
      const drawCell = (ox, oy) => {
        ctx.strokeRect(ox + 6, oy + 6, s / 2 - 12, s / 2 - 12);
        // Corner lab bolts
        ctx.fillStyle = dotHex;
        [
          [ox + 16, oy + 16],
          [ox + s / 2 - 16, oy + 16],
          [ox + 16, oy + s / 2 - 16],
          [ox + s / 2 - 16, oy + s / 2 - 16]
        ].forEach(([bx, by]) => {
          ctx.beginPath();
          ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
      };
      drawCell(0, 0);
      drawCell(s / 2, 0);
      drawCell(0, s / 2);
      drawCell(s / 2, s / 2);

      // Soft micro-grid
      ctx.strokeStyle = 'rgba(15,23,42,0.06)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s / 2, 0); ctx.lineTo(s / 2, s);
      ctx.moveTo(0, s / 2); ctx.lineTo(s, s / 2);
      ctx.stroke();
    }, repeatX, repeatY);
  }

  hazardStripe(colorA = '#facc15', colorB = '#1e293b', repeatX = 1, repeatY = 1) {
    return this._make(`hazard_${colorA}_${colorB}`, 256, (ctx, s) => {
      ctx.fillStyle = colorA;
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = colorB;
      const w = 32;
      for (let i = -s; i < s * 2; i += w * 2) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + w, 0);
        ctx.lineTo(i + w - s, s);
        ctx.lineTo(i - s, s);
        ctx.closePath();
        ctx.fill();
      }
      // Subtle gloss band
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0, 'rgba(255,255,255,0.18)');
      g.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.15)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    }, repeatX, repeatY);
  }

  iceSurface(repeatX = 2, repeatY = 2) {
    return this._make('ice', 256, (ctx, s) => {
      const grad = ctx.createLinearGradient(0, 0, s, s);
      grad.addColorStop(0, '#c8f2ff');
      grad.addColorStop(0.5, '#9ee7ff');
      grad.addColorStop(1, '#d8f7ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);

      // Glossy diagonal frost streaks
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 10;
      for (let i = -s; i < s * 2; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, s);
        ctx.lineTo(i + s * 0.65, 0);
        ctx.stroke();
      }

      // Subtle crystal facets
      ctx.strokeStyle = 'rgba(14,165,233,0.32)';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      ctx.beginPath();
      ctx.moveTo(40, 20); ctx.lineTo(90, 80); ctx.lineTo(60, 110);
      ctx.moveTo(160, 140); ctx.lineTo(220, 200); ctx.lineTo(190, 230);
      ctx.stroke();
    }, repeatX, repeatY);
  }

  bouncePad() {
    return this._make('bounce', 256, (ctx, s) => {
      const cx = s / 2, cy = s / 2;
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(0, 0, s, s);

      const rings = [
        [124, '#be123c'],
        [106, '#f43f5e'],
        [82, '#fde047'],
        [62, '#f43f5e'],
        [38, '#ffffff']
      ];
      rings.forEach(([r, c]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Upward chevron icon in center
      ctx.strokeStyle = '#be123c';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 8);
      ctx.lineTo(cx, cy - 14);
      ctx.lineTo(cx + 22, cy + 8);
      ctx.stroke();
    }, 1, 1);
  }

  bullseyePad(ringColor = '#ef4444') {
    return this._make(`bullseye_${ringColor}`, 256, (ctx, s) => {
      const cx = s / 2, cy = s / 2;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, s, s);
      [
        [122, ringColor],
        [94, '#ffffff'],
        [66, ringColor],
        [36, '#fde047']
      ].forEach(([r, c]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }, 1, 1);
  }

  vanishTile() {
    return this._make('vanish', 256, (ctx, s) => {
      ctx.fillStyle = '#e0e7ff';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, s - 20, s - 20);

      // Dashed fragile indicator
      ctx.strokeStyle = '#6366f1';
      ctx.setLineDash([18, 12]);
      ctx.lineWidth = 6;
      ctx.strokeRect(32, 32, s - 64, s - 64);
      ctx.setLineDash([]);

      // Inner diamond
      ctx.fillStyle = 'rgba(129,140,248,0.28)';
      ctx.beginPath();
      ctx.moveTo(s / 2, 54);
      ctx.lineTo(s - 54, s / 2);
      ctx.lineTo(s / 2, s - 54);
      ctx.lineTo(54, s / 2);
      ctx.closePath();
      ctx.fill();
    }, 1, 1);
  }

  checkerRibbon(repeatX = 4, repeatY = 1) {
    return this._make('checker', 128, (ctx, s) => {
      const cell = s / 4;
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#0f172a';
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
    }, repeatX, repeatY);
  }

  spinnerSurface(accent = '#84cc16') {
    return this._make(`spinner_${accent}`, 256, (ctx, s) => {
      const cx = s / 2, cy = s / 2;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, s, s);
      const wedges = 8;
      for (let i = 0; i < wedges; i++) {
        ctx.fillStyle = i % 2 === 0 ? accent : '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, s / 2, (i / wedges) * Math.PI * 2, ((i + 1) / wedges) * Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
    }, 1, 1);
  }

  skyGradient(topColor, midColor, bottomColor) {
    return this._make(`sky_${topColor}_${midColor}_${bottomColor}`, 512, (ctx, s) => {
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, topColor);
      grad.addColorStop(0.55, midColor);
      grad.addColorStop(1, bottomColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
    }, 1, 1);
  }

  dispose() {
    for (const tex of this.cache.values()) tex.dispose();
    this.cache.clear();
  }
}
