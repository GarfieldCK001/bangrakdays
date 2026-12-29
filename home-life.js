import { economyFor } from './birth-regions.js';

const tr = (th, en, zh) => [th, en, zh];
const MONTH = 30;

export const HOMES = {
  room: {
    name: tr('ห้อง 304', 'Room 304', '304 室'),
    detail: tr('ห้องพัดลมเดิม ค่าเช่าต่ำและย้ายกลับได้', 'Your original fan room. Low rent and always available to move back to.', '原来的风扇房，租金较低，随时可以搬回来。'),
    day: 1, price: 0, rent: 2500, upkeep: 0, power: 180, recovery: 0, morale: 0, value: 0,
  },
  rental: {
    name: tr('คอนโดเช่า', 'Rental condo', '租住公寓'),
    detail: tr('จ่ายค่าย้ายครั้งเดียว ห้องกว้างขึ้นและพักฟื้น +3 ต่อคืน', 'Pay a one-time moving cost. A roomier place restores 3 extra energy per night.', '一次性支付搬家费，空间更宽敞，每晚额外恢复 3 点体力。'),
    day: 61, price: 5600, rent: 4800, upkeep: 0, power: 320, recovery: 3, morale: 1, value: 0,
  },
  condo: {
    name: tr('คอนโดของฉัน', 'Owned condo', '自有公寓'),
    detail: tr('ซื้อสดทั้งยูนิต มีค่าดูแลส่วนกลาง และพักฟื้น +4 ต่อคืน', 'Buy the unit outright. Pay shared building costs and recover 4 extra energy per night.', '全款购买，需缴物业费，每晚额外恢复 4 点体力。'),
    day: 361, price: 285000, rent: 0, upkeep: 1250, power: 360, recovery: 4, morale: 2, value: 251000,
  },
  house: {
    name: tr('บ้านของฉัน', 'Owned house', '自有住宅'),
    detail: tr('บ้านมีพื้นที่สวนและค่าซ่อมบำรุง พักฟื้น +6 ต่อคืน', 'A house with a garden and a maintenance budget. Recover 6 extra energy per night.', '有花园的房子，需要维修预算，每晚额外恢复 6 点体力。'),
    day: 721, price: 520000, rent: 0, upkeep: 1650, power: 420, recovery: 6, morale: 2, value: 460000,
  },
};

export const PETS = {
  cat: {
    name: tr('แมว', 'Cat', '猫'),
    detail: tr('เพื่อนชอบงีบในห้อง ค่ารับเลี้ยงรวมอุปกรณ์และวัคซีนตั้งต้น', 'A sleepy room companion. Adoption includes a starter kit and initial vaccinations.', '喜欢在屋里打盹的伙伴。领养费用含初始用品和疫苗。'),
    price: 1200, food: 420, clinic: 620,
  },
  dog: {
    name: tr('สุนัข', 'Dog', '狗'),
    detail: tr('เพื่อนร่าเริงที่รอเจอคุณตอนกลับบ้าน ค่ารับเลี้ยงรวมอุปกรณ์และวัคซีนตั้งต้น', 'A cheerful companion who greets you at home. Adoption includes a starter kit and initial vaccinations.', '回家时热情迎接你的伙伴。领养费用含初始用品和疫苗。'),
    price: 1900, food: 650, clinic: 870,
  },
};

export const VEHICLE = { price: 68000, value: 42000, upkeep: 1350, commute: 18, energy: 3, day: 121 };

