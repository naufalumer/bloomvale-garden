// Bloomvale day/night — the day cycle, dusk, fireflies and the day summary.
// A day ends cleanly: dusk falls, the lanterns glow, fireflies come out, and
// a one-line summary (coins earned, harvested, weeds pulled) opens the morning.
// Growth happens at the end of the day, only on watered beds.

import { CROPS, SEASON_DAYS } from './config.js';
import { drySoil, isWatered } from './soil.js';
import { weatherForDay, seasonOver } from './season.js';
import { goalReached } from './economy.js';
import { growthBlocked, sproutWeeds, sproutAphids, maybeSpawnRabbit } from './pests.js';
import { maybeVisitLadybug, beeBoostBeds } from './npcs.js';

/** Stage from growth progress: 3 only when fully grown, else a third per step. */
export function stageFor(cropId, growth) {
  const days = CROPS[cropId].days;
  const progress = growth / days;
  if (progress >= 1) return 3;
  return Math.floor(progress * 3);
}

/** Run one day's end: dry the soil, grow the watered crops, roll the events.
 *  Returns the list of event notes for the morning summary. */
export function endDay(state, rng, hivePos) {
  const weather = weatherForDay(state.day);
  const notes = [];
  const boosted = beeBoostBeds(state, hivePos);

  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    // Was it watered during the day that just ended? Check BEFORE drying.
    const wateredToday = weather === 'rain' || isWatered(bed);
    drySoil(bed, weather);
    if (!bed.crop) continue;
    if (growthBlocked(bed)) {
      notes.push(bed.weeds ? `Bed ${i + 1} is weedy — growth stalled.` : `Aphids on bed ${i + 1} — growth stalled.`);
      continue;
    }
    if (!wateredToday) {
      notes.push(`Bed ${i + 1} was dry — ${CROPS[bed.crop].name} did not grow.`);
      continue;
    }
    bed.growth += 1;
    if (boosted.includes(i)) bed.growth += 1;
    const next = stageFor(bed.crop, bed.growth);
    if (next > bed.stage) {
      bed.stage = next;
      if (next === 3) notes.push(`${CROPS[bed.crop].name} is ripe on bed ${i + 1}!`);
    }
  }

  // Morning events for the new day.
  const weeds = sproutWeeds(state, rng);
  if (weeds.length) notes.push(`Weeds sprouted on bed${weeds.length > 1 ? 's' : ''} ${weeds.map((i) => i + 1).join(', ')}.`);
  const aphidBed = sproutAphids(state, rng);
  if (aphidBed >= 0) notes.push(`Aphids on bed ${aphidBed + 1} — the ladybug may help.`);
  if (maybeSpawnRabbit(state, rng)) notes.push('A rabbit hopped in! Shoo it before it nibbles.');
  const ladybugBed = maybeVisitLadybug(state, rng);
  if (ladybugBed >= 0 && state.beds[ladybugBed].aphids === false) notes.push('A ladybug is visiting the garden.');
  if (weather === 'rain') notes.push('Rain watered every bed for free.');
  if (weather === 'drought') notes.push('Drought day — the soil dried twice as fast.');

  state.day += 1;
  // Note: the day's stats stay until the morning summary is shown; main.js
  // resets them after displaying it.
  return notes;
}

/** The one-line day summary shown at dawn. */
export function daySummary(state, notes) {
  const parts = [`Day ${state.day} of ${SEASON_DAYS}`];
  if (state.stats.harvested) parts.push(`${state.stats.harvested} harvested`);
  if (state.stats.weedsPulled) parts.push(`${state.stats.weedsPulled} weeds pulled`);
  if (state.stats.earnedToday) parts.push(`+${state.stats.earnedToday} coins`);
  const head = parts.join(' · ');
  return notes.length ? `${head}. ${notes[0]}` : head;
}

/** Has the season ended, and did we win? */
export function seasonResult(state) {
  if (!seasonOver(state.day - 1) && state.day <= SEASON_DAYS) return null;
  return goalReached(state) ? 'won' : 'lost';
}
