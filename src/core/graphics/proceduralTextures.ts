import * as THREE from 'three';

/**
 * Pure procedural RGBA DataTextures for Three.js (works 100% natively in
 * Expo GL on Android/iOS AND Web with zero DOM Canvas dependencies).
 * Textures are cached and reused across frames to avoid GPU memory leaks.
 */

const cache = new Map<string, THREE.DataTexture>();

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function createRepeatingTexture(
  key: string,
  size: number,
  repeatX: number,
  repeatY: number,
  painter: (x: number, y: number, size: number) => [number, number, number],
): THREE.DataTexture {
  const existing = cache.get(key);
  if (existing) return existing;

  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b] = painter(x, y, size);
      const idx = (y * size + x) * 4;
      data[idx] = clampByte(r);
      data[idx + 1] = clampByte(g);
      data[idx + 2] = clampByte(b);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/** Staggered terracotta red bricks with grey cement mortar joints. */
export function getBrickTexture(repeatX = 3, repeatY = 2): THREE.DataTexture {
  return createRepeatingTexture(`brick:${repeatX}x${repeatY}`, 64, repeatX, repeatY, (x, y) => {
    const rowH = 16;
    const brickW = 32;
    const row = Math.floor(y / rowH);
    const localY = y % rowH;
    const offset = row % 2 === 0 ? 0 : brickW / 2;
    const localX = (x + offset) % brickW;

    // Grey cement mortar lines
    if (localY < 2 || localX < 2) {
      const n = (hash2(x, y) - 0.5) * 16;
      return [186 + n, 184 + n, 178 + n];
    }

    // Individual brick tint variation
    const brickId = Math.floor((x + offset) / brickW) + row * 17;
    const tint = (hash2(brickId, row) - 0.5) * 24;
    const grain = (hash2(x, y) - 0.5) * 14;
    return [182 + tint + grain, 82 + tint * 0.5 + grain, 62 + tint * 0.4 + grain];
  });
}

/** Realistic poured grey concrete / cement with fine aggregate speckle. */
export function getCementTexture(repeatX = 2, repeatY = 2): THREE.DataTexture {
  return createRepeatingTexture(`cement:${repeatX}x${repeatY}`, 64, repeatX, repeatY, (x, y) => {
    const grain = (hash2(x, y) - 0.5) * 26;
    const patch = Math.sin(x * 0.18) * Math.cos(y * 0.18) * 10;
    const base = 158 + grain + patch;
    return [base, base + 1, base + 4];
  });
}

/** Glossy ceramic floor / swimming pool tiles with crisp white grout grid. */
export function getTileTexture(hexColor: string, repeatX = 4, repeatY = 4): THREE.DataTexture {
  const [r, g, b] = hexToRgb(hexColor);
  return createRepeatingTexture(
    `tile:${hexColor}:${repeatX}x${repeatY}`,
    64,
    repeatX,
    repeatY,
    (x, y) => {
      const cell = 16;
      const lx = x % cell;
      const ly = y % cell;
      if (lx === 0 || ly === 0) {
        return [238, 242, 246]; // crisp grout line
      }
      const bevel = lx === 1 || ly === 1 ? 16 : lx === cell - 1 || ly === cell - 1 ? -14 : 0;
      const shimmer = (hash2(Math.floor(x / cell), Math.floor(y / cell)) - 0.5) * 14;
      return [r + bevel + shimmer, g + bevel + shimmer, b + bevel + shimmer];
    },
  );
}

/** Rich earthy soil / sand grain for construction yard. */
export function getSoilTexture(hexColor = '#C27834', repeatX = 2, repeatY = 2): THREE.DataTexture {
  const [r, g, b] = hexToRgb(hexColor);
  return createRepeatingTexture(
    `soil:${hexColor}:${repeatX}x${repeatY}`,
    64,
    repeatX,
    repeatY,
    (x, y) => {
      const pebble = hash2(x, y) > 0.92 ? -28 : (hash2(x, y) - 0.5) * 24;
      return [r + pebble, g + pebble * 0.85, b + pebble * 0.7];
    },
  );
}

/** Dark paved asphalt road with fine stone speckle and center dashed lane line. */
export function getAsphaltTexture(repeatX = 6, repeatY = 1): THREE.DataTexture {
  return createRepeatingTexture(`asphalt:${repeatX}x${repeatY}`, 64, repeatX, repeatY, (x, y) => {
    // Center dashed white road markings
    if (y >= 30 && y <= 33 && x % 32 < 18) {
      return [241, 245, 249];
    }
    const grain = (hash2(x, y) - 0.5) * 22;
    return [62 + grain, 68 + grain, 78 + grain];
  });
}

/** Warm wooden planks for doors, dining table, and roof beams. */
export function getWoodTexture(repeatX = 2, repeatY = 2): THREE.DataTexture {
  return createRepeatingTexture(`wood:${repeatX}x${repeatY}`, 64, repeatX, repeatY, (x, y) => {
    const plank = Math.floor(y / 16);
    if (y % 16 === 0) return [92, 52, 24];
    const wave = Math.sin(x * 0.25 + plank * 2.1) * 10;
    const grain = (hash2(x, y) - 0.5) * 12;
    return [154 + wave + grain, 98 + wave * 0.6 + grain * 0.7, 52 + grain * 0.5];
  });
}
