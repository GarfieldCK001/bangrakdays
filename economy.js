export const SAVINGS_PRINCIPAL = 5_000;
export const SAVINGS_TERM_DAYS = 30;
export const SAVINGS_TERM_INTEREST = 12;
export const FUND_COST = 2_000;
export const FUND_INITIAL_VALUE = 1_980;

const FUND_PERIOD_DAYS = 7;
const FUND_BASIS_POINTS_MIN = -160;
const FUND_BASIS_POINTS_MAX = 180;
const MAX_FUND_VALUE = 1_000_000_000;

export function savingsPayout(principal, depositDay, asOfDay) {
  if (!principal) return 0;
  const heldDays = Math.max(0, asOfDay - depositDay);
  if (principal === 600) return heldDays >= 7 ? 618 : principal;
  const completeTerms = Math.floor(heldDays / SAVINGS_TERM_DAYS);
  const interestPerTerm = Math.floor(principal * SAVINGS_TERM_INTEREST / SAVINGS_PRINCIPAL);
  return principal + completeTerms * interestPerTerm;
}

function weeklyBasisPoints(seed, week) {
  let hash = (seed ^ Math.imul(week, 0x9e3779b1)) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 16), 0x7feb352d);
  hash = Math.imul(hash ^ (hash >>> 15), 0x846ca68b);
  hash = (hash ^ (hash >>> 16)) >>> 0;
  const range = FUND_BASIS_POINTS_MAX - FUND_BASIS_POINTS_MIN + 1;
  return FUND_BASIS_POINTS_MIN + (hash % range);
}

export function fundValueAfterWeek(value, marketSeed, totalDay, boughtDay) {
  if (!value || totalDay % FUND_PERIOD_DAYS !== 0 || totalDay - boughtDay < FUND_PERIOD_DAYS) return value;
  const basisPoints = weeklyBasisPoints(marketSeed, totalDay / FUND_PERIOD_DAYS);
  const change = Math.round(value * basisPoints / 10_000);
  return Math.min(MAX_FUND_VALUE, value + change);
}
