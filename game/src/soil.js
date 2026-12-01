// Bloomvale soil — moisture per bed, the water that carries between days.
// A bed dries ~25 a day (50 on a drought day), rain refills it, watering
// adds 60. A dry bed stalls growth: water is the day-to-day choice.

import { SOIL } from './config.js';

/** A fresh bed's soil: empty, moist from the morning dew. */
export function freshSoil() {
  return { moisture: SOIL.start };
}

/** Dry a bed for one day's weather. Returns the new moisture. */
export function drySoil(bed, weather) {
  if (weather === 'rain') {
    bed.moisture = SOIL.rainRefill;
    return bed.moisture;
  }
  const loss = weather === 'drought' ? SOIL.droughtDry : SOIL.dryPerDay;
  bed.moisture = Math.max(0, bed.moisture - loss);
  return bed.moisture;
}

/** Water a bed: +60 moisture, capped at 100. Returns the new moisture. */
export function waterSoil(bed) {
  bed.moisture = Math.min(100, bed.moisture + SOIL.waterGain);
  return bed.moisture;
}

/** A bed counts as watered today when its moisture is above this line. */
export function isWatered(bed) {
  return bed.moisture >= 25;
}

/** Dry / damp / wet label for the HUD moisture dot. */
export function moistureLabel(moisture) {
  if (moisture >= 60) return 'wet';
  if (moisture >= 25) return 'damp';
  return 'dry';
}
