// Bloomvale hero — Moss, the round kid gardener.
// Straw hat, freckles, green overalls, boots, and a watering can in the right
// hand. Chunky rounded Toy Story forms throughout; nothing flat.

import * as THREE from '../../vendor/three.module.min.js';
import { COLORS, std, gloss, ball, squashedBall, capsule, tube, cone, torus, group, eyes, put } from '../materials.js';

/** The chunky toy watering can — also the in-hand prop in every screenshot. */
export function buildWateringCan() {
  const can = group();
  const bodyMat = gloss(0x4ecdc4, { rough: 0.3 });
  const body = tube(0.16, 0.19, 0.3, 0x4ecdc4, { mat: bodyMat, y: 0.15 });
  can.add(body);
  // Rounded top cap and bottom rim.
  can.add(squashedBall(0.16, 0x4ecdc4, { mat: bodyMat, y: 0.3, sy: 0.45 }));
  can.add(torus(0.185, 0.02, 0x3aa89f, { x: 0, y: 0.01, rx: Math.PI / 2 }));
  // Spout: angled tube rising from the side, with a rose head.
  const spout = tube(0.035, 0.05, 0.34, 0x4ecdc4, { mat: bodyMat, x: 0.26, y: 0.28, rz: -0.9 });
  can.add(spout);
  const rose = squashedBall(0.075, 0x3aa89f, { x: 0.4, y: 0.4, sy: 0.6 });
  can.add(rose);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    can.add(ball(0.012, 0x9ff5ec, { x: 0.4 + Math.cos(a) * 0.045, y: 0.44, z: Math.sin(a) * 0.045 }));
  }
  // Handle: a half-torus arch over the top.
  can.add(torus(0.13, 0.025, 0xffd23c, { x: -0.05, y: 0.32, ry: Math.PI / 2, arc: Math.PI }));
  // Water droplets caught mid-pour.
  for (let i = 0; i < 4; i++) {
    can.add(ball(0.018, 0x9fdcff, { mat: gloss(0x9fdcff, { rough: 0.1 }), x: 0.44 + i * 0.02, y: 0.36 - i * 0.05, z: (i % 2 ? 0.02 : -0.02) }));
  }
  return can;
}

/** Moss, ~1.15 units tall, facing +Z. */
export function buildMoss() {
  const moss = group();

  // Boots: two chunky brown rounded boots.
  for (const s of [-1, 1]) {
    moss.add(squashedBall(0.11, 0x7d5233, { x: s * 0.13, y: 0.08, sy: 0.7, sz: 1.25 }));
    moss.add(tube(0.085, 0.1, 0.14, 0x7d5233, { x: s * 0.13, y: 0.2 }));
  }
  // Overalls: round green body, slightly squashed.
  const body = squashedBall(0.3, 0x3f9e4d, { y: 0.52, sy: 1.05 });
  moss.add(body);
  // Overall straps over the shoulders.
  for (const s of [-1, 1]) {
    moss.add(tube(0.035, 0.035, 0.3, 0x2f7d3c, { x: s * 0.13, y: 0.78, z: 0.16, rx: -0.35 }));
  }
  // Shirt sleeves: cream puffs at the shoulders.
  for (const s of [-1, 1]) {
    moss.add(ball(0.11, 0xfff6e3, { x: s * 0.3, y: 0.68 }));
  }
  // Arms: green capsules angled down; right arm reaches forward holding the can.
  const armL = capsule(0.07, 0.2, 0x3f9e4d, { x: -0.36, y: 0.55, z: 0.05, rz: 0.5 });
  moss.add(armL);
  moss.add(ball(0.075, COLORS.skin, { x: -0.46, y: 0.42, z: 0.08 }));
  const armR = capsule(0.07, 0.2, 0x3f9e4d, { x: 0.34, y: 0.58, z: 0.14, rz: -0.7, rx: -0.5 });
  moss.add(armR);
  moss.add(ball(0.075, COLORS.skin, { x: 0.42, y: 0.48, z: 0.3 }));
  // Head: big round skin sphere.
  const head = ball(0.27, COLORS.skin, { y: 1.02 });
  moss.add(head);
  // Cheeks and freckles.
  for (const s of [-1, 1]) {
    moss.add(squashedBall(0.045, 0xff9eb0, { x: s * 0.17, y: 0.97, z: 0.2, sy: 0.7 }));
    for (let i = 0; i < 3; i++) {
      moss.add(ball(0.011, 0xb07a45, { x: s * (0.13 + i * 0.025), y: 1.0 - (i % 2) * 0.02, z: 0.245 }));
    }
  }
  // Eyes: glossy white + pupils, looking forward.
  eyes(moss, 0, 1.06, 0.22, 0.1, 0.05);
  // Smile: a thin torus arc, warm brown.
  const smile = torus(0.08, 0.012, 0x8a5a33, { x: 0, y: 0.94, z: 0.235, rx: 0.15, arc: Math.PI * 0.9 });
  smile.rotation.z = Math.PI + (Math.PI - Math.PI * 0.9) / 2;
  moss.add(smile);
  // Nose: tiny round button.
  moss.add(ball(0.035, 0xf2b98a, { x: 0, y: 1.0, z: 0.26 }));
  // Straw hat: wide brim disc + domed crown + brown band.
  const strawMat = std(0xe8c96a, { rough: 0.8 });
  const brim = tube(0.34, 0.36, 0.035, 0xe8c96a, { mat: strawMat, y: 1.24 });
  moss.add(brim);
  const crown = squashedBall(0.2, 0xe8c96a, { mat: strawMat, y: 1.3, sy: 0.62 });
  moss.add(crown);
  moss.add(torus(0.2, 0.022, 0x3f9e4d, { y: 1.26, rx: Math.PI / 2 }));
  // A little sprout tucked in the hat band — Moss's signature.
  moss.add(tube(0.012, 0.012, 0.09, 0x4f9e3a, { x: 0.16, y: 1.36, z: 0.08, rz: -0.3 }));
  moss.add(squashedBall(0.045, 0x7ec850, { x: 0.19, y: 1.41, z: 0.08, sy: 0.45, rz: -0.4 }));

  // Watering can in the right hand, tilted as if mid-pour.
  const can = buildWateringCan();
  can.position.set(0.46, 0.32, 0.34);
  can.rotation.set(0.15, 0, -0.35);
  can.scale.setScalar(0.85);
  moss.add(can);

  return moss;
}
