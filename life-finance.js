import { HOMES, homeProfile, currentHomeCosts, homeMonthCosts, settleHomeCosts } from './home-life.js';
import { economyFor } from './birth-regions.js';

// Fictional game accounting. Every amount is in whole baht.
export const STARTING_SUPPORT = 10_000;
export const ROOM_RENT = HOMES.room.rent;
export const BASE_ELECTRICITY = HOMES.room.power;
export const CREDIT_RATE = 0.015;
export const CREDIT_GRACE_DAYS = 15;
export const DEFAULT_GRACE_DAYS = 7;

const DAYS_PER_MONTH = 30;
const OLD_WEEKLY_RENT = 550;
const DAILY_MEAL = 70;
const STARTER_CARD_LIMIT = 6_000;
export const CREDIT_MINIMUM_RATE = .10;
export const CREDIT_MINIMUM_FLOOR = 150;
const MAX_MONEY = 1_000_000_000;

export const FINANCE_OPTIONS = {
  studentPrincipal: { min: 0, max: 300_000, default: 0 },
  studentYears: { min: 1, max: 15, default: 5 },
  defaultLimit: { min: 3_000, max: 30_000, default: 8_000 },
  defaultGraceDays: { min: 3, max: 14, default: DEFAULT_GRACE_DAYS },
};

export const STUDENT_PRESETS = [
  { id: 'none', studentPrincipal: 0, studentYears: 5 },
  { id: 'starter', studentPrincipal: 60_000, studentYears: 5 },
  { id: 'extended', studentPrincipal: 144_000, studentYears: 8 },
];

function good(price, electricity, effects) {
  return {
    price, electricity, morale: 0, purchaseMorale: 0, recovery: 0, mealDiscount: 0,
    gigBonus: 0, duration: 0, cooldown: 0, minDay: 1, minWork: 0, cashOnly: false, ...effects,
  };
}

export const HOUSEHOLD_GOODS = {
  fan: good(550, 55, { morale: 1, purchaseMorale: 4, recovery: 6 }),
  kettle: good(850, 20, { purchaseMorale: 3 }),
  kit: good(1_450, 35, { morale: 1, purchaseMorale: 4, gigBonus: 35, minDay: 5 }),
  lamp: good(1_400, 18, { purchaseMorale: 3, minDay: 7 }),
  comfort: good(1_250, 0, { purchaseMorale: 14, energyDiscount: 3, duration: 3, cooldown: 7, minDay: 7 }),
  mattress: good(3_200, 0, { morale: 1, purchaseMorale: 5, minDay: 18, restBonus: 8 }),
  fridge: good(5_950, 120, { morale: 1, purchaseMorale: 7, mealDiscount: 12, minDay: 31, minWork: 8 }),
  washer: good(7_400, 90, { morale: 1, purchaseMorale: 7, recovery: 4, minDay: 61, minWork: 20 }),
  backup: good(9_800, 30, { purchaseMorale: 4, minDay: 91, minWork: 45, cashOnly: true, backupPower: true }),
};

export const PERMANENT_GEAR_LIMIT = Object.keys(HOUSEHOLD_GOODS).length - 1;

function financeNumber(value) {
  if (typeof value === 'number') return Number.isNaN(value) ? null : value;
  if (typeof value !== 'string') return null;
  const digits = value.normalize('NFKC').replace(/[๐-๙]/g, digit => String(digit.charCodeAt(0) - '๐'.charCodeAt(0)))
    .replace(/[,\s]/g, '').replace(/^−/, '-');
  return /^[+-]?\d+$/.test(digits) ? Number(digits) : null;
}

