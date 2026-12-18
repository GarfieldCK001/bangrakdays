import { MAX_ACTIVITIES_PER_DAY } from './activity-capacity.js';

const activity = (minutes, location, rhythm, effects, title, detail) => ({
  minutes, location, ...rhythm, ...effects, title, detail,
});

export const DAILY_ACTIVITIES = {
  'life-walk': activity(70, 'home', { day: 2, cooldown: 3, outdoors: true }, { energy: -4, morale: 9 }, [
    'เดินเล่นริมแม่น้ำ', 'Walk by the river', '沿河散步',
  ], [
    'แวะดูเรือหน้าไปรษณีย์ กำลังใจ +9 งดเมื่อมีพายุ',
    'Watch the boats near the post office. +9 morale. Closed during storms.',
    '去邮局旁看船。心情 +9，暴风雨时暂停。',
  ]),
  'life-cook': activity(65, 'room', { day: 3, cooldown: 2, gear: 'kettle', power: true }, { cash: -45, energy: 10, morale: 8 }, [
    'ทำมื้ออุ่นที่ห้อง 304', 'Make a warm meal in 304', '在 304 室煮顿热饭',
  ], [
    'เตรียมไข่กับข้าวต้มสำหรับมื้อเย็น ฟื้นพลัง 10 กำลังใจ +8 ต้องมีกาต้มน้ำและไฟฟ้า',
    'Make eggs and rice porridge. +10 energy and +8 morale. Requires a kettle and power.',
    '做鸡蛋和粥。体力 +10，心情 +8。需要电水壶和电力。',
  ]),
  'life-market': activity(90, 'home', { day: 6, cooldown: 5, weekend: true }, { cash: -110, energy: -7, morale: 13, reputation: 1 }, [
    'เที่ยวตลาดสุดสัปดาห์', 'Visit the weekend market', '逛周末集市',
  ], [
    'ซื้อของกินแล้วนั่งคุยกับคนในย่าน กำลังใจ +13 ชื่อเสียง +1 เปิดสองวันท้ายสัปดาห์',
    'Buy a snack and catch up with your neighbors. +13 morale and +1 reputation. Opens on the last two days of the week.',
    '买点心，和街坊聊聊天。心情 +13，声望 +1。每周最后两天开放。',
  ]),
  'life-reading': activity(50, 'room', { day: 7, cooldown: 2, gear: 'lamp', power: true }, { energy: 3, morale: 6 }, [
    'อ่านหนังสือใต้โคมไฟ', 'Read under the desk lamp', '在台灯下读书',
  ], [
    'ใช้เวลาสงบในห้องของตัวเอง พลัง +3 กำลังใจ +6 ต้องมีโคมไฟและไฟฟ้า',
    'Have a quiet moment at home. +3 energy and +6 morale. Requires a lamp and power.',
    '在家享受一段安静时光。体力 +3，心情 +6。需要台灯和电力。',
  ]),
  'life-workshop': activity(120, 'home', { day: 8, cooldown: 7 }, { cash: -240, energy: -12, morale: 4, skill: 2 }, [
    'เข้าคลาสลงมือทำที่ศูนย์ชุมชน', 'Join a hands-on community class', '参加社区实作课',
  ], [
    'ซ้อมคุยกับลูกค้าและแก้โจทย์โดยมีคนสอน ทักษะ +2 กำลังใจ +4',
    'Practice customer conversations and solve a real brief with a tutor. +2 skill and +4 morale.',
    '在导师指导下练习客户沟通与处理实际需求。技能 +2，心情 +4。',
  ]),
};

export function dailyActivity(id) {
  return Object.hasOwn(DAILY_ACTIVITIES, id) ? DAILY_ACTIVITIES[id] : null;
}

export function restoreDailyActivities(raw, day) {
  const last = {};
  for (const id of Object.keys(DAILY_ACTIVITIES)) {
    const value = raw?.last?.[id];
    if (Number.isInteger(value) && value > 0 && value <= day) last[id] = value;
  }
  const completed = Number.isSafeInteger(raw?.completed) ? raw.completed : 0;
  return { last, completed: Math.min(day * MAX_ACTIVITIES_PER_DAY, Math.max(Object.keys(last).length, completed)) };
}

export function dailyActivityStatus(run, id, conditions, backupPower) {
  const row = dailyActivity(id);
  const last = run.routines.last[id];
  const days = last ? Math.max(0, last + row.cooldown - run.day) : 0;
  if (run.day < row.day) return { reason: 'day', locked: true, days: row.day };
  if (row.gear && !run.gear.includes(row.gear)) return { reason: 'gear', locked: true };
  if (row.skill && run.skill >= 20) return { reason: 'skill', locked: true };
  if (days) return { reason: 'cooldown', days };
  if (row.weekend && (run.day - 1) % 7 < 5) return { reason: 'weekend' };
  if (row.power && conditions.blackout && !backupPower) return { reason: 'power' };
  if (row.outdoors && conditions.weather === 'storm') return { reason: 'weather' };
  return { reason: '', energy: row.energy - (row.outdoors && conditions.weather === 'rain' ? 3 : 0) };
}

export function finishDailyActivity(run, id) {
  const row = dailyActivity(id);
  run.routines.last[id] = run.day;
  run.routines.completed++;
  run.morale += row.morale;
  run.reputation += row.reputation ?? 0;
  run.skill += row.skill ?? 0;
}
