// Bloomvale pests — the things that eat the garden.
// Weeds (spiky dark tufts with tiny purple flowers), the grey rabbit that
// nibbles ripe crops, and aphids (tiny green dots on leaves). All rounded
// toy forms; the rabbit is the pest NPC, the weeds are clickable hazards.

import * as THREE from '../../vendor/three.module.min.js';
import { COLORS, std, gloss, ball, squashedBall, capsule, tube, cone, box, group, eyes } from '../materials.js';

/** Weeds: spiky dark-green tuft with tiny purple flowers. */
export function buildWeeds() {
  const g = group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const x = Math.cos(a) * 0.12, z = Math.sin(a) * 0.12;
    g.add(cone(0.045, 0.32, 0x2f6b2a, { x, y: 0.16, z, rz: Math.cos(a) * 0.35, rx: -Math.sin(a) * 0.35 }));
  }
  g.add(cone(0.05, 0.38, 0x356b2e, { y: 0.19 }));
  // Tiny purple flowers nestled INTO the top of the tuft (not floating above).
  const flowerSpots = [[0.07, 0.29, 0.02], [-0.07, 0.29, 0.03], [0, 0.29, -0.07]];
  for (const [fx, fy, fz] of flowerSpots) {
    g.add(ball(0.04, 0x9b7ede, { x: fx, y: fy, z: fz }));
  }
  g.add(ball(0.042, 0xb79bf0, { y: 0.34 }));
  return g;
}

/** The rabbit: round grey bunny, long ears, pink nose, twitchy. Pest NPC. */
export function buildRabbit() {
  const g = group();
  const fur = std(0xb8bcc4, { rough: 0.75 });
  const furLight = std(0xd8dbe0, { rough: 0.75 });
  // Body: a plump egg-shaped ball, sitting up.
  const body = squashedBall(0.3, 0xb8bcc4, { mat: fur, y: 0.32, sy: 1.05 });
  g.add(body);
  // Belly patch.
  g.add(squashedBall(0.2, 0xd8dbe0, { mat: furLight, y: 0.3, z: 0.14, sy: 1.0, sz: 0.5 }));
  // Head: round, slightly forward.
  g.add(ball(0.2, 0xb8bcc4, { mat: fur, y: 0.68, z: 0.08 }));
  // Long ears: tall flattened capsules, pink inside.
  for (const s of [-1, 1]) {
    g.add(capsule(0.055, 0.3, 0xb8bcc4, { mat: fur, x: s * 0.1, y: 0.98, z: 0.05, rz: s * -0.18 }));
    g.add(capsule(0.028, 0.22, 0xff9ec4, { x: s * 0.1, y: 0.97, z: 0.1, rz: s * -0.18 }));
  }
  // Eyes, pink nose, buck teeth.
  eyes(g, 0, 0.72, 0.24, 0.08, 0.04);
  g.add(squashedBall(0.035, 0xff8fa8, { x: 0, y: 0.65, z: 0.27, sy: 0.7 }));
  g.add(box(0.05, 0.05, 0.02, 0xffffff, { x: 0, y: 0.6, z: 0.26 }));
  // Front paws tucked up, hind feet flat.
  for (const s of [-1, 1]) {
    g.add(ball(0.06, 0xb8bcc4, { mat: fur, x: s * 0.09, y: 0.28, z: 0.24 }));
    g.add(squashedBall(0.09, 0xb8bcc4, { mat: fur, x: s * 0.16, y: 0.07, z: 0.18, sy: 0.5, sz: 1.4 }));
  }
  // Puffy tail.
  g.add(ball(0.09, 0xffffff, { x: 0, y: 0.3, z: -0.28 }));
  return g;
}

/** Aphids: a cluster of tiny glossy green dots on a leaf (the ladybug's lunch). */
export function buildAphids() {
  const g = group();
  const mat = gloss(0x7ec850, { rough: 0.3 });
  const spots = [[0, 0.05, 0], [0.06, 0.06, 0.03], [-0.05, 0.06, 0.04], [0.02, 0.05, -0.05], [-0.03, 0.06, -0.03]];
  for (const [x, y, z] of spots) {
    g.add(ball(0.02, 0x7ec850, { mat, x, y, z }));
  }
  return g;
}