function bound(value, { min, max }) {
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

function option(value, rule) {
  return bound(financeNumber(value) ?? rule.default, rule);
}

export function financeFieldInput(key, value, previous) {
  if (!Object.hasOwn(FINANCE_OPTIONS, key)) return null;
  const rule = FINANCE_OPTIONS[key];
  const parsed = financeNumber(value);
  const next = bound(parsed ?? financeNumber(previous) ?? rule.default, rule);
  return { value: next, adjusted: parsed !== next, overMax: parsed !== null && parsed > rule.max };
}

function savedInt(value, ceiling = MAX_MONEY) {
  return Number.isSafeInteger(value) ? Math.max(0, Math.min(ceiling, value)) : 0;
}

function monthEnd(day) {
  return Math.ceil(Math.max(1, day) / DAYS_PER_MONTH) * DAYS_PER_MONTH;
}

function isMonthEnd(day) {
  return day % DAYS_PER_MONTH === 0;
}

export function creditPlan(run) {
  return run.cardPlan ?? 'standard';
}

export function deviceCondition(run, id) {
  const installed = run.equipmentDates?.[id] ?? 1;
  const months = Math.floor(Math.max(0, run.day - installed) / DAYS_PER_MONTH);
  return Math.max(40, 100 - months * (id === 'phone' ? 3 : 2));
}

export function phoneOffer(run) {
  const year = Math.floor((run.day - 1) / (12 * DAYS_PER_MONTH)) + 1;
  const current = run.phoneModel ?? 0;
  const tradeIn = current ? Math.floor(800 * deviceCondition(run, 'phone') / 100 / (1 + year - current)) : 0;
  return {year, current, price: 5200 + 100 * Math.min(15, year - 1) - tradeIn, tradeIn};
}

function creditLimitFor(run) {
  const plan = creditPlan(run);
  if (plan === 'none') return 0;
  if (plan === 'starter') return 2500;
  const stableJob = run?.jobId && run.jobShifts >= 7 ? run.workLevel : 0;
  const provenBusiness = run?.businessId && run.businessOrders >= 12 ? run.businessLevel : 0;
  return STARTER_CARD_LIMIT + 2_000 * Math.max(stableJob, provenBusiness);
}

function studentInstallment(principal, months) {
  return Math.ceil(principal / months);
}

function scheduledStudentInstallment({ principal, months, elapsed }) {
  if (elapsed >= months) return 0;
  const allocated = month => Math.floor(principal * month / months);
  return allocated(elapsed + 1) - allocated(elapsed);
}

export function financeSetup(options = {}) {
  const { studentPrincipal, studentYears, defaultLimit, defaultGraceDays } = FINANCE_OPTIONS;
  const principal = option(options?.studentPrincipal, studentPrincipal);
  const years = option(options?.studentYears, studentYears);
  const limit = option(options?.defaultLimit, defaultLimit);
  return {
    studentPrincipal: principal,
    studentYears: years,
    defaultLimit: limit,
    defaultGraceDays: option(options?.defaultGraceDays, defaultGraceDays),
    studentPayment: studentInstallment(principal, years * 12),
    studentFirstPayment: Math.floor(principal / (years * 12)),
    creditLimit: STARTER_CARD_LIMIT,
  };
}

export function createLifeFinance(options = {}) {
  const { studentPrincipal, studentYears, defaultLimit, defaultGraceDays } = financeSetup(options);
  const day = savedInt(options?.day) || 1;
  return {
    student: { principal: studentPrincipal, balance: studentPrincipal, months: studentYears * 12, pastDue: 0, elapsed: 0, paidAhead: 0 },
    credit: { balance: 0, statement: 0, minimumDue: 0, pastDue: 0, dueDay: 0 },
    arrears: 0,
    defaultLimit,
    defaultGraceDays,
    warningDay: 0,
    bankruptDay: 0,
    lastSettledDay: day - 1,
    electricityUsed: 0,
    legacyRentCredit: 0,
    comfortBoughtDay: 0,
  };
}

export function restoreLifeFinance(raw, day, { rate = 1 } = {}) {
  const finance = createLifeFinance({ day, defaultLimit: raw?.defaultLimit, defaultGraceDays: raw?.defaultGraceDays });
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    // Pre-1.4 saves already paid or owed rent every seventh day. Credit only weeks in the active month.
    const lastDay = monthEnd(day) - DAYS_PER_MONTH;
    const legacyWeeks = Math.max(0, Math.floor((day - 1) / 7) - Math.floor(lastDay / 7));
    finance.legacyRentCredit = Math.min(ROOM_RENT, legacyWeeks * Math.round(OLD_WEEKLY_RENT * rate));
    return finance;
  }

  const student = raw.student;
  finance.student.principal = option(student?.principal, FINANCE_OPTIONS.studentPrincipal);
  const months = financeNumber(student?.months);
  if (months !== null) finance.student.months = option(months / 12, FINANCE_OPTIONS.studentYears) * 12;
  finance.lastSettledDay = raw.lastSettledDay === day ? day : day - 1;
  finance.student.balance = bound(financeNumber(student?.balance) ?? 0, { min: 0, max: finance.student.principal });
  finance.student.pastDue = savedInt(student?.pastDue, finance.student.balance);
  const monthsBilled = Math.floor(finance.lastSettledDay / DAYS_PER_MONTH);
  finance.student.elapsed = savedInt(student?.elapsed, Math.min(finance.student.months, monthsBilled));
  finance.student.paidAhead = savedInt(student?.paidAhead, scheduledStudentInstallment(finance.student));

  finance.credit.balance = savedInt(raw.credit?.balance);
  finance.credit.pastDue = savedInt(raw.credit?.pastDue, finance.credit.balance);
  const dueDay = savedInt(raw.credit?.dueDay, day + CREDIT_GRACE_DAYS);
  if (dueDay >= day && (dueDay - CREDIT_GRACE_DAYS) % DAYS_PER_MONTH === 0) {
    finance.credit.statement = savedInt(raw.credit?.statement, finance.credit.balance);
    finance.credit.minimumDue = savedInt(raw.credit?.minimumDue, Math.max(0, finance.credit.statement - finance.credit.pastDue));
    if (finance.credit.statement) finance.credit.dueDay = dueDay;
  }
  finance.arrears = savedInt(raw.arrears);
  finance.warningDay = savedInt(raw.warningDay, day);
  finance.bankruptDay = savedInt(raw.bankruptDay, day);
  finance.electricityUsed = savedInt(raw.electricityUsed, DAYS_PER_MONTH * (HOMES.house.power + 400));
  finance.legacyRentCredit = savedInt(raw.legacyRentCredit, ROOM_RENT);
  finance.comfortBoughtDay = savedInt(raw.comfortBoughtDay, day);
  if (!finance.bankruptDay && !qualifiesForWarning(finance)) finance.warningDay = 0;
  return finance;
}

