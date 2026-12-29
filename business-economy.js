export const BUSINESS_LEVEL_BONUS = 65;
export const BUSINESS_REPUTATION_BONUS = 5;
export const BUSINESS_REPUTATION_CAP = 8;

const LEVEL_OVERHEAD_GROWTH = .85;
const STARTUP_SUPPLY_RESERVE = 2;
const MIN_OPERATING_RESERVE = 70;

const upgrades = {
  1: { orders: 12, skill: 5, cost: 1_600 },
  2: { orders: 40, skill: 10, cost: 3_800 },
};

const legacyUpgrades = {
  1: { orders: 3, skill: 5, cost: 1_100 },
  2: { orders: 9, skill: 10, cost: 2_800 },
};

export function businessWeeklyOverhead(business, level, rate = 1, { legacy = false } = {}) {
  const growth = legacy ? .55 : LEVEL_OVERHEAD_GROWTH;
  return Math.round(business.overhead * (1 + growth * (level - 1)) * rate);
}

export function businessCapitalTarget(cost, business, level = 1, rate = 1, { legacy = false } = {}) {
  const overhead = businessWeeklyOverhead(business, level, rate);
  const reserve = legacy ? MIN_OPERATING_RESERVE : Math.max(MIN_OPERATING_RESERVE, overhead);
  return cost + STARTUP_SUPPLY_RESERVE * business.supply + reserve;
}

export function businessOrderQuote(business, { level, reputation, blackout = false, weatherEnergy = 0, legacy = false, marketRate = 1 }) {
  const levelBonus = legacy ? 100 : BUSINESS_LEVEL_BONUS;
  const reputationBonus = legacy ? 10 : BUSINESS_REPUTATION_BONUS;
  const { pay, supply, exposed } = business;
  const outageLoss = blackout && !exposed ? 25 + 10 * (level - 1) : 0;
  const rainLoss = exposed ? weatherEnergy * 4 : 0;
  const reputationValue = Math.min(reputation, BUSINESS_REPUTATION_CAP) * reputationBonus;
  const net = Math.round((pay + levelBonus * (level - 1) + reputationValue) * marketRate) - supply - outageLoss - rainLoss;
  return { net, supply, outageLoss, rainLoss };
}

export function businessUpgradeTerms(business, currentLevel, { legacy = false } = {}) {
  const term = (legacy ? legacyUpgrades : upgrades)[currentLevel];
  if (!term) return null;
  const sectorAdjustment = Math.round((business.cost - 1_800) / 5);
  return { next: currentLevel + 1, orders: term.orders, skill: term.skill, cost: term.cost + sectorAdjustment };
}