export const homeLifeText = {
  title: tr('บ้านและสัตว์เลี้ยง', 'Home and pets', '家与宠物'),
  housing: tr('เลือกที่อยู่', 'Choose a home', '选择住处'),
  transport: tr('รถมือสอง', 'Used car', '二手车'),
  pet: tr('สัตว์เลี้ยง', 'Pet', '宠物'),
  current: tr('อยู่ที่นี่ตอนนี้', 'Current home', '当前住所'),
  owned: tr('เป็นเจ้าของแล้ว', 'Already owned', '已拥有'),
  carOwned: tr('มีรถอยู่แล้ว', 'Car owned', '已拥有汽车'),
  move: tr('ย้ายเข้า', 'Move in', '搬入'),
  purchase: tr('ซื้อและย้ายเข้า', 'Buy and move in', '购买并搬入'),
  purchaseCar: tr('ซื้อรถด้วยเงินสด', 'Buy car with cash', '现金购车'),
  housingBill: tr('รายจ่ายที่อยู่ {rent} ต่อเดือน · ค่าไฟพื้นฐาน {power}', 'Housing {rent}/month · base power {power}', '住房每月 {rent} · 基础电费 {power}'),
  housingAssets: tr('มูลค่าที่อยู่และรถ', 'Home and car value', '住房和车辆价值'),
  cost: tr('จ่ายครั้งนี้ {amount}', 'Due today {amount}', '本次支出 {amount}'),
  opens: tr('เปิดเมื่อถึง {date}', 'Unlocks on {date}', '{date} 开放'),
  date: tr('ปี {year} เดือน {month} วันที่ {day}', 'Year {year}, month {month}, day {day}', '第 {year} 年第 {month} 月第 {day} 天'),
  short: tr('ต้องมีเงินสด {amount} รวมเงินสำรองค่าอยู่', 'Keep {amount} cash available, including your living reserve.', '需要备有 {amount} 现金（含生活储备金）。'),
  busy: tr('ยังเปลี่ยนรายการไม่ได้ระหว่างกิจกรรมหรือเหตุการณ์สำคัญ', 'Finish the current activity or decision first.', '请先完成当前活动或决策。'),
  carDetail: tr('เดินทางไปงานประจำจ่าย {fare} ต่อกะ ใช้พลังน้อยลง {energy} ค่าดูแลรถ {monthly} ต่อเดือน', 'Commute for {fare} a shift and save {energy} energy. Car upkeep is {monthly} a month.', '每班通勤花费 {fare}，少消耗 {energy} 点体力。每月养车 {monthly}。'),
  carBill: tr('ค่าดูแลรถ', 'Car upkeep', '车辆维护费'),
  homeBill: tr('ค่าดูแลที่อยู่', 'Property upkeep', '房屋维护费'),
  rentBill: tr('ค่าเช่าที่อยู่', 'Rent', '房租'),
  petBill: tr('ค่าอาหารสัตว์เลี้ยง', 'Pet food', '宠物食品'),
  petFood: tr('{amount} ต่อเดือน จ่ายตามจำนวนวันที่เลี้ยง', '{amount}/month, prorated by days of care', '每月 {amount}，按实际照料天数计算'),
  petName: tr('ชื่อสัตว์เลี้ยง', 'Pet name', '宠物名字'),
  petNameInvalid: tr('กรอกชื่อสัตว์เลี้ยงก่อนยืนยัน', 'Enter a pet name before confirming.', '请先填写宠物名字。'),
  adopt: tr('รับเลี้ยง', 'Adopt', '领养'),
  rename: tr('บันทึกชื่อใหม่', 'Rename', '更名'),
  adoptionNote: tr('รับสัตว์เลี้ยงได้หนึ่งตัว ช่วยเรื่องกำลังใจทุกวัน มีค่าอาหารและอาจป่วยได้เป็นครั้งคราว', 'Adopt one companion. Pets lift your daily mood and need food and occasional care.', '可领养一只宠物。宠物可改善每日心情，也需要食物和偶尔护理。'),
  buyNote: tr('เกมคิดค่าเช่าและค่าดูแลตามสถานะของแต่ละวัน แล้วรวมจ่ายตอนสิ้นเดือน', 'Daily housing and upkeep are added together and paid at month-end.', '每日房租与维护费按当天状况计入，并于月底结算。'),
  petResting: tr('พักฟื้นอยู่ · เหลือ {days} วัน', 'Recovering · {days} days left', '休养中 · 剩余 {days} 天'),
  petHealthy: tr('สุขภาพดี', 'Feeling well', '状态良好'),
  illnessTitle: tr('{name} ดูไม่ค่อยสบาย', '{name} is feeling unwell', '{name} 不太舒服'),
  illnessBody: tr('วันนี้ {name} ซึมและกินน้อยลง เลือกพาไปคลินิกสัตว์หรือเฝ้าดูอาการที่บ้าน', '{name} is quiet and eating less today. Choose a vet visit or keep an eye on them at home.', '{name} 今天没精神，吃得也少。可选择去宠物诊所或留在家里观察。'),
  treat: tr('พาไปคลินิก · {amount}', 'Visit the vet · {amount}', '去宠物诊所 · {amount}'),
  monitor: tr('เฝ้าดู 3 วัน · ฟรี', 'Monitor for 3 days · free', '在家观察 3 天 · 免费'),
  homeCareNote: tr('ระหว่างพักฟื้นสัตว์เลี้ยงงดให้โบนัสกำลังใจ และตัวละครเป็นห่วงวันละ 1 จุด', 'While your pet recovers, its mood bonus is paused and your character loses one morale each day from worry.', '宠物休养期间暂停心情加成，角色每天因担心损失 1 点心情。'),
  changeRecorded: tr('บันทึกเรื่องที่บ้าน', 'Home updates', '居家更新'),
  moved: tr('ย้ายเข้า {name} แล้ว', 'Moved into {name}.', '已搬入{name}。'),
  boughtCar: tr('ซื้อรถมือสองเรียบร้อย', 'You bought a used car.', '已购入二手车。'),
  adopted: tr('พา {name} กลับบ้านแล้ว', 'You brought {name} home.', '已带{name}回家。'),
  renamed: tr('เปลี่ยนชื่อเป็น {name} แล้ว', 'Renamed to {name}.', '已更名为{name}。'),
  treated: tr('คลินิกตรวจ {name} แล้ว พรุ่งนี้จะกลับมาร่าเริง', 'The vet treated {name}. They should perk up tomorrow.', '兽医已为{name}诊治，明天应该能恢复精神。'),
  monitored: tr('เริ่มเฝ้าดู {name} ที่บ้าน', 'You are watching {name} at home.', '开始在家照料{name}。'),
  recovered: tr('{name} กลับมาร่าเริงแล้ว', '{name} is back to their usual self.', '{name} 已恢复精神。'),
};