export function householdEffects(run) {
  const home = homeProfile(run);
  const effects = {
    monthlyElectricity: home.power,
    recovery: home.recovery,
    morale: 0,
    mealDiscount: 0,
    gigBonus: 0,
    energyDiscount: 0,
    restBonus: 0,
    backupPower: false,
  };
  for (const id of new Set(run.gear)) {
    if (id === 'comfort' || !Object.hasOwn(HOUSEHOLD_GOODS, id)) continue;
    const good = HOUSEHOLD_GOODS[id];
    const condition = deviceCondition(run, id) / 100;
    effects.monthlyElectricity += good.electricity;
    effects.recovery += Math.round(good.recovery * condition);
    effects.morale += good.morale;
    effects.mealDiscount += Math.round(good.mealDiscount * condition);
    effects.gigBonus += Math.round(good.gigBonus * condition);
    effects.restBonus += Math.round((good.restBonus ?? 0) * condition);
    effects.backupPower ||= Boolean(good.backupPower);
  }
  effects.morale = Math.min(2, effects.morale) + home.morale;
  const bought = run.finance?.comfortBoughtDay;
  const comfort = HOUSEHOLD_GOODS.comfort;
  if (bought && run.day - bought < comfort.duration) effects.energyDiscount = comfort.energyDiscount;
  if (run.phoneModel) effects.gigBonus += Math.round(18 * deviceCondition(run, 'phone') / 100 / (1 + .15 * (phoneOffer(run).year - run.phoneModel)));
  return effects;
}

