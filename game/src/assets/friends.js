// Bloomvale friends — the garden's helpers and ambience.
// Ladybug (eats aphids), robin (hops along the fence), bees (boost crops
// near the hive). All glossy, round, toy-like; the ladybug is the friend NPC.

import * as THREE from '../../vendor/three.module.min.js';
import { COLORS, std, gloss, ball, squashedBall, capsule, tube, cone, torus, box, group, eyes } from '../materials.js';

/** Ladybug: glossy red dome, black dots, tiny wings. Friend NPC. */
export function buildLadybug() {
  const g = group();
  const shell = gloss(0xe83a2a, { rough: 0.18 });
  // Dome body, slightly flattened.
  g.add(squashedBall(0.14, 0xe83a2a, { mat: shell, y: 0.07, sy: 0.7 }));
  // Head: small black ball at the front.
  g.add(ball(0.06, 0x222222, { mat: gloss(0x222222, { rough: 0.2 }), y: 0.07, z: 0.13 }));
  // Centre seam.
  g.add(box(0.008, 0.02, 0.24, 0x222222, { y: 0.15, z: -0.01 }));
  // Black dots on the shell.
  const dots = [[-0.07, 0.15, 0.02], [0.07, 0.15, 0.02], [-0.08, 0.13, -0.06], [0.08, 0.13, -0.06], [0, 0.16, -0.1]];
  for (const [x, y, z] of dots) {
    g.add(squashedBall(0.022, 0x222222, { x, y, z, sy: 0.5 }));
  }
  // Tiny wings peeking out at the back.
  for (const s of [-1, 1]) {
    g.add(squashedBall(0.05, 0x9fdcff, { mat: gloss(0x9fdcff, { rough: 0.15 }), x: s * 0.06, y: 0.06, z: -0.13, sy: 0.25, sz: 1.2 }));
  }
  // Little legs.
  for (const s of [-1, 1]) {
    for (const z of [-0.06, 0.02, 0.09]) {
      g.add(tube(0.008, 0.008, 0.07, 0x222222, { x: s * 0.13, y: 0.03, z, rz: s * 1.1 }));
    }
  }
  return g;
}

/** Robin: round brown bird, red breast, hops along the fence. Ambience NPC. */
export function buildRobin() {
  const g = group();
  const brown = std(0x8a6a4a, { rough: 0.7 });
  // Body: a plump teardrop leaning forward.
  const body = squashedBall(0.14, 0x8a6a4a, { mat: brown, y: 0.16, sy: 1.05, sz: 1.15 });
  body.rotation.x = 0.25;
  g.add(body);
  // Red breast patch, pushed forward so it shows from the front.
  g.add(squashedBall(0.1, 0xe85a3a, { y: 0.15, z: 0.13, sy: 0.9, sz: 0.45 }));
  // Head with beak.
  g.add(ball(0.09, 0x8a6a4a, { mat: brown, y: 0.32, z: 0.08 }));
  g.add(cone(0.03, 0.09, 0xffd23c, { y: 0.31, z: 0.19, rx: Math.PI / 2 }));
  eyes(g, 0, 0.34, 0.15, 0.05, 0.025);
  // Wings folded at the sides.
  for (const s of [-1, 1]) {
    g.add(squashedBall(0.07, 0x6e5238, { x: s * 0.13, y: 0.17, z: -0.02, sy: 1.1, sz: 0.6, rz: s * 0.2 }));
  }
  // Tail: a flat fan of rounded feathers pointing back.
  g.add(squashedBall(0.08, 0x6e5238, { y: 0.14, z: -0.18, sy: 0.25, sz: 1.4, rx: 0.5 }));
  // Skinny legs.
  for (const s of [-1, 1]) {
    g.add(tube(0.012, 0.012, 0.08, 0xffd23c, { x: s * 0.05, y: 0.04, z: 0.02 }));
  }
  return g;
}

/** A bee: fuzzy yellow-black striped ball with translucent wings. */
export function buildBee() {
  const g = group();
  const body = squashedBall(0.06, 0xffd23c, { y: 0.08, sz: 1.3 });
  g.add(body);
  // Black stripes: vertical rings around the body's long axis (Z).
  for (const z of [-0.02, 0.03]) {
    g.add(torus(0.058, 0.012, 0x222222, { y: 0.08, z }));
  }
  g.add(ball(0.035, 0x222222, { y: 0.08, z: 0.09 }));
  // Wings: two translucent white flattened balls.
  for (const s of [-1, 1]) {
    g.add(squashedBall(0.05, 0xffffff, { mat: gloss(0xffffff, { rough: 0.1 }), x: s * 0.05, y: 0.14, z: -0.01, sy: 0.2, rz: s * 0.5 }));
  }
  return g;
}
