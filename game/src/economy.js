// Bloomvale economy — seeds, harvest, selling, coins, the season goal.
// Seeds cost coins, ripe crops sell for coins, and the season's bonuses pay
// for planting at the right time. Score = coins + harvest count.

import { CROPS, GOAL_COINS } from './config.js';

/** What a seed costs. */
export function seedCost(cropId) {
  return CROPS[cropId].seedCost;
}

/** What a ripe crop sells for today (season bonuses included). */
export function sellPrice(cropId, day, plantedDay) {
  const crop = CROPS[cropId];
  let price = crop.sell;
  if (crop.lateBonus && day >= crop.lateBonus.fromDay) price = crop.lateBonus.sell;
  if (crop.earlyBonus && plantedDay <= crop.earlyBonus.plantByDay) price = crop.earlyBonus.sell;
  return price;
}

/** Can the player afford this seed right now? */
export function canAffordSeed(state, cropId) {
  return state.coins >= seedCost(cropId) && (state.seeds[cropId] ?? 0) > 0;
}

/** Plant a seed in an empty bed. Returns true when it planted. */
export function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  if ((state.seeds[cropId] ?? 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.plantedDay = state.day;
  bed.growth = 0;
  bed.stage = 0;
  bed.weeds = false;
  bed.aphids = false;
  return true;
}

/** Buy one seed of a crop (when the shop has it). Returns true when bought. */
export function buySeed(state, cropId) {
  if (state.coins < seedCost(cropId)) return false;
  state.coins -= seedCost(cropId);
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return true;
}

/** Harvest a ripe bed: coins fly at once (the sale happens at the pick) and
 *  the crop joins the harvest tally, which the score counts. Returns the
 *  crop id and the coins earned, or null when nothing is ripe. */
export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop || bed.stage < 3) return null;
  const cropId = bed.crop;
  const crop = CROPS[cropId];
  const price = sellPrice(cropId, state.day, bed.plantedDay);
  state.coins += price;
  state.harvest[cropId] = (state.harvest[cropId] ?? 0) + 1;
  state.stats.harvested += 1;
  state.stats.earnedToday += price;
  if (crop.regrows) {
    // Strawberries regrow: back to flowering, one more watered day to ripen.
    bed.growth = crop.days - 1;
    bed.stage = 2;
  } else {
    bed.crop = null;
    bed.stage = 0;
    bed.growth = 0;
  }
  return { cropId, price };
}

/** The harvest tally as a one-line summary for the basket. */
export function harvestTally(state) {
  const parts = [];
  for (const [cropId, count] of Object.entries(state.harvest)) {
    if (count) parts.push(`${count} ${CROPS[cropId].name.toLowerCase()}${count > 1 ? 's' : ''}`);
  }
  return parts.length ? `Basket: ${parts.join(', ')} — ${state.stats.harvested} crops picked` : 'Basket is empty — harvest a ripe crop!';
}

/** How far along the season goal are we (0-1)? */
export function goalProgress(state) {
  return Math.min(1, state.coins / GOAL_COINS);
}

export function goalReached(state) {
  return state.coins >= GOAL_COINS;
}
