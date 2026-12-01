// Bloomvale props — the garden's furniture.
// Scarecrow, beehive, white picket fence + arched gate, compost bin, paper
// lantern, seed packets and the harvest basket. All chunky and rounded.

import * as THREE from '../../vendor/three.module.min.js';
import { COLORS, std, gloss, ball, squashedBall, capsule, tube, cone, torus, lathe, box, group, eyes } from '../materials.js';
import { CROP_ORDER, CROPS } from '../config.js';

/** Scarecrow: straw hat, plaid shirt, straw arms, friendly face. */
export function buildScarecrow() {
  const g = group();
  const strawMat = std(0xe8c96a, { rough: 0.85 });
  // Post and crossbar.
  g.add(tube(0.05, 0.06, 1.7, 0x7d5233, { y: 0.85 }));
  g.add(tube(0.04, 0.04, 1.3, 0x7d5233, { y: 1.25, rz: Math.PI / 2 }));
  // Plaid shirt: a rounded box body with a red-check feel (red + cream bands).
  g.add(box(0.7, 0.55, 0.28, 0xc94f4f, { y: 1.15 }));
  g.add(box(0.72, 0.08, 0.3, 0xfff6e3, { y: 1.3 }));
  g.add(box(0.72, 0.08, 0.3, 0xfff6e3, { y: 1.05 }));
  // Straw arms bursting from the sleeves.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      g.add(cone(0.02, 0.28, 0xe8c96a, { mat: strawMat, x: s * 0.68, y: 1.25 + Math.sin(a) * 0.05, z: Math.cos(a) * 0.05, rz: s * 1.35 }));
    }
    g.add(ball(0.06, 0xe8c96a, { mat: strawMat, x: s * 0.62, y: 1.25 }));
  }
  // Head: a burlap ball with a stitched smile and button eyes.
  g.add(ball(0.26, 0xe8d5a8, { y: 1.72 }));
  g.add(ball(0.03, 0x222222, { x: -0.09, y: 1.76, z: 0.23 }));
  g.add(ball(0.03, 0x222222, { x: 0.09, y: 1.76, z: 0.23 }));
  g.add(squashedBall(0.04, 0xff9eb0, { x: -0.16, y: 1.68, z: 0.2, sy: 0.7 }));
  g.add(squashedBall(0.04, 0xff9eb0, { x: 0.16, y: 1.68, z: 0.2, sy: 0.7 }));
  const smile = torus(0.07, 0.01, 0x8a5a33, { y: 1.66, z: 0.22, arc: Math.PI * 0.9 });
  smile.rotation.z = Math.PI + (Math.PI - Math.PI * 0.9) / 2;
  g.add(smile);
  // Straw hat on top.
  g.add(tube(0.34, 0.36, 0.04, 0xe8c96a, { mat: strawMat, y: 1.92 }));
  g.add(squashedBall(0.19, 0xe8c96a, { mat: strawMat, y: 1.98, sy: 0.6 }));
  // Straw tuft bursting from the collar.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(cone(0.02, 0.2, 0xe8c96a, { mat: strawMat, x: Math.cos(a) * 0.08, y: 1.5, z: Math.sin(a) * 0.08, rz: Math.cos(a) * 0.5, rx: -Math.sin(a) * 0.5 }));
  }
  return g;
}

/** Beehive: a stacked golden skep with a little entrance hole. */
export function buildBeehive() {
  const g = group();
  const honey = std(0xe8b93c, { rough: 0.7 });
  // Skep: three stacked lathe rings, widest at the bottom.
  const rings = [
    { r: 0.34, y: 0.0, h: 0.22 },
    { r: 0.28, y: 0.2, h: 0.2 },
    { r: 0.2, y: 0.38, h: 0.18 },
  ];
  for (const ring of rings) {
    const profile = [[0.01, 0], [ring.r * 0.9, 0.01], [ring.r, ring.h * 0.55], [ring.r * 0.85, ring.h], [0.01, ring.h]];
    g.add(lathe(profile, 0xe8b93c, { y: ring.y }));
  }
  // Entrance hole: a dark round arch.
  g.add(squashedBall(0.07, 0x3a2412, { y: 0.1, z: 0.3, sy: 1.1, sz: 0.4 }));
  // A little leaf roof on top.
  g.add(cone(0.22, 0.16, 0x4f9e3a, { y: 0.62 }));
  g.add(ball(0.05, 0xffd23c, { y: 0.72 }));
  return g;
}