function dailyMeals(rate, discount = 0) {
  return Math.round((DAILY_MEAL - discount) * rate);
}

export function startingLivingCosts(rate = 1, background = null) {
  const { livingRate } = economyFor(background);
  return currentHomeCosts(null,background).rent + BASE_ELECTRICITY + DAYS_PER_MONTH * dailyMeals(rate * livingRate);
}

export function financeBill(run, rate = 1, overhead = 0) {
  const household = householdEffects(run);
  const monthly = isMonthEnd(run.day);
  const meal = dailyMeals(rate * economyFor(run.background).livingRate, household.mealDiscount);
  const home = monthly ? homeMonthCosts(run, run.day) : { rent: 0, housing: 0, petFood: 0, car: 0 };
  const rent = Math.max(0, home.rent - (run.finance?.legacyRentCredit ?? 0));
  // Daily usage is tracked as the monthly price of the installed gear divided by 30.
  // Sum numerators first, so rounding the displayed whole baht never compounds.
  const electricity = monthly
    ? Math.round(((run.finance?.electricityUsed ?? 0) + household.monthlyElectricity) / DAYS_PER_MONTH)
    : 0;
  const { housing, petFood, car } = home;
  return { meal, rent, electricity, overhead, housing, petFood, car,
    total: meal + rent + electricity + overhead + housing + petFood + car };
}

function consumerDebt(finance) {
  return finance.credit.balance + finance.arrears;
}

function qualifiesForWarning(finance) {
  return finance.arrears >= finance.defaultLimit
    || (finance.credit.pastDue > 0 && consumerDebt(finance) >= finance.defaultLimit);
}

function studentNextDue(student) {
  return Math.max(0, scheduledStudentInstallment(student) - student.paidAhead);
}

export function financeSummary(run) {
  const f = run.finance ?? createLifeFinance({ day: run.day });
  const { credit, student } = f;
  const nextMonthlyBillDay = monthEnd(run.day);
  const homeCosts = currentHomeCosts(run.homeLife,run.background);
  const nextHomeCosts = homeMonthCosts(run, nextMonthlyBillDay);
  return {
    arrears: f.arrears,
    oldDebt: run.debt ?? 0,
    studentPrincipal: student.principal,
    studentBalance: student.balance,
    studentPayment: Math.min(studentNextDue(student), student.balance),
    studentNextPayment: Math.min(student.pastDue + studentNextDue(student), student.balance),
    studentPastDue: student.pastDue,
    studentMonths: student.months,
    studentMonthsRemaining: student.balance ? student.months - student.elapsed : 0,
    studentNextDay: student.balance ? nextMonthlyBillDay : 0,
    creditBalance: credit.balance,
    creditStatement: credit.statement,
    creditMinimum: credit.pastDue + credit.minimumDue,
    creditCurrentMinimum: credit.minimumDue,
    creditDueDay: credit.dueDay,
    creditPastDue: credit.pastDue,
    creditLimit: creditLimitFor(run),
    creditRate: CREDIT_RATE,
    consumerDebt: consumerDebt(f),
    totalDebt: (run.debt ?? 0) + student.balance + consumerDebt(f),
    defaultLimit: f.defaultLimit,
    warningDay: f.warningDay,
    defaultGraceDays: f.defaultGraceDays ?? DEFAULT_GRACE_DAYS,
    defaultDay: f.warningDay ? f.warningDay + (f.defaultGraceDays ?? DEFAULT_GRACE_DAYS) : 0,
    bankruptDay: f.bankruptDay,
    monthlyRent: homeCosts.rent,
    nextRent: Math.max(0, nextHomeCosts.rent - f.legacyRentCredit),
    monthlyHomeCosts: homeCosts,
    nextHomeCosts,
    monthlyElectricity: householdEffects(run).monthlyElectricity,
    electricityAccrued: Math.round(f.electricityUsed / DAYS_PER_MONTH),
    nextMonthlyBillDay,
  };
}

