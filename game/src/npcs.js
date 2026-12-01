// Bloomvale NPCs — ladybug, robin and bees, the garden's friends.
// The ladybug visits and eats aphids off a bed. Bees orbit the hive and boost
// the crops growing near it. The robin hops along the fence for ambience.

import { PESTS } from './config.js';

/** Roll the day's ladybug visit: it clears aphids from one bed. */
export function maybeVisitLadybug(state, rng) {
  if (!rng.chance(PESTS.ladybugChancePerDay)) return -1;
  const aphidBeds = state.beds.map((b, i) => (b.aphids ? i : -1)).filter((i) => i >= 0);
  const target = aphidBeds.length
    ? aphidBeds[Math.floor(rng.next() * aphidBeds.length)]
    : Math.floor(rng.next() * state.beds.length);
  state.beds[target].aphids = false;
  state.ladybug = { bed: target, timer: 12 };
  return target;
}

/** Tick the ladybug's visit timer. Returns true when it flies off. */
export function tickLadybug(state, dt) {
  if (!state.ladybug) return false;
  state.ladybug.timer -= dt;
  if (state.ladybug.timer > 0) return false;
  state.ladybug = null;
  return true;
}

/** Beds near the beehive grow one extra growth point a day (bee boost). */
export function beeBoostBeds(state, hivePos, radius = 3.6) {
  const boosted = [];
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    const dx = bed.pos.x - hivePos.x;
    const dz = bed.pos.z - hivePos.z;
    if (dx * dx + dz * dz <= radius * radius) boosted.push(i);
  }
  return boosted;
}