/** One picket: a pointed white slat. */
function picket(x, z, h = 0.7) {
  const g = group();
  g.add(box(0.12, h, 0.04, 0xfff6e3, { x, y: h / 2, z }));
  g.add(cone(0.09, 0.12, 0xfff6e3, { x, y: h + 0.05, z, rx: 0, seg: 4 }));
  return g;
}

/** White picket fence run of a given length (along X), with two rails. */
export function buildFence(length = 8) {
  const g = group();
  const n = Math.floor(length / 0.32);
  for (let i = 0; i <= n; i++) {
    g.add(picket(-length / 2 + i * 0.32, 0));
  }
  g.add(box(length, 0.06, 0.03, 0xfff6e3, { y: 0.2 }));
  g.add(box(length, 0.06, 0.03, 0xfff6e3, { y: 0.5 }));
  return g;
}

/** Arched gate with a "Bloomvale" sign board. */
export function buildGate() {
  const g = group();
  // Two posts with ball tops.
  for (const s of [-1, 1]) {
    g.add(tube(0.09, 0.11, 1.5, 0xfff6e3, { x: s * 0.9, y: 0.75 }));
    g.add(ball(0.12, 0xfff6e3, { x: s * 0.9, y: 1.55 }));
  }
  // Arch: a half-torus over the top.
  g.add(torus(0.9, 0.07, 0xfff6e3, { y: 1.5, arc: Math.PI }));
  // Sign board hanging from the arch.
  g.add(box(1.1, 0.34, 0.06, 0xa9744f, { y: 1.35 }));
  g.add(box(1.0, 0.26, 0.07, 0xfff6e3, { y: 1.35 }));
  // Gate leaves: low picket doors, slightly open.
  for (const s of [-1, 1]) {
    const door = group();
    for (let i = 0; i < 4; i++) door.add(picket(-0.3 + i * 0.2, 0, 0.55));
    door.add(box(0.8, 0.05, 0.03, 0xfff6e3, { y: 0.42 }));
    door.position.set(s * 0.45, 0, 0);
    door.rotation.y = s * -0.5;
    g.add(door);
  }
  return g;
}

/** Compost bin: wooden slatted bin with steam wisps and a leaf pile. */
export function buildCompost() {
  const g = group();
  const woodMat = std(0xa9744f, { rough: 0.85 });
  // Slatted walls: gaps between planks read as slats.
  for (let i = 0; i < 4; i++) {
    const y = 0.12 + i * 0.2;
    g.add(box(0.9, 0.14, 0.06, 0xa9744f, { mat: woodMat, y, z: -0.42 }));
    g.add(box(0.9, 0.14, 0.06, 0xa9744f, { mat: woodMat, y, z: 0.42 }));
    g.add(box(0.06, 0.14, 0.78, 0xa9744f, { mat: woodMat, x: -0.42, y }));
    g.add(box(0.06, 0.14, 0.78, 0xa9744f, { mat: woodMat, x: 0.42, y }));
  }
  // Corner posts with ball caps.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(tube(0.05, 0.05, 0.85, 0x7d5233, { x: sx * 0.44, y: 0.42, z: sz * 0.44 }));
    g.add(ball(0.06, 0x7d5233, { x: sx * 0.44, y: 0.88, z: sz * 0.44 }));
  }
  // Leaf pile inside, mounded up.
  g.add(squashedBall(0.36, 0x5da83f, { y: 0.78, sy: 0.5 }));
  g.add(squashedBall(0.24, 0x7ec850, { x: 0.15, y: 0.82, z: 0.08, sy: 0.45 }));
  g.add(squashedBall(0.2, 0xe8c96a, { x: -0.14, y: 0.8, z: -0.1, sy: 0.4 }));
  // Steam wisps: translucent white spheres rising.
  for (let i = 0; i < 3; i++) {
    g.add(ball(0.06, 0xffffff, { mat: std(0xffffff, { transparent: true, opacity: 0.45, rough: 1 }), x: -0.1 + i * 0.12, y: 1.05 + i * 0.12, z: 0 }));
  }
  return g;
}

