// Achievements belong to a save's family. Medals are cosmetic and never change economy or KPI.
import { LAST_DAY, MONTHS_PER_YEAR } from './life-cycle.js';

const daysPerYear = LAST_DAY * MONTHS_PER_YEAR;
const maxSavedCounter = 1_000_000_000;
const count = value => Number.isSafeInteger(value) && value > 0 ? Math.min(value, maxSavedCounter) : 0;
const familyGeneration = run => count(run.lineage?.generation) || 1;

const workRank = run => Math.max(count(run.workLevel), ...(run.careerLedger?.history ?? []).map(row => count(row.rank)));
const monthlyKpi = run => Number(run.life?.monthHistory?.some(month => month.kpis?.some(row => row.current >= row.target)) ?? false);
const debtOriginal = run => count(run.finance?.student?.principal);
const debtPaid = run => Math.max(0, debtOriginal(run) - count(run.finance?.student?.balance));

export const achievementLabels = {
  achievementBook: ['ตู้เหรียญความสำเร็จ', 'Achievement cabinet', '成就收藏柜'],
  achievementIntro: ['ทำเป้าหมายเพื่อสะสมเหรียญ เลือกติดเหรียญบนโปรไฟล์ได้หนึ่งชิ้น และส่งต่อตู้เหรียญให้รุ่นต่อไปในเซฟนี้ได้', 'Complete goals to collect medals. Pin one to your profile. The next generation in this save inherits the collection.', '完成目标即可收藏奖章。可在个人资料佩戴一枚，本存档的下一代会继承收藏。'],
  achievementUnlocked: ['ได้รับเหรียญ {name}', 'Medal earned · {name}', '获得奖章 · {name}'],
  achievementMore: ['และอีก {count} เหรียญ', 'and {count} more', '另有 {count} 枚'],
  achievementEarned: ['สะสมแล้ว', 'Collected', '已收藏'],
  achievementPending: ['กำลังสะสม', 'In progress', '进行中'],
  achievementPinned: ['ถอดเหรียญ', 'Unpin medal', '取下奖章'],
  achievementPin: ['ติดบนโปรไฟล์', 'Pin to profile', '佩戴到资料'],
  achievementProgress: ['สะสม {current} จาก {total} เหรียญ', '{current} of {total} medals collected', '已收藏 {current} / {total} 枚奖章'],
  achievementGeneration: ['ได้รับในรุ่นที่ {number}', 'Earned in generation {number}', '在第 {number} 代获得'],
  achievementNeedsLoan: ['เปิดให้สะสมเมื่อเริ่มรอบที่มีหนี้กู้เรียน', 'Available in a life that starts with student debt.', '在开局有助学贷款的人生中可获得。'],
};

