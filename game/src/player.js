// Bloomvale player — Moss, movement, facing, and the watering can in hand.
// WASD / arrows move Moss around the garden; Space plants, waters or
// harvests the bed Moss faces; the can stays in the right hand at all times.

import * as THREE from '../vendor/three.module.min.js';
import { buildMoss } from './assets/hero.js';

const SPEED = 4.2;
const BOUNDS = { x: 7.0, z: 5.0 };

/** Create Moss and his starting spot (by the gate, facing into the garden). */
export function createPlayer(scene) {
  const group = buildMoss();
  group.position.set(0, 0, 3.8);
  group.rotation.y = Math.PI;
  scene.add(group);
  return {
    group,
    pos: new THREE.Vector3(0, 0, 3.8),
    facing: Math.PI,
    moving: false,
    bobPhase: 0,
  };
}

/** Move Moss with the input axes; clamps to the garden. Returns true if moved. */
export function movePlayer(player, ix, iz, dt) {
  if (!ix && !iz) {
    player.moving = false;
    return false;
  }
  const len = Math.hypot(ix, iz) || 1;
  const nx = ix / len, nz = iz / len;
  player.pos.x = Math.max(-BOUNDS.x, Math.min(BOUNDS.x, player.pos.x + nx * SPEED * dt));
  player.pos.z = Math.max(-BOUNDS.z, Math.min(BOUNDS.z, player.pos.z + nz * SPEED * dt));
  player.facing = Math.atan2(nx, nz);
  player.group.position.copy(player.pos);
  player.group.rotation.y = player.facing;
  player.moving = true;
  // A gentle bob while walking.
  player.bobPhase += dt * 12;
  player.group.position.y = Math.abs(Math.sin(player.bobPhase)) * 0.05;
  return true;
}

/** Stop the walk bob when Moss stands still. */
export function idlePlayer(player) {
  player.group.position.y = 0;
  player.moving = false;
}

/** The bed Moss is standing closest to (within reach), or -1. */
export function nearestBed(player, bedPositions, reach = 2.2) {
  let best = -1, bestD = reach;
  bedPositions.forEach((p, i) => {
    const d = Math.hypot(player.pos.x - p.x, player.pos.z - p.z);
    if (d < bestD) { bestD = d; best = i; }
  });
  return best;
}

/** Face Moss toward a point (used after clicking a bed). */
export function faceToward(player, x, z) {
  const dx = x - player.pos.x, dz = z - player.pos.z;
  player.facing = Math.atan2(dx, dz);
  player.group.rotation.y = player.facing;
}
