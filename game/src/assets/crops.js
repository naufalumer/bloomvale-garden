// Bloomvale crops — five crops, four growth stages each.
// Every stage is real 3D depth (spheres, cones, lathes), never flat planes:
// sprout -> leafy -> flowering/bud -> ripe (ripe glows and bounces in-game).
// buildCrop(cropId, stage) returns a group rooted at soil level (y = 0).

import * as THREE from '../../vendor/three.module.min.js';
import { COLORS, std, gloss, ball, squashedBall, capsule, tube, cone, torus, lathe, group } from '../materials.js';
import { CROPS } from '../config.js';

/** A leaf: a plump flattened green ball, tilted like a real leaf. */
function leaf(x, y, z, s, color, rz = 0.5) {
  return squashedBall(0.09 * s, color, { x, y, z, sy: 0.35, rz, rx: -0.3 });
}

/** A little sprout: two leaves on a short stem. */
function sprout(color) {
  const g = group();
  g.add(tube(0.015, 0.02, 0.12, 0x4f9e3a, { y: 0.06 }));
  g.add(leaf(-0.05, 0.14, 0, 0.8, color, 0.7));
  g.add(leaf(0.05, 0.14, 0, 0.8, color, -0.7));
  return g;
}

/** A leafy tuft: several leaves fanning out from one stem. */
function leafyTuft(color, s = 1) {
  const g = group();
  g.add(tube(0.02, 0.025, 0.16 * s, 0x4f9e3a, { y: 0.08 * s }));
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.add(leaf(Math.cos(a) * 0.09 * s, 0.2 * s, Math.sin(a) * 0.09 * s, s, color, a));
  }
  g.add(leaf(0, 0.26 * s, 0, s * 1.1, color, 0.2));
  return g;
}

function radish(stage) {
  const g = group();
  if (stage === 0) return sprout(0x5fbf4a);
  if (stage === 1) return leafyTuft(0x5fbf4a, 0.9);
  g.add(leafyTuft(0x5fbf4a, 0.9));
  if (stage === 2) {
    // Pink shoulders peeking out of the soil.
    g.add(squashedBall(0.09, 0xe87a9a, { y: 0.04, sy: 0.7 }));
    return g;
  }
  // Ripe: fat red globe with a leafy top, glossy.
  g.add(squashedBall(0.16, 0xe84a6a, { mat: gloss(0xe84a6a, { rough: 0.3 }), y: 0.1, sy: 0.85 }));
  g.add(tube(0.02, 0.03, 0.08, 0xd13a5a, { y: 0.24 }));
  g.add(leaf(-0.06, 0.3, 0, 0.9, 0x5fbf4a, 0.8));
  g.add(leaf(0.06, 0.3, 0, 0.9, 0x5fbf4a, -0.8));
  return g;
}

function carrot(stage) {
  const g = group();
  if (stage === 0) return sprout(0x6fbf3f);
  if (stage === 1) {
    // Feathery leaves: thin tall cones fanning out.
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      g.add(cone(0.035, 0.3, 0x6fbf3f, { x: Math.cos(a) * 0.05, y: 0.16, z: Math.sin(a) * 0.05, rz: Math.cos(a) * 0.35, rx: -Math.sin(a) * 0.35 }));
    }
    return g;
  }
  g.add(leafyTuft(0x6fbf3f, 1.1));
  if (stage === 2) {
    // Orange tip showing above the soil.
    g.add(cone(0.07, 0.1, 0xff9a3c, { y: 0.03, rx: Math.PI }));
    return g;
  }
  // Ripe: tall leafy carrot, orange root half out of the ground.
  const root = cone(0.09, 0.3, 0xff9a3c, { y: 0.08, rx: Math.PI });
  g.add(root);
  g.add(tube(0.025, 0.025, 0.06, 0x4f9e3a, { y: 0.26 }));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(cone(0.03, 0.34, 0x7ec850, { x: Math.cos(a) * 0.06, y: 0.4, z: Math.sin(a) * 0.06, rz: Math.cos(a) * 0.3, rx: -Math.sin(a) * 0.3 }));
  }
  return g;
}

function strawberry(stage) {
  const g = group();
  if (stage === 0) return sprout(0x4f9e3a);
  if (stage === 1) {
    // Bush: three overlapping leafy balls.
    g.add(squashedBall(0.14, 0x4f9e3a, { y: 0.12, sy: 0.75 }));
    g.add(squashedBall(0.1, 0x5da83f, { x: 0.1, y: 0.1, z: 0.05, sy: 0.7 }));
    g.add(squashedBall(0.1, 0x5da83f, { x: -0.1, y: 0.1, z: -0.04, sy: 0.7 }));
    return g;
  }
  g.add(squashedBall(0.15, 0x4f9e3a, { y: 0.13, sy: 0.75 }));
  g.add(squashedBall(0.11, 0x5da83f, { x: 0.11, y: 0.11, z: 0.05, sy: 0.7 }));
  if (stage === 2) {
    // White flowers with yellow centres.
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const fx = Math.cos(a) * 0.13, fz = Math.sin(a) * 0.13;
      g.add(squashedBall(0.045, 0xffffff, { x: fx, y: 0.26, z: fz, sy: 0.4 }));
      g.add(ball(0.02, 0xffd23c, { x: fx, y: 0.28, z: fz }));
    }
    return g;
  }
  // Ripe: red glossy berries nestled ON the bush, each with a green calyx star.
  const berrySpots = [
    [0.13, 0.2, 0.06], [-0.12, 0.2, 0.08], [0.02, 0.22, -0.13], [0.1, 0.2, -0.1], [-0.06, 0.21, 0.12],
  ];
  for (const [bx, by, bz] of berrySpots) {
    g.add(ball(0.055, 0xe83a4a, { mat: gloss(0xe83a4a, { rough: 0.25 }), x: bx, y: by, z: bz }));
    g.add(squashedBall(0.028, 0x4f9e3a, { x: bx, y: by + 0.055, z: bz, sy: 0.5 }));
    g.add(ball(0.011, 0xffd23c, { x: bx + 0.02, y: by + 0.01, z: bz + 0.045 }));
    g.add(ball(0.011, 0xffd23c, { x: bx - 0.02, y: by - 0.01, z: bz + 0.045 }));
  }
  g.add(ball(0.06, 0xe83a4a, { mat: gloss(0xe83a4a, { rough: 0.25 }), x: 0.05, y: 0.24, z: 0.08 }));
  g.add(squashedBall(0.03, 0x4f9e3a, { x: 0.05, y: 0.3, z: 0.08, sy: 0.5 }));
  return g;
}