export function financeMonthlyForecast(run, rate, weeklyOverhead = 0) {
  const finance = financeSummary(run);
  const last = finance.nextMonthlyBillDay;
  const days = last - run.day + 1;
  const weeks = Math.floor(last / 7) - Math.floor((run.day - 1) / 7);
  const food = days * dailyMeals(rate * economyFor(run.background).livingRate, householdEffects(run).mealDiscount);
  const power = Math.round(((run.finance?.electricityUsed ?? 0) + days * finance.monthlyElectricity) / DAYS_PER_MONTH);
  const overhead = weeklyOverhead * weeks;
  const card = finance.creditPastDue + (finance.creditDueDay && finance.creditDueDay <= last ? finance.creditCurrentMinimum : 0);
  const { housing, petFood, car } = finance.nextHomeCosts;
  const total = food + power + finance.nextRent + overhead + card + finance.studentNextPayment + housing + petFood + car;
  return { total, afterBills: run.cash - total, food, power, overhead, card, housing, petFood, car };
}

export function purchaseOffer(run, id, { credit = false } = {}) {
  const item = Object.hasOwn(HOUSEHOLD_GOODS, id) ? HOUSEHOLD_GOODS[id] : null;
  const f = run.finance;
  if (!item || !f) return { price: 0, reason: 'unavailable', days: 0, available: false };
  let reason = '';
  const days = item.cooldown && f.comfortBoughtDay ? Math.max(0, f.comfortBoughtDay + item.cooldown - run.day) : 0;
  const work = (run.shifts ?? 0) + (run.gigs ?? 0) + (run.orders ?? 0);
  if (run.finished || f.bankruptDay) reason = 'unavailable';
  else if (run.gear.includes(id)) reason = 'owned';
  else if (run.day < item.minDay) reason = 'shopDay';
  else if (work < item.minWork) reason = 'shopWork';
  else if (days) reason = 'cooldown';
  else if (credit && item.cashOnly) reason = 'cashOnly';
  else if (credit && creditPlan(run) === 'none') reason = 'cardRequired';
  else if (credit && (f.credit.pastDue || f.warningDay)) reason = 'delinquent';
  else if (credit && f.credit.balance + item.price > creditLimitFor(run)) reason = 'limit';
  else if (!credit && run.cash < item.price) reason = 'cash';
  return { price: item.price, reason, days, minDay: item.minDay, minWork: item.minWork, available: !reason };
}

export function purchaseHousehold(run, id, { credit = false, cashHandled = false } = {}) {
  // The simulation can debit the quoted cash through its common action handler.
  const quotedRun = !credit && cashHandled && Object.hasOwn(HOUSEHOLD_GOODS, id)
    ? { ...run, cash: run.cash + HOUSEHOLD_GOODS[id].price } : run;
  const offer = purchaseOffer(quotedRun, id, { credit });
  if (!offer.available) return false;
  const item = HOUSEHOLD_GOODS[id];
  if (credit) run.finance.credit.balance += item.price;
  else if (!cashHandled) run.cash -= item.price;
  if (id === 'comfort') run.finance.comfortBoughtDay = run.day;
  else run.gear.push(id);
  run.morale = Math.min(100, run.morale + item.purchaseMorale);
  return true;
}

function paymentDue(run, id) {
  const finance = run.finance;
  if (run.finished || !finance || finance.bankruptDay) return 0;
  const { credit, student, arrears } = finance;
  if (id === 'credit-pay-min') return credit.minimumDue + credit.pastDue;
  if (id === 'credit-pay-full') return credit.balance;
  if (id === 'education-pay') return Math.min(student.balance, student.pastDue + studentNextDue(student));
  if (id === 'arrears-pay') return Math.min(1_000, arrears);
  if (id === 'arrears-pay-full') return arrears;
  return 0;
}

export function financePayment(run, id) {
  const due = paymentDue(run, id);
  return id.endsWith('-full') ? due : Math.min(due, run.cash);
}

