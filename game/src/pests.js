// Bloomvale pests — weeds, aphids and the rabbit.
// Weeds sprout at random and block growth until pulled (pulling earns a coin
// at the compost). Aphids stall a crop from Day 4 until the ladybug eats them.
// The rabbit hops in, picks a bed with a ripe crop, and nibbles it unless
// shooed (click it). All three are the garden's daily trouble.

import { PESTS } from './config.js';

/** Roll the day's weed sprouts: each empty-ish bed has a chance to go weedy. */
export function sproutWeeds(state, rng) {
  const sprouted = [];
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (!bed.weeds && rng.chance(PESTS.weedChancePerBedPerDay)) {
      bed.weeds = true;
      sprouted.push(i);
    }
  }
  return sprouted;
}

/** Pull the weeds from a bed: +1 coin at the compost. Returns true if pulled. */
export function pullWeeds(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.weeds) return false;
  bed.weeds = false;
  state.coins += 1;
  state.stats.weedsPulled += 1;
  state.stats.earnedToday += 1;
  return true;
}

/** Roll the day's aphids (Day 4+): one cropped bed gets a cluster. */
export function sproutAphids(state, rng) {
  if (state.day < PESTS.aphidFromDay) return -1;
  if (!rng.chance(PESTS.aphidChancePerDay)) return -1;
  const cropped = state.beds.map((b, i) => (b.crop && !b.aphids ? i : -1)).filter((i) => i >= 0);
  if (!cropped.length) return -1;
  const pick = cropped[Math.floor(rng.next() * cropped.length)];
  state.beds[pick].aphids = true;
  return pick;
}

/** Roll the day's rabbit raid (Day 2+): it targets a bed with a ripe crop. */
export function maybeSpawnRabbit(state, rng) {
  if (state.day < PESTS.rabbitFromDay) return false;
  if (state.rabbit) return false;
  if (!rng.chance(PESTS.rabbitChancePerDay)) return false;
  const ripe = state.beds.map((b, i) => (b.crop && b.stage >= 3 ? i : -1)).filter((i) => i >= 0);
  if (!ripe.length) return false;
  const target = ripe[Math.floor(rng.next() * ripe.length)];
  state.rabbit = { bed: target, timer: 25, nibbles: 0 };
  return true;
}

/** Tick the rabbit: it nibbles after its timer runs out. Returns what it ate. */
export function tickRabbit(state, dt) {
  if (!state.rabbit) return null;
  state.rabbit.timer -= dt;
  if (state.rabbit.timer > 0) return null;
  const bed = state.beds[state.rabbit.bed];
  const eaten = bed && bed.crop ? bed.crop : null;
  if (bed) {
    bed.crop = null;
    bed.stage = 0;
    bed.growth = 0;
  }
  state.rabbit = null;
  return eaten;
}

/** Shoo the rabbit: it hops off, the crop is saved. Returns true if shooed. */
export function shooRabbit(state) {
  if (!state.rabbit) return false;
  state.rabbit = null;
  return true;
}

/** Can this bed grow today? Weeds and aphids both stall growth. */
export function growthBlocked(bed) {
  return bed.weeds || bed.aphids;
}