function sunflower(stage) {
  const g = group();
  if (stage === 0) return sprout(0x7ec850);
  if (stage === 1) {
    g.add(tube(0.035, 0.045, 0.5, 0x4f9e3a, { y: 0.25 }));
    g.add(leaf(-0.1, 0.3, 0, 1.1, 0x7ec850, 0.8));
    g.add(leaf(0.1, 0.38, 0, 1.1, 0x7ec850, -0.8));
    return g;
  }
  g.add(tube(0.04, 0.05, 0.72, 0x4f9e3a, { y: 0.36 }));
  g.add(leaf(-0.11, 0.42, 0, 1.2, 0x7ec850, 0.8));
  g.add(leaf(0.11, 0.52, 0, 1.2, 0x7ec850, -0.8));
  if (stage === 2) {
    // Bud: a green ball with petal tips starting to show.
    g.add(squashedBall(0.1, 0x5da83f, { y: 0.78, sy: 0.9 }));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.add(cone(0.03, 0.08, 0xffd23c, { x: Math.cos(a) * 0.09, y: 0.78, z: Math.sin(a) * 0.09, rz: Math.cos(a) * 1.2, rx: -Math.sin(a) * 1.2 }));
    }
    return g;
  }
  // Ripe: big yellow face with a brown centre, tilted to the sun.
  const face = group();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    face.add(squashedBall(0.07, 0xffd23c, { x: Math.cos(a) * 0.2, y: Math.sin(a) * 0.2, z: 0, sy: 1, sz: 0.4, rz: a }));
  }
  face.add(squashedBall(0.14, 0x6b4423, { z: 0.02, sy: 1, sz: 0.45 }));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    face.add(ball(0.018, 0x3a2412, { x: Math.cos(a) * 0.07, y: Math.sin(a) * 0.07, z: 0.09 }));
  }
  face.position.set(0, 0.82, 0);
  face.rotation.set(-0.35, 0, 0.15);
  g.add(face);
  return g;
}

function pumpkin(stage) {
  const g = group();
  if (stage === 0) return sprout(0x5da83f);
  if (stage === 1) {
    // Vine: a curved tube snaking over the soil with leaves.
    const vine = tube(0.02, 0.02, 0.5, 0x4f9e3a, { x: 0.1, y: 0.05, z: 0.05, rz: Math.PI / 2 - 0.15 });
    g.add(vine);
    g.add(leaf(-0.05, 0.12, 0.08, 1.2, 0x5da83f, 0.6));
    g.add(leaf(0.18, 0.12, -0.05, 1.2, 0x5da83f, -0.6));
    g.add(leaf(0.05, 0.14, -0.12, 1.0, 0x7ec850, 0.3));
    return g;
  }
  g.add(leaf(-0.08, 0.1, 0.06, 1.2, 0x5da83f, 0.6));
  g.add(leaf(0.12, 0.1, -0.04, 1.2, 0x5da83f, -0.6));
  if (stage === 2) {
    g.add(squashedBall(0.11, 0x7ec850, { y: 0.09, sy: 0.85 }));
    return g;
  }
  // Ripe: big ribbed orange pumpkin — lathe profile with ribs, woody stem.
  const profile = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const y = t * 0.34;
    const r = 0.24 * Math.sin(Math.PI * (0.12 + 0.76 * t)) ** 0.7;
    profile.push([Math.max(r, 0.01), y]);
  }
  const body = lathe(profile, 0xff7a1a, { y: 0.02 });
  g.add(body);
  // Ribs: vertical tori hugging the pumpkin's curve, one per slice.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    const rib = torus(0.2, 0.013, 0xd95f0a, { y: 0.19, ry: a });
    rib.scale.set(1.22, 0.85, 1);
    g.add(rib);
  }
  g.add(tube(0.03, 0.045, 0.12, 0x6b4423, { y: 0.4, rz: 0.2 }));
  g.add(leaf(0.1, 0.36, 0.05, 0.9, 0x5da83f, -0.7));
  return g;
}

const BUILDERS = { radish, carrot, strawberry, sunflower, pumpkin };

/** Build one crop at one stage. Throws on an unknown crop id. */
export function buildCrop(cropId, stage) {
  const fn = BUILDERS[cropId];
  if (!fn) throw new Error('unknown crop: ' + cropId);
  return fn(Math.max(0, Math.min(3, stage | 0)));
}

/** A ripe crop glows: attach a warm pulsing point light (used by the game). */
export function ripeGlow(color = 0xffd23c) {
  const light = new THREE.PointLight(color, 0.6, 1.6);
  light.position.y = 0.4;
  return light;
}

export { CROPS };