const catalog = [
  {
    id: 'first-shift', group: 'work', title: ['เข้ากะครั้งแรก', 'First shift', '第一次上班'],
    detail: ['เข้ากะงานประจำให้เสร็จหนึ่งครั้ง', 'Complete one shift at a regular job.', '完成一次正式工作的班次。'],
    current: run => count(run.shifts), target: 1,
  },
  {
    id: 'first-gig', group: 'work', title: ['งานจ็อบแรก', 'First gig', '第一份零工'],
    detail: ['ทำงานฟรีแลนซ์ให้เสร็จหนึ่งงาน', 'Complete one freelance gig.', '完成一份自由职业委托。'],
    current: run => count(run.gigs), target: 1,
  },
  {
    id: 'first-order', group: 'shop', title: ['ออร์เดอร์แรก', 'First order', '第一笔订单'],
    detail: ['ส่งออร์เดอร์จากกิจการของคุณให้สำเร็จหนึ่งครั้ง', 'Complete the first order at your own business.', '为自己的店铺完成第一笔订单。'],
    current: run => count(run.orders), target: 1,
  },
  {
    id: 'new-routine', group: 'life', title: ['มีเวลาให้ตัวเอง', 'Time for yourself', '给自己留点时间'],
    detail: ['ทำกิจกรรมยามว่างอย่างน้อย 6 ครั้ง', 'Complete 6 leisure activities.', '完成 6 次休闲活动。'],
    current: run => count(run.routines?.completed), target: 6,
  },
  {
    id: 'furnished-room', group: 'life', title: ['ห้องนี้ของเรา', 'A room of your own', '自己的小屋'],
    detail: ['ติดตั้งของใช้ถาวรในห้อง 304 อย่างน้อย 3 ชิ้น', 'Install 3 permanent items in Room 304.', '在 304 房间安装 3 件耐用品。'],
    current: run => count(run.gear?.length), target: 3,
  },
  {
    id: 'first-kpi', group: 'work', title: ['เดือนที่ทำได้ตามเป้า', 'A month on target', '达标的一月'],
    detail: ['ปิดเดือนโดยทำ KPI งานประจำถึงเป้าสักครั้ง', 'Reach a regular job’s KPI target in a completed month.', '在一次完整的月结中达到正式工作的 KPI。'],
    current: monthlyKpi, target: 1,
  },
  {
    id: 'first-promotion', group: 'work', title: ['ได้เลื่อนขั้น', 'A step up', '升职一步'],
    detail: ['เลื่อนถึงตำแหน่งระดับ 2 ในอาชีพใดก็ได้', 'Earn a rank 2 position in any career.', '在任意职业中晋升到 2 级岗位。'],
    current: workRank, target: 2,
  },
  {
    id: 'regular-clients', group: 'work', title: ['งานจ็อบบอกต่อ', 'Word of mouth', '口口相传'],
    detail: ['ทำงานฟรีแลนซ์สะสมให้ครบ 25 งาน', 'Complete 25 freelance gigs.', '累计完成 25 份自由职业委托。'],
    current: run => count(run.gigs), target: 25,
  },
  {
    id: 'first-teammate', group: 'shop', title: ['เพื่อนร่วมร้านคนแรก', 'First teammate', '第一位店员'],
    detail: ['สัมภาษณ์และจ้างพนักงานเข้าธุรกิจของคุณหนึ่งคน', 'Interview and hire your first employee.', '面试并雇用第一位员工。'],
    current: run => count(run.staffing?.hires), target: 1,
  },
  {
    id: 'trusted-team', group: 'shop', title: ['หลังร้านไว้ใจได้', 'A trusted crew', '可靠的团队'],
    detail: ['ส่งออร์เดอร์ที่มอบหมายให้ทีมครบ 12 ครั้ง', 'Complete 12 orders delegated to your team.', '完成 12 笔交给团队处理的订单。'],
    current: run => count(run.staffing?.delegated), target: 12,
  },
  {
    id: 'regular-orders', group: 'shop', title: ['ขาประจำในย่าน', 'Neighborhood regulars', '街坊回头客'],
    detail: ['ส่งออร์เดอร์จากกิจการสะสมครบ 40 ครั้ง', 'Complete 40 orders through your businesses.', '从自己的生意累计完成 40 笔订单。'],
    current: run => count(run.orders), target: 40,
  },
  {
    id: 'business-lead', group: 'shop', title: ['กิจการโตเต็มตัว', 'An established business', '成熟的生意'],
    detail: ['ขยายกิจการของคุณขึ้นระดับ 3', 'Grow one of your businesses to level 3.', '将自己的一项生意发展到 3 级。'],
    current: run => count(run.businessLevel), target: 3,
  },
  {
    id: 'emergency-fund', group: 'money', title: ['เงินสำรองฉุกเฉิน', 'Emergency buffer', '应急储备'],
    detail: ['มีเงินสดอย่างน้อย ฿15,000 หลังปิดเดือนแรก', 'Hold at least ฿15,000 in cash after the first monthly close.', '在首次月结后持有至少 ฿15,000 现金。'],
    current: run => run.day > LAST_DAY ? count(run.cash) : 0, target: 15_000,
  },
  {
    id: 'student-clear', group: 'money', title: ['ปิดสมุดหนี้กู้เรียน', 'Student loan cleared', '还清助学贷款'],
    detail: ['จ่ายหนี้กู้เรียนจากวันเริ่มต้นจนยอดเหลือศูนย์', 'Pay off all student debt from the start of this life.', '还清本轮开局时的助学贷款。'],
    current: debtPaid, target: debtOriginal, eligible: run => debtOriginal(run) > 0,
  },
  {
    id: 'skill-hand', group: 'life', title: ['ฝึกจนชำนาญ', 'Practiced hand', '熟能生巧'],
    detail: ['ฝึกฝนจนทักษะถึง 12', 'Build your skill to 12.', '将技能练到 12。'],
    current: run => count(run.skill), target: 12,
  },
  {
    id: 'one-year', group: 'life', title: ['หนึ่งปีในบางรัก', 'A year in Bang Rak', '在挽叻的一年'],
    detail: ['ผ่านการใช้ชีวิตในบางรักปีแรก', 'Complete your first year in Bang Rak.', '完成在挽叻生活的第一年。'],
    current: run => Math.floor((count(run.day) - 1) / daysPerYear), target: 1,
  },
  {
    id: 'career-top', group: 'work', title: ['ถึงขั้นสูงสุด', 'Top of the ladder', '职场顶峰'],
    detail: ['เลื่อนถึงตำแหน่งระดับ 3 ในอาชีพใดก็ได้', 'Earn a rank 3 position in any career.', '在任意职业中晋升到 3 级岗位。'],
    current: workRank, target: 3,
  },
  {
    id: 'retire-proud', group: 'life', title: ['ภูมิใจในทางที่เดิน', 'A life to be proud of', '值得自豪的人生'],
    detail: ['เกษียณโดยได้คะแนนชีวิตอย่างน้อย 70', 'Retire with a life score of at least 70.', '退休时人生评分至少达到 70 分。'],
    current: run => run.retirement?.reason === 'retirement' ? count(run.retirement.score) : 0, target: 70,
  },
  {
    id: 'pass-the-key', group: 'life', title: ['ส่งต่อกุญแจห้อง 304', 'Pass down the key', '传下 304 的钥匙'],
    detail: ['เริ่มเล่นเป็นทายาทในเซฟเดิม', 'Start playing the next generation in this save.', '在同一存档开始下一代的人生。'],
    current: run => familyGeneration(run) - 1, target: 1,
  },
];