const valid = (map, id) => Object.hasOwn(map, id);
const limitNumber = (value, max, fallback = 0) => Number.isSafeInteger(value) && value >= 0 ? Math.min(value, max) : fallback;
const pastDays = (day, settledDay) => Math.max(0, Math.min(MONTH, settledDay - Math.floor((day - 1) / MONTH) * MONTH));
const domesticActions = new Set(['move', 'car', 'adopt']);

export function cleanPetName(name) {
  return typeof name === 'string' ? [...name.replace(/[\p{Cc}\p{Cs}\u202A-\u202E\u2066-\u2069]/gu, '').trim()].slice(0, 20).join('') : '';
}

export function restoreHomeLife(raw, day, settledDay = day - 1, background = null) {
  const elapsed = pastDays(day, settledDay);
  const ownsCondo = raw?.ownsCondo === true;
  const ownsHouse = raw?.ownsHouse === true;
  const hasCar = raw?.hasCar === true;
  const home = valid(HOMES, raw?.home) && (raw.home !== 'condo' || ownsCondo) && (raw.home !== 'house' || ownsHouse) ? raw.home : 'room';
  const state = {
    home, ownsCondo, ownsHouse, hasCar,
    accrued: {
      rent: limitNumber(raw?.accrued?.rent, elapsed * HOMES.rental.rent, elapsed * currentHomeCosts({ home }, background).rent),
      housing: limitNumber(raw?.accrued?.housing, elapsed * (HOMES.condo.upkeep + HOMES.house.upkeep)),
      car: limitNumber(raw?.accrued?.car, elapsed * VEHICLE.upkeep),
      petFood: limitNumber(raw?.accrued?.petFood, elapsed * PETS.dog.food),
    },
    pet: null,
  };
  const pet = raw?.pet;
  const name = cleanPetName(pet?.name);
  if (valid(PETS, pet?.kind) && name) {
    const adopted = limitNumber(pet.adopted, day) || day;
    state.pet = {
      kind: pet.kind, name, adopted,
      cases: limitNumber(pet.cases, day),
      checkDay: Math.max(adopted + 1, limitNumber(pet.checkDay, day + 160, day + 30)),
      sickSince: limitNumber(pet.sickSince, day),
      careUntil: limitNumber(pet.careUntil, day + 3),
    };
    if (state.pet.sickSince < adopted) state.pet.sickSince = 0;
  }
  return state;
}

export const homeProfile = run => HOMES[run.homeLife?.home] ?? HOMES.room;
export const homeAssetValue = run => (run.homeLife?.ownsCondo ? HOMES.condo.value : 0)
  + (run.homeLife?.ownsHouse ? HOMES.house.value : 0) + (run.homeLife?.hasCar ? VEHICLE.value : 0);
export const homeCommuteCost = (run, baseCost) =>
  Math.round((run.homeLife?.hasCar ? VEHICLE.commute : baseCost) * economyFor(run.background).commuteRate);

export function currentHomeCosts(state, background = null) {
  return {
    rent: Math.round((HOMES[state?.home] ?? HOMES.room).rent * economyFor(background).livingRate),
    housing: (state?.ownsCondo ? HOMES.condo.upkeep : 0) + (state?.ownsHouse ? HOMES.house.upkeep : 0),
    petFood: PETS[state?.pet?.kind]?.food ?? 0,
    car: state?.hasCar ? VEHICLE.upkeep : 0,
  };
}

export function homeMonthCosts(run, endDay) {
  const day = run.day;
  const current = currentHomeCosts(run.homeLife,run.background);
  const elapsed = pastDays(day, run.finance?.lastSettledDay ?? day - 1);
  const until = Math.max(0, endDay - day + 1);
  return Object.fromEntries(Object.entries(current).map(([key, cost]) => {
    const accrued = run.homeLife?.accrued?.[key] ?? elapsed * cost;
    return [key, Math.round((accrued + until * cost) / MONTH)];
  }));
}