/** Lantern: a round paper lantern on a post, warm glow at night. */
export function buildLantern() {
  const g = group();
  g.add(tube(0.05, 0.07, 1.3, 0x3a2a1a, { y: 0.65 }));
  g.add(ball(0.07, 0x3a2a1a, { y: 1.32 }));
  // Paper lantern: a round glowing ball with ribbed rings and cap finials.
  const paper = squashedBall(0.24, 0xffd9a0, { mat: std(0xffd9a0, { emissive: 0xff9a3c, emissiveIntensity: 0.35, rough: 0.9 }), y: 1.53, sy: 1.12 });
  g.add(paper);
  // Rib rings hugging the ball at three heights.
  for (const [ry, rr] of [[1.4, 0.21], [1.53, 0.24], [1.66, 0.21]]) {
    g.add(torus(rr, 0.012, 0xe8a860, { y: ry, rx: Math.PI / 2 }));
  }
  g.add(tube(0.05, 0.05, 0.06, 0x3a2a1a, { y: 1.34 }));
  g.add(tube(0.05, 0.05, 0.06, 0x3a2a1a, { y: 1.72 }));
  // Warm light for the night (the game toggles its intensity).
  const light = new THREE.PointLight(0xffb45e, 0.0, 5);
  light.position.set(0, 1.55, 0);
  light.name = 'lanternLight';
  g.add(light);
  return g;
}

/** Five colourful seed packets, one per crop, fanned out. */
export function buildSeedPackets() {
  const g = group();
  const packetColors = [0xe84a6a, 0xff9a3c, 0xe83a4a, 0xffd23c, 0xff7a1a];
  CROP_ORDER.forEach((id, i) => {
    const p = group();
    p.add(box(0.34, 0.46, 0.04, packetColors[i], { y: 0.23 }));
    // Folded top flap.
    p.add(box(0.34, 0.08, 0.05, 0xffffff, { y: 0.46 }));
    // White label with a coloured dot of the crop.
    p.add(box(0.24, 0.2, 0.05, 0xffffff, { y: 0.26 }));
    p.add(ball(0.06, CROPS[id].color, { mat: gloss(CROPS[id].color, { rough: 0.3 }), y: 0.26, z: 0.04 }));
    p.add(ball(0.03, 0x7ec850, { x: 0.05, y: 0.32, z: 0.04 }));
    p.position.set(-0.85 + i * 0.43, 0, 0);
    p.rotation.y = -0.25 + i * 0.12;
    p.rotation.z = (i - 2) * -0.03;
    g.add(p);
  });
  return g;
}

/** Harvest basket: woven, overflowing with produce. */
export function buildHarvestBasket() {
  const g = group();
  // Basket: a lathe bowl with a woven look (two-tone rings).
  const profile = [[0.01, 0], [0.28, 0.02], [0.34, 0.18], [0.38, 0.34], [0.36, 0.38]];
  g.add(lathe(profile, 0xc99a68, { y: 0 }));
  // Woven rings.
  for (let i = 0; i < 3; i++) {
    g.add(torus(0.3 + i * 0.025, 0.018, 0xa9744f, { y: 0.1 + i * 0.1, rx: Math.PI / 2 }));
  }
  // Dark inner bottom so the open top does not show the grass through.
  g.add(squashedBall(0.3, 0x5d3a20, { y: 0.3, sy: 0.3 }));
  // Handle arch.
  g.add(torus(0.3, 0.03, 0x7d5233, { y: 0.36, arc: Math.PI }));
  // Overflowing produce: pumpkins, carrots, berries, sunflowers.
  g.add(squashedBall(0.14, 0xff7a1a, { x: -0.1, y: 0.42, z: 0.05, sy: 0.85 }));
  g.add(cone(0.06, 0.22, 0xff9a3c, { x: 0.12, y: 0.46, z: -0.05, rx: Math.PI * 0.8 }));
  g.add(ball(0.07, 0xe83a4a, { mat: gloss(0xe83a4a, { rough: 0.25 }), x: 0.05, y: 0.44, z: 0.12 }));
  g.add(ball(0.07, 0xe84a6a, { mat: gloss(0xe84a6a, { rough: 0.3 }), x: -0.02, y: 0.48, z: -0.12 }));
  g.add(leafDot(0.16, 0.5, 0.02));
  return g;
}

function leafDot(x, y, z) {
  return squashedBall(0.05, 0x7ec850, { x, y, z, sy: 0.4, rz: 0.5 });
}