export function restoreAchievementBook(raw, run) {
  const earned = {};
  const generation = familyGeneration(run);
  for (const { id } of catalog) {
    const entry = raw?.earned?.[id];
    const day = count(entry?.day);
    const source = count(entry?.generation);
    if (day && source && source <= generation && (source < generation || day <= run.day)) earned[id] = { day, generation: source };
  }
  return { earned, pinned: typeof raw?.pinned === 'string' && Object.hasOwn(earned, raw.pinned) ? raw.pinned : '' };
}

export function achievementStatus(run) {
  const book = run.achievements;
  return catalog.map(({ id, group, title, detail, current, target, eligible }) => {
    const goal = (typeof target === 'function' ? target(run) : target) || 1;
    const earned = book?.earned?.[id];
    return {
      id, group, title, detail, target: goal,
      current: earned ? goal : Math.max(0, Math.min(current(run), goal)),
      eligible: !eligible || eligible(run),
      earned, pinned: book?.pinned === id,
    };
  });
}

export function collectAchievements(run) {
  const book = run.achievements ??= restoreAchievementBook(null, run);
  const first = Object.keys(book.earned).length === 0;
  const newMedals = achievementStatus(run).filter(row => !row.earned && row.eligible && row.current >= row.target);
  for (const { id } of newMedals) book.earned[id] = { day: run.day, generation: familyGeneration(run) };
  if (first && newMedals.length) book.pinned = newMedals[0].id;
}

export function setPinnedAchievement(run, id) {
  if (typeof id !== 'string' || !Object.hasOwn(run.achievements.earned, id)) return false;
  run.achievements.pinned = run.achievements.pinned === id ? '' : id;
  return true;
}

export function pinnedAchievement(run) {
  const id = run.achievements?.pinned;
  return id ? catalog.find(row => row.id === id) : undefined;
}