export function settleHomeCosts(run, closeMonth) {
  if (!run.homeLife) return;
  const current = currentHomeCosts(run.homeLife,run.background);
  for (const [key, cost] of Object.entries(current)) {
    run.homeLife.accrued[key] = closeMonth ? 0 : run.homeLife.accrued[key] + cost;
  }
}

function illnessDelay(seed, stage, adopt, kind) {
  let mixed = (seed ^ Math.imul(adopt + stage + 1, 0x9e3779b1) ^ (kind === 'dog' ? 0xa12b08cd : 0x94247d11)) >>> 0;
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x7feb352d);
  mixed = Math.imul(mixed ^ (mixed >>> 15), 0x846ca68b);
  return (mixed ^ (mixed >>> 16)) >>> 0;
}

export function homePetBonuses(run) {
  const pet = run.homeLife?.pet;
  if (!pet) return 0;
  return pet.sickSince || pet.careUntil >= run.day ? -1 : 1;
}

export function turnHomeDay(run) {
  const pet = run.homeLife?.pet;
  if (!pet) return null;
  if (pet.careUntil && pet.careUntil < run.day) {
    pet.careUntil = 0;
    return 'recovered';
  }
  if (!pet.sickSince && !pet.careUntil && run.day >= pet.checkDay) {
    pet.sickSince = run.day;
    pet.cases++;
    return 'illnessBody';
  }
  return null;
}

export function homeLifeOffer(run, command, id, { blocked = false, reserve = 0 } = {}) {
  const { homeLife: state, day, cash } = run;
  let price = 0, unlock = 1, next = state, reason = '';
  if (blocked) reason = 'busy';
  if (command === 'move' && valid(HOMES, id)) {
    const target = HOMES[id];
    const owned = id === 'condo' && state.ownsCondo || id === 'house' && state.ownsHouse;
    unlock = owned ? 1 : target.day;
    price = owned ? 0 : target.price;
    next = { ...state, home: id, ownsCondo: state.ownsCondo || id === 'condo', ownsHouse: state.ownsHouse || id === 'house' };
    if (state.home === id) reason = 'current';
  } else if (command === 'car') {
    unlock = VEHICLE.day;
    price = VEHICLE.price;
    next = {...state, hasCar: true};
    if (state.hasCar) reason = 'carOwned';
  } else if (command === 'adopt' && valid(PETS, id)) {
    unlock = 21;
    price = PETS[id].price;
    next = { ...state, pet: { kind: id } };
    if (state.pet) reason = 'owned';
  } else if ((command === 'treat' || command === 'monitor') && state.pet?.sickSince) {
    price = command === 'treat' ? PETS[state.pet.kind].clinic : 0;
  } else if (command !== 'rename' || !state.pet) {
    reason = 'busy';
  }

  if (!reason && day < unlock) reason = 'opens';
  const current = currentHomeCosts(state,run.background);
  const after = currentHomeCosts(next,run.background);
  const extra = Object.keys(after).reduce((sum, key) => sum + after[key] - current[key], homeProfile({homeLife:next}).power - homeProfile(run).power);
  const cashNeeded = domesticActions.has(command) && price > 0 ? price + reserve + Math.max(0, extra) : price;
  if (!reason && cash < cashNeeded) reason = 'short';
  return { price, unlock, cashNeeded, reason, available: !reason, next };
}

export function changeHomeLife(run, command, id, input, options) {
  const offer = homeLifeOffer(run, command, id, options);
  if (!offer.available) return offer;
  const name = cleanPetName(input);
  if ((command === 'adopt' || command === 'rename') && !name) return { ...offer, available: false, reason: 'petNameInvalid' };
  const today = run.day;
  const next = offer.next;
  let label;
  let fields = {};
  if (command === 'move') {
    label = 'moved';
    fields.name = HOMES[id].name;
    run.location = 'room';
  } else if (command === 'car') {
    label = 'boughtCar';
  } else if (command === 'adopt') {
    const nextDay = today + 8 + illnessDelay(run.marketSeed, 0, today, id) % 38;
    next.pet = { kind: id, name, adopted: today, cases: 0, checkDay: nextDay, sickSince: 0, careUntil: 0 };
    run.location = 'room';
    run.morale += 8;
    label = 'adopted';
    fields.name = name;
  } else if (command === 'rename') {
    next.pet.name = name;
    label = 'renamed';
    fields.name = name;
  } else {
    const pet = next.pet;
    const clinic = command === 'treat';
    pet.sickSince = 0;
    pet.careUntil = today + (clinic ? 0 : 2);
    pet.checkDay = today + 75 + illnessDelay(run.marketSeed, pet.cases, pet.adopted, pet.kind) % 74;
    run.location = 'room';
    label = clinic ? 'treated' : 'monitored';
    fields.name = pet.name;
  }
  run.cash -= offer.price;
  run.homeLife = next;
  return { ...offer, label, fields };
}
