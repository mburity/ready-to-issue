import { BUILDINGS } from './buildings.js';

// Hotel class and nightly rates. Downtown Cleveland averaged $189.22 a night in 2025 (CoStar figures published by cleveland.com).
// The classes keep the distance they have in the national averages of 2025 (PwC): $228 upper upscale, $164 upscale, $134 upper midscale.
// Our estimate takes half of the downtown rooms as upper upscale and half as upscale. No building is taken as a five-star hotel.
export const TIERS = {
  upup: { stars: '4 stars', name: 'upper upscale', rate: 220 },
  up: { stars: '3 to 4 stars', name: 'upscale', rate: 158 },
  mid: { stars: '3 stars', name: 'upper midscale', rate: 129 },
};
// Rate of each room type against the average of the class, our estimate. With the usual mix of rooms the average comes back to about 1.
export const FACTOR = { si: 0.86, tw: 1, ma: 1.22, ap: 1.45 };
const TALL = 8;                                      // floors from which a downtown building counts as a landmark
const downtown = ([lat, lng]) => lat > 41.4945 && lng > -81.7035 && lng < -81.68;      // from the river to the Inner Belt

/** Landmarks downtown: upper upscale. Other downtown buildings: upscale. The rest of the city: upper midscale. */
export const tierOf = (id, floors) => (!downtown(BUILDINGS.find(b => b.id === id).at) ? TIERS.mid : floors >= TALL ? TIERS.upup : TIERS.up);
/** Starting rates, $ per night by room type: { hsi, htw, hma, hap }. */
export const ratesOf = tier => Object.fromEntries(Object.entries(FACTOR).map(([k, f]) => ['h' + k, Math.round(tier.rate * f)]));