export function applyFinancePayment(run, id, { cashHandled = false, quotedAmount = 0 } = {}) {
  const amount = cashHandled ? Math.min(quotedAmount, paymentDue(run, id)) : financePayment(run, id);
  if (!amount || (!cashHandled && run.cash < amount)) return 0;
  const finance = run.finance;
  if (!cashHandled) run.cash -= amount;
  if (id === 'education-pay') {
    finance.student.balance -= amount;
    const arrearsPaid = Math.min(finance.student.pastDue, amount);
    finance.student.pastDue -= arrearsPaid;
    finance.student.paidAhead += amount - arrearsPaid;
  } else if (id === 'arrears-pay' || id === 'arrears-pay-full') {
    finance.arrears -= amount;
  } else {
    const { credit } = finance;
    const paidLate = Math.min(amount, credit.pastDue);
    credit.balance -= amount;
    credit.pastDue -= paidLate;
    credit.statement = Math.max(0, credit.statement - amount);
    credit.minimumDue = Math.max(0, credit.minimumDue - (amount - paidLate));
    if (!credit.statement) credit.dueDay = 0;
  }
  if (!qualifiesForWarning(finance)) finance.warningDay = 0;
  return amount;
}

function closeStudentMonth(run) {
  const { student } = run.finance;
  const due = Math.min(student.balance, student.pastDue + studentNextDue(student));
  student.elapsed = Math.min(student.months, student.elapsed + 1);
  student.paidAhead = 0;
  const paid = Math.min(due, run.cash);
  student.balance -= paid;
  student.pastDue = due - paid;
  run.cash -= paid;
  return { studentPaid: paid, studentMissed: student.pastDue };
}

function closeCreditStatement(credit, day) {
  credit.statement = credit.balance;
  const minimum = Math.max(CREDIT_MINIMUM_FLOOR, Math.ceil(credit.statement * CREDIT_MINIMUM_RATE));
  credit.minimumDue = Math.min(credit.statement - credit.pastDue, minimum);
  credit.dueDay = credit.statement ? day + CREDIT_GRACE_DAYS : 0;
}

function reachCreditDueDate(credit) {
  const cardInterest = Math.ceil(credit.statement * (CREDIT_RATE * 1000) / 1000);
  const cardMissed = credit.minimumDue;
  credit.balance = Math.min(MAX_MONEY, credit.balance + cardInterest);
  credit.pastDue += cardMissed;
  credit.minimumDue = credit.statement = credit.dueDay = 0;
  return { cardInterest, cardMissed };
}

export function settleFinanceDay(run, bill) {
  const finance = run.finance;
  const result = {
    debtAdded: 0, studentPaid: 0, studentMissed: 0, cardInterest: 0, cardMissed: 0,
    newWarning: false, bankrupt: false, recoveredWarning: false,
  };
  if (!finance || run.finished || finance.bankruptDay || finance.lastSettledDay >= run.day) return result;
  finance.lastSettledDay = run.day;
  const paid = Math.min(run.cash, bill.total);
  result.debtAdded = bill.total - paid;
  run.cash -= paid;
  finance.arrears = Math.min(MAX_MONEY, finance.arrears + result.debtAdded);
  finance.electricityUsed += householdEffects(run).monthlyElectricity;
  const closeMonth = isMonthEnd(run.day);
  settleHomeCosts(run, closeMonth);

  if (closeMonth) {
    Object.assign(result, closeStudentMonth(run));
    finance.electricityUsed = finance.legacyRentCredit = 0;
    closeCreditStatement(finance.credit, run.day);
  }
  if (finance.credit.dueDay === run.day) {
    Object.assign(result, reachCreditDueDate(finance.credit));
  }

  if (!qualifiesForWarning(finance)) {
    result.recoveredWarning = Boolean(finance.warningDay);
    finance.warningDay = 0;
  } else if (!finance.warningDay) {
    finance.warningDay = run.day;
    result.newWarning = true;
  } else if (run.day - finance.warningDay >= (finance.defaultGraceDays ?? DEFAULT_GRACE_DAYS)) {
    finance.bankruptDay = run.day;
    result.bankrupt = true;
  }
  return result;
}
