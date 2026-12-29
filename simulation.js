import { origins, events, endings, getEnding } from './story.js';
import { TUTORIAL } from './help.js';
import { activitySlotProgress, MAX_ACTIVITIES_PER_DAY } from './activity-capacity.js';
import { restoreWorkEthics, workEthicsOffer, acceptWorkEthics, ethicsLabels } from './work-ethics.js';
import { careerCatalog as jobs, businessCatalog as businesses, difficulties, SHIFT_COMMUTE } from './catalogs.js';
import {
  interviewProfile, interviewRequirements, interviewPassScore, interviewScore,
  interviewScoreMax, hasInterviewApproval, restoreInterviewRecords, interviewText,
  prepareHiring, evaluateInterview, interviewHiringView,
} from './interview.js';
import { careerMetric, careerShiftOutput, restoreCareerKpi } from './career-kpi.js';
import { rivalImpact, rivalText, rivalView, resolveRival, restoreRivals } from './rival-market.js';
import {
  PROMOTION_SHIFTS, promotionText, restoreGrowth, addGrowthStory, nextGrowthStory, finishGrowthStory,
  promotionInterview, refreshPromotion, gradePromotion, clearPromotion,
} from './work-growth.js';
import { restoreCareerLedger, beginCareer, recordCareerReview, leaveCareer } from './career-ledger.js';
import { businessWeeklyOverhead, businessCapitalTarget, businessOrderQuote, businessUpgradeTerms, BUSINESS_LEVEL_BONUS } from './business-economy.js';
import { restoreStaff, clearStaff, staffOrderEffects, staffWageForecast, staffOperatingReserve,
  settleStaff, staffView, changeStaff, staffText } from './business-staff.js';
import { SAVINGS_PRINCIPAL, FUND_COST, FUND_INITIAL_VALUE, savingsPayout, fundValueAfterWeek } from './economy.js';
import {
  createLifeHealth, restoreLifeHealth, beginAttendance, canReapply, healthSummary,
  trackHealthAction, settleHealthDay, acknowledgeSymptoms, requestLeave, visitClinic, HEALTH_NOTICES,
} from './life-health.js';
import { legacyPerk } from './legacy.js';
import { HOMES, PETS, VEHICLE, restoreHomeLife, currentHomeCosts, homeLifeOffer, changeHomeLife,
  homeLifeText, homePetBonuses, homeAssetValue, homeCommuteCost, turnHomeDay } from './home-life.js';
import { restoreArcade, changeArcade } from './minigames.js';
import { restoreMotherLetter, scheduleMotherLetter, motherOffer, claimMotherAid, motherText } from './mother-letter.js';
import { DAILY_ACTIVITIES, dailyActivity, dailyActivityStatus, finishDailyActivity, restoreDailyActivities } from './daily-activities.js';
import { MILESTONES } from './milestones.js';
import { restoreAchievementBook, collectAchievements, setPinnedAchievement } from './achievements.js';
import {
  calendarFor, createLife, createLineage, restoreLife, restoreLineage, restoreRetirement,
  dayAtAge, lifeStageFor, relationshipDueFor, closeLifeMonth, trackLifeCash, collectAllowance,
  retirementSnapshot, successorLineage, LAST_DAY, MONTHS_PER_YEAR,
  RETIREMENT_AGE, SUCCESSION_AGE,
} from './life-cycle.js';
import { lifeStory, retirementEndings } from './life-story.js';
import { castLines } from './generation-cast.js';
import { creditPlan, deviceCondition, phoneOffer } from './life-finance.js';
import { FAMILY_ODDS, economyFor, restoreBackground } from './birth-regions.js';
import { careerTerms, educationInterviewBonus, restoreEducation } from './education-path.js';
import {
  STARTING_SUPPORT, HOUSEHOLD_GOODS, PERMANENT_GEAR_LIMIT, createLifeFinance, restoreLifeFinance, householdEffects,
  financeBill, financeSummary, settleFinanceDay, purchaseOffer, purchaseHousehold,
  financePayment, applyFinancePayment, financeMonthlyForecast, startingLivingCosts,
} from './life-finance.js';

export { careerCatalog, businessCatalog, difficulties } from './catalogs.js';
export { calendarFor, LAST_DAY, MONTHS_PER_YEAR, STARTING_AGE, HOUSEHOLD_AGE, RETIREMENT_AGE, SUCCESSION_AGE } from './life-cycle.js';

export const SLOTS = 3;
export const SAVE_SLOTS = 3;
export const CHARACTER_GENDERS = Object.freeze(['male', 'female']);
export const MINUTES_PER_SLOT = 360;
const MINUTES_PER_DAY = SLOTS * MINUTES_PER_SLOT;
const SAVE_VERSION = 6;
const narrativeEvents = [...events, ...MILESTONES];
const SAVE_KEY = 'bang-rak-life-pixel-run';
const LEGACY_SLOTS_KEY = SAVE_KEY + ':v4';
const PREVIOUS_SAVE_KEY = SAVE_KEY + ':v5';
const CURRENT_SAVE_KEY = SAVE_KEY + ':v6';
const ACTIVE_KEY = CURRENT_SAVE_KEY + ':active';
const MAX_JOURNAL = 160;
const WORKLOAD_ENERGY = 6;
const GIG_OFFER_PERIOD = 7;
const LANGUAGES = ['th', 'en', 'zh'];
const FORMATTERS = ['th-TH', 'en-US', 'zh-CN'].map(locale => new Intl.NumberFormat(locale));
const CASH_TRANSFERS = new Set(['save-deposit', 'save-withdraw', 'fund-buy', 'fund-sell']);
const FINANCE_ACTIONS = {
  'credit-pay-min': 'creditMin', 'credit-pay-full': 'creditFull',
  'education-pay': 'educationPay', 'arrears-pay': 'arrearsPay', 'arrears-pay-full': 'arrearsPayFull',
};
const SHOP_REASONS = {
  cardRequired: 'cardRequired', owned: 'ownedGood', cooldown: 'storeCooldown', delinquent: 'cardDelinquent', limit: 'cardLimit', cash: 'cash',
  unavailable: 'past', shopDay: 'shopDay', shopWork: 'shopWork', cashOnly: 'cashOnly',
};
const memorySaves = new Map();
const memoryOnly = new Set();
let activeSlot = 1;

function localeIndex(lang) {
  const prefix = String(lang).toLowerCase().slice(0, 2);
  return prefix === 'en' ? 1 : prefix === 'zh' ? 2 : 0;
}

function words(lang, values, variables = {}) {
  return (values[localeIndex(lang)] ?? values[0]).replace(/\{(\w+)\}/g, (_, key) => variables[key] ?? '');
}

function amount(lang, value) {
  return `฿${FORMATTERS[localeIndex(lang)].format(value)}`;
}

const text = {
  cardRequired: ['สมัครบัตรที่เมนูการเงินก่อน','Apply for a card in Finance first','请先在财务菜单申请信用卡'],
  noJob: ['ยังไม่มีงานประจำ', 'No regular job', '暂无固定工作'],
  noBusiness: ['ยังไม่เปิดกิจการ', 'No business yet', '尚未开业'],
  periods: [
    ['เช้า', 'Morning', '上午'], ['บ่าย', 'Afternoon', '下午'],
    ['เย็น', 'Evening', '傍晚'],
  ],
  join: ['สมัครงานที่{place}', 'Apply at the {place}', '应聘{place}'],
  jobOffer: ['เริ่มเป็น{title} ได้ {pay} ต่อกะ สะสมกะและฝึกทักษะเพื่อเลื่อนตำแหน่ง', 'Start as {title} at {pay} a shift. Build skills and experience to earn promotions.', '从{title}做起，每班收入 {pay}。积累经验、提升技能可获得晋升。'],
  jobSwitchLock: ['ลาออกจากงานเดิมก่อนยืนยันเข้าทำงานที่ใหม่', 'Resign from your current job before accepting the new position.', '请先辞去现职，再确认接受新职位。'],
  jobResign: ['ลาออกจากงาน', 'Resign from this job', '辞去当前工作'],
  jobResignDetail: ['เก็บประวัติผลงานไว้ใช้สมัครที่อื่น ตำแหน่งและค่าจ้างเดิมสิ้นสุด', 'Keep your work record for future applications. Your current role and wages end.', '工作记录会保留供未来应聘使用，当前职位与工资将终止。'],
  shift: ['เข้ากะที่{place}', 'Work a shift at the {place}', '去{place}上班'],
  shiftGrowth: ['เปิดสัมภาษณ์เมื่อเข้ากะ {done}/{target} ครั้ง มีทักษะ {skill} และถึงเป้า KPI', 'Open the promotion interview with {done}/{target} shifts, skill {skill}, and the KPI target reached.', '累计 {done}/{target} 个班次、技能 {skill} 并达到 KPI 后开放晋升面试。'],
  kpiShift: ['คาดว่าผลงานรอบนี้ +{gain} · {label}', 'Expected KPI +{gain} · {label}', '预计 KPI +{gain} · {label}'],
  kpiGain: ['KPI +{gain} · {label} {current}/{target}', 'KPI +{gain} · {label} {current}/{target}', 'KPI +{gain} · {label} {current}/{target}'],
  kpiReview: ['สรุป KPI · {place}', 'KPI review · {place}', 'KPI 回顾 · {place}'],
  kpiReviewLine: ['{label} {current}/{target} · {assessment}', '{label} {current}/{target} · {assessment}', '{label} {current}/{target} · {assessment}'],
  kpiReached: ['ถึงเป้าประจำเดือน', 'Monthly target met', '已达到月度目标'],
  kpiMissed: ['ยังต่ำกว่าเป้าประจำเดือน', 'Below monthly target', '尚未达到月度目标'],
  shiftTop: ['ถึงตำแหน่งสูงสุดแล้ว เข้ากะได้วันละครั้ง', 'Top rank reached. One shift per day.', '已达到最高职位，每天可上一个班。'],
  shiftLock: ['เข้ากะไปแล้ววันนี้', 'You already worked a shift today.', '今天已经上过班了。'],
  gigNext: ['งานนี้เปิดรับอีกครั้ง ปี {year} เดือน {month} วันที่ {day}', 'Next posting: year {year}, month {month}, day {day}.', '这项工作将在第 {year} 年第 {month} 月第 {day} 天再次开放。'],
  gigLock: ['รับงานจ็อบไปแล้ววันนี้', 'You already took a gig today.', '今天已经接过零工了。'],
  dayLock: ['เปิดตั้งแต่วันที่ {day}', 'Unlocks on day {day}.', '第 {day} 天开放。'],
  skillLock: ['ต้องมีทักษะ {skill}', 'Requires skill {skill}.', '需要技能达到 {skill}。'],
  businessFloat: ['ต้องมีเงินสดรวม {cash} เพื่อกันทุนหมุนหลังทำรายการ', 'Keep {cash} in cash to leave working capital after this purchase.', '现金需达到 {cash}，以便完成本次支出后仍有周转金。'],
  startupLock: ['ต้องมีทักษะ 2 และชื่อเสียง 2', 'Requires skill 2 and reputation 2.', '需要技能 2 点及声望 2 点。'],
  startup: ['เปิดกิจการ {business}', 'Open {business}', '开办{business}'],
  ordersLock: ['ส่งครบตามกำลังผลิตวันนี้แล้ว', 'You reached today’s capacity.', '今天的产能已用完。'],
  suppliesLock: ['ต้องมีค่าต้นทุน {cash}', 'You need {cash} for supplies.', '需要 {cash} 支付成本。'],
  order: ['เหลือ {cash} หลังหักวัตถุดิบ {cost} ก่อนค่าใช้จ่ายประจำ ส่งได้วันละ {capacity} รอบ', 'Earn {cash} after supplies of {cost}. Daily capacity: {capacity}.', '扣除 {cost} 成本后盈利 {cash}。每天最多做 {capacity} 单。'],
  upgrade: ['เพิ่มกำลังผลิต', 'Expand capacity', '扩大产能'],
  upgradeDetail: ['ขยายเป็น{next} รับงานได้วันละ {capacity} รอบ รายรับเพิ่ม {bonus} ต่อรอบก่อนค่าใช้จ่ายประจำ', 'Expand to {next}: handle {capacity} orders daily and earn {bonus} more per order before overhead.', '扩展为{next}，每天最多完成 {capacity} 单，每单在经营固定开支前多赚 {bonus}。'],
  upgradeLock: ['กิจการนี้ต้องส่งงาน {done}/{orders} รอบ และมีทักษะ {skill}', 'Complete {orders} orders at this business ({done} done) and reach skill {skill}.', '本店需要完成 {orders} 单（已完成 {done} 单），且技能达到 {skill}。'],
  closeBusiness: ['เลิกกิจการปัจจุบัน', 'Close this business', '关闭当前生意'],
  closeBusinessDetail: ['ปิดกิจการเพื่อเลือกเปิดอย่างอื่น ใบอนุญาตและเลเวลร้านเดิมสิ้นสุด', 'Close operations before opening another business. The old business level and license end.', '关闭当前经营后可开办新生意。原店的营业资格和等级将结束。'],
  workloadCost: ['ทำงานหารายได้ต่อเนื่องวันนี้ ใช้พลังเพิ่ม {energy}', 'Earlier paid work today adds {energy} energy cost.', '今天已完成的有偿工作使本次额外消耗 {energy} 点体力。'],
  weatherCost: ['อากาศแปรปรวน ใช้พลังเพิ่ม {energy}', 'Weather adds {energy} energy cost.', '天气使体力消耗增加 {energy} 点。'],
  outageCost: ['ไฟดับ รายรับงานนี้ลดลง {cash}', 'Outage reduces the proceeds by {cash}.', '停电使本单收入减少 {cash}。'],
  weatherRevenue: ['ยอดขายลดลง {cash} เพราะฝน', 'Rain reduces these proceeds by {cash}.', '下雨使本单收入减少 {cash}。'],
  forecast: ['ประกาศสภาพอากาศ', 'Weather notice', '天气通知'],
  rain: ['ฝนเริ่มลง งานกลางแจ้งใช้แรงเพิ่ม', 'Rain starts. Outdoor work takes more energy.', '开始下雨。户外活动消耗更多体力。'],
  storm: ['พายุเข้า ค่าพลังงานกลางแจ้งสูงขึ้น', 'A storm arrives. Outdoor work takes more energy.', '暴雨来袭。户外作业需要更多体力。'],
  blackout: ['ไฟดับบางช่วง ธุรกิจใช้ไฟสำรองและรายได้ลดลงจนกว่าไฟจะกลับมา', 'Power outage. Businesses rely on backup lighting and earn less until power returns.', '局部停电。恢复供电前，商家使用备用照明，收入有所下降。'],
  powerBack: ['ไฟกลับมาแล้ว', 'Power is back.', '供电已恢复。'],
  monthRecord: ['ปิดบัญชีเดือน {month}', 'Month {month} statement', '第 {month} 月结算'],
  yearRecord: ['สิ้นปีที่ {year}', 'End of year {year}', '第 {year} 年结束'],
  birthday: ['วันเกิดในบางรัก', 'A Birthday in Bang Rak', '挽叻的生日'],
  birthdayBody: ['ขึ้นปีใหม่ในเกม และคุณอายุ {age} ปีแล้ว', 'A new game year begins. You are now {age}.', '新的一年开始了，你现在 {age} 岁。'],
  archived: ['บันทึกชีวิตนี้เข้าหอเรื่องราวแล้ว', 'This life is now archived.', '这段人生已归档。'],
  archivedBody: ['เก็บบันทึกเมื่ออายุ {age} ปี เงินสุทธิ {reserve}', 'Archived at age {age} with net funds of {reserve}.', '归档时 {age} 岁，净资产为 {reserve}。'],
  archiveEarly: ['เกษียณก่อนเก็บชีวิตนี้เข้าหอเรื่องราว', 'Retire before archiving this life.', '退休后即可归档这段人生。'],
  archiveBusy: ['รอให้กิจกรรมที่กำลังทำเสร็จก่อนเก็บชีวิตนี้', 'Finish the current activity before archiving this life.', '请先完成当前活动，再归档这段人生。'],
  saveConflict: ['ช่องนี้มีบันทึกใหม่จากหน้าต่างอื่น กลับหน้าแรกเพื่อโหลดบันทึกล่าสุด', 'Another window saved to this slot. Return to the title to load the latest save.', '另一个窗口写入了此存档位。请返回标题加载最新存档。'],
  statement: ['เงินสุทธิ {reserve} · หนี้คงเหลือ {debt}', 'Net funds {reserve} · outstanding debt {debt}', '净资产 {reserve} · 未偿欠款 {debt}'],
  clockEarly: ['ยังไม่ถึงเวลาเปลี่ยนช่วง', 'The clock has not reached the next period.', '还没到下一个时段。'],
  learn: ['ฝึกทักษะที่ศูนย์ชุมชน', 'Study at the community center', '在社区中心学习'],
  learnDetail: ['ฝึกทำบัญชีและคุยกับลูกค้า เพิ่มทักษะ {gain}', 'Practice bookkeeping and customer service. Gain {gain} skill.', '练习记账和客户沟通。技能 +{gain}。'],
  learnLock: ['ทักษะเต็มแล้ว', 'You reached the skill cap.', '技能已达到上限。'],
  rest: ['นอนพักที่ห้อง', 'Nap at home', '在家小睡'],
  restDetail: ['ฟื้นพลัง {energy} และกำลังใจ 10', 'Recover {energy} energy and 10 morale.', '恢复 {energy} 点体力和 10 点心情。'],
  restLock: ['พลังและกำลังใจเต็มแล้ว', 'Energy and morale are already full.', '体力和心情都已恢复。'],
  community: ['แวะคุยที่ตลาด', 'Visit the market', '逛一逛市场'],
  communityDetail: ['ช่วยเก็บแผงและรู้จักคนในย่าน ชื่อเสียง +2 กำลังใจ +5', 'Help pack up a stall and meet neighbors. +2 reputation, +5 morale.', '帮忙收摊，认识街坊。声望 +2，心情 +5。'],
  communityLock: ['ไปตลาดแล้ววันนี้', 'You already visited the market today.', '今天已经去过市场了。'],
  activityGear: ['ต้องมี{item}ก่อน', 'Requires a {item}.', '需要{item}。'],
  activityPower: ['ไฟดับอยู่ รอไฟกลับก่อน', 'Wait until the power returns.', '停电中，请等来电。'],
  activityWeather: ['พายุเข้า งดกิจกรรมกลางแจ้ง', 'Outdoor activity is closed during the storm.', '暴风雨期间暂停户外活动。'],
  activityWeekend: ['เปิดเฉพาะสองวันท้ายสัปดาห์', 'Opens on the last two days of the week.', '每周最后两天开放。'],
  activitySick: ['พักให้หายก่อนออกไปทำกิจกรรม', 'Recover before heading out.', '请先休养再出门。'],
  shopDay: ['เปิดขายเดือน {month} วันที่ {day}', 'On sale from month {month}, day {day}.', '第 {month} 月第 {day} 天开始销售。'],
  shopWork: ['ทำกะ จ็อบ และออร์เดอร์รวม {count} ครั้งก่อน', 'Complete {count} shifts, gigs, or orders in total.', '累计完成 {count} 次班次、零工或订单。'],
  cashOnly: ['สินค้านี้รับเฉพาะเงินสด', 'Cash only.', '仅收现金。'],
  kettle: ['กาต้มน้ำ', 'Electric kettle', '电水壶'],
  kettleDetail: ['เปิดกิจกรรมทำมื้ออุ่นที่ห้อง 304 ค่าไฟเพิ่ม ฿20 ต่อเดือน', 'Unlocks cooking in Room 304. Adds ฿20 a month to the power bill.', '解锁 304 室煮饭。每月电费增加 ฿20。'],
  lamp: ['โคมไฟอ่านหนังสือ', 'Reading lamp', '阅读灯'],
  lampDetail: ['เปิดกิจกรรมอ่านหนังสือที่ห้อง 304 ค่าไฟเพิ่ม ฿18 ต่อเดือน', 'Unlocks reading in Room 304. Adds ฿18 a month to the power bill.', '解锁 304 室阅读。每月电费增加 ฿18。'],
  mattress: ['ฟูกนอนใหม่', 'New mattress', '新床垫'],
  mattressDetail: ['นอนพักที่ห้องได้พลังเพิ่ม 8 ต่อครั้ง', 'Napping at home restores 8 extra energy.', '在家小睡时额外恢复 8 点体力。'],
  backup: ['แบตเตอรี่สำรอง', 'Backup battery', '备用电池'],
  backupDetail: ['ไฟดับยังใช้กาต้มน้ำ โคมไฟ และชุดทำงานได้ คืนไฟดับฟื้นพลังดีขึ้น ค่าไฟเพิ่ม ฿30 ต่อเดือน', 'Keeps the kettle, lamp and work kit powered during outages. Improves recovery on those nights. Adds ฿30 monthly for charging.', '停电时可为电水壶、灯和工作设备供电，并改善当晚恢复。每月充电增加 ฿30。'],
  fan: ['พัดลมตั้งโต๊ะ', 'Desk fan', '台式风扇'],
  fanDetail: ['ฟื้นพลังเพิ่ม 6 ทุกคืน ค่าไฟเพิ่ม ฿55 ต่อเดือน', 'Recover 6 extra energy nightly. Up to ฿55 more electricity per month.', '每晚多恢复 6 点体力。每月电费最多增加 ฿55。'],
  kit: ['อุปกรณ์ทำงาน', 'Work kit', '工作工具'],
  kitDetail: ['รายได้ฟรีแลนซ์เพิ่ม ฿35 ต่อครั้ง ค่าไฟเพิ่ม ฿35 ต่อเดือน', 'Earn ฿35 more per gig. Up to ฿35 more electricity per month.', '每份零工多赚 ฿35。每月电费最多增加 ฿35。'],
  commute: ['ค่าจ้าง {pay} หักค่าเดินทาง {cost}', '{pay} wage minus {cost} commute', '工资 {pay}，扣除通勤费 {cost}'],
  creditPart: ['ชำระบัตรบางส่วน', 'Make a partial card payment', '部分偿还信用卡'],
  fridge: ['ตู้เย็น', 'Refrigerator', '冰箱'],
  fridgeDetail: ['ลดค่าอาหาร ฿12 ต่อวัน ค่าไฟเพิ่ม ฿120 ต่อเดือน', 'Save ฿12 on food per day. Up to ฿120 more electricity per month.', '每日伙食费节省 ฿12。每月电费最多增加 ฿120。'],
  washer: ['เครื่องซักผ้า', 'Washing machine', '洗衣机'],
  washerDetail: ['ฟื้นพลังเพิ่ม 4 ทุกคืน ค่าไฟเพิ่ม ฿90 ต่อเดือน', 'Recover 4 extra energy nightly. Up to ฿90 more electricity per month.', '每晚多恢复 4 点体力。每月电费最多增加 ฿90。'],
  comfort: ['วันพักกับครอบครัว', 'A Day Out With Family', '和家人出去走走'],
  comfortDetail: ['เพิ่มกำลังใจ 14 ใช้พลังลดลง 3 ต่อรอบงานเป็นเวลา 3 วัน', 'Gain 14 morale. Paid work costs 3 less energy per activity for 3 days.', '心情增加 14，三天内每项有偿工作少消耗 3 点体力。'],
  buyCash: ['ซื้อสด · {item}', 'Pay cash · {item}', '现金购买 · {item}'],
  buyCredit: ['ซื้อด้วยบัตร · {item}', 'Pay by card · {item}', '刷卡购买 · {item}'],
  cardCharge: ['เพิ่มยอดบัตร {cash}', 'Adds {cash} to your card.', '信用卡欠款增加 {cash}。'],
  ownedGood: ['มีสิ่งนี้แล้ว', 'Already owned.', '已经拥有。'],
  storeCooldown: ['ซื้อได้อีกครั้งใน {days} วัน', 'Available again in {days} days.', '{days} 天后可以再次购买。'],
  cardDelinquent: ['ชำระยอดค้างก่อนใช้บัตรอีกครั้ง', 'Clear overdue installments before using the card again.', '请先补缴逾期款，再使用信用卡。'],
  cardLimit: ['วงเงินบัตรไม่พอ', 'The card has insufficient available credit.', '信用卡可用额度不足。'],
  creditMin: ['จ่ายยอดขั้นต่ำบัตร', 'Pay card minimum', '支付信用卡最低还款额'],
  creditFull: ['ปิดยอดบัตรทั้งหมด', 'Pay full card balance', '还清信用卡'],
  educationPay: ['จ่ายหนี้การศึกษา', 'Pay education debt', '偿还助学贷款'],
  arrearsPay: ['จ่ายค่าครองชีพค้าง', 'Pay living-cost arrears', '补缴拖欠的生活费'],
  arrearsPayFull: ['ปิดค่าครองชีพค้างทั้งหมด', 'Clear all living-cost arrears', '结清拖欠的生活费'],
  electricity: ['ค่าไฟ {cash}', 'Electricity {cash}', '电费 {cash}'],
  studentPaid: ['จ่ายหนี้การศึกษา {cash}', 'Education payment {cash}', '已偿还助学贷款 {cash}'],
  studentMissed: ['หนี้การศึกษาค้าง {cash}', 'Overdue education payment {cash}', '助学贷款逾期 {cash}'],
  cardInterest: ['ดอกเบี้ยบัตร {cash}', 'Card interest {cash}', '信用卡利息 {cash}'],
  cardMissed: ['จ่ายขั้นต่ำบัตรไม่ครบ {cash}', 'Unpaid card minimum {cash}', '信用卡最低还款尚欠 {cash}'],
  financeWarning: ['แจ้งเตือนหนี้', 'Debt warning', '债务预警'],
  financeWarningBody: ['ชำระยอดค้างภายใน {days} วัน', 'Resolve overdue debt within {days} days.', '请在 {days} 天内处理逾期债务。'],
  financeRecovered: ['พ้นช่วงเตือนหนี้แล้ว', 'Debt warning cleared.', '债务预警已解除。'],
  bankLock: ['ทำรายการธนาคารไปแล้ววันนี้', 'You already used the bank today.', '今天已经办理过银行业务。'],
  deposit: ['ฝากเงินออม', 'Open a savings deposit', '存入储蓄'],
  depositDetail: ['ฝาก ฿5,000 รับดอกเบี้ย ฿12 ทุก 30 วันที่ครบ ถอนได้เมื่อจำเป็น', 'Deposit ฿5,000 and earn ฿12 per complete 30 days. Withdraw when needed.', '存入 ฿5,000，每满 30 天获 ฿12 利息，需要时可取出。'],
  withdraw: ['ถอนเงินออม', 'Withdraw savings', '提取储蓄'],
  withdrawDetail: ['ถอนเงินพร้อมดอกเบี้ยที่ครบกำหนด', 'Withdraw your deposit and any interest earned.', '取回本金和到期利息。'],
  buy: ['ซื้อกองทุนในเกม', 'Buy the in-game fund', '购买游戏内基金'],
  buyDetail: ['จ่าย ฿2,000 รวมค่าธรรมเนียม ฿20 มูลค่าขึ้นลงตอนสิ้นสัปดาห์', 'Pay ฿2,000 including a ฿20 fee. Value can rise or fall at week-end.', '支付 ฿2,000（含 ฿20 手续费）。市值在周末可升可跌。'],
  sell: ['ขายกองทุน', 'Sell the fund', '出售基金'],
  sellDetail: ['รับมูลค่ากองทุนล่าสุดเป็นเงินสด', 'Convert the current fund value back to cash.', '按当前市值换回现金。'],
  repay: ['จ่ายคืนหนี้', 'Repay debt', '偿还欠款'],
  repayDetail: ['ลดยอดหนี้ {cash}', 'Pay down {cash} of your debt.', '偿还 {cash} 欠款。'],
  illness: ['ป่วยอยู่ ต้องพักหรือพบแพทย์ก่อน', 'You are unwell. Rest or visit the hospital first.', '身体不适，请先休息或就医。'],
  sickRest: ['พักฟื้นที่ห้อง', 'Recover at home', '在房间休养'],
  sickRestDetail: ['ใช้เวลาพัก พลังและความสุขเพิ่ม และใช้เป็นเหตุลาป่วยสำหรับวันนี้', 'Rest to recover energy and morale. This counts as an excused sick day.', '休息可恢复体力和心情，并可作为当天病假。'],
  clinic: ['ไปโรงพยาบาล', 'Visit the hospital', '去医院'],
  clinicDetail: ['ตรวจรักษา ฟื้นพลัง 12 ลดช่วงพักฟื้น และมีใบรับรองลาป่วย', 'Receive care, regain 12 energy, shorten recovery and have sick leave recorded.', '接受诊疗恢复 12 体力，缩短恢复时间并记为病假。'],
  leave: ['แจ้งลางานวันนี้', 'Request leave today', '申请今日休假'],
  leaveDetail: ['ใช้สิทธิ์ลาหนึ่งวัน งดนับขาดงานสำหรับกะวันนี้', 'Use one leave day to excuse today’s required shift.', '使用一天休假，今日应上班次不计缺勤。'],
  noLeave: ['วันนี้แจ้งลาไม่ได้', 'Leave is unavailable today.', '今天无法请假。'],
  noCare: ['วันนี้ไม่มีการรักษาที่ต้องทำ', 'No treatment is needed today.', '今天无需治疗。'],
  reapply: ['สมัครที่เดิมได้อีกในวันที่ {day}', 'You can reapply here on day {day}.', '可于第 {day} 天重新申请该公司。'],
  past: ['ชีวิตนี้ถูกเก็บเป็นเรื่องราวแล้ว', 'This life has been archived.', '这段人生已归档。'],
  currentEvent: ['คุยกับคนที่รออยู่ก่อน', 'Finish today’s conversation first.', '请先完成今天的对话。'],
  time: ['ใช้เวลาวันนี้ครบแล้ว', 'You used all of today’s time.', '今天的时段已用完。'],
  energy: ['ต้องมีพลัง {energy}', 'Requires {energy} energy.', '需要 {energy} 点体力。'],
  cash: ['ต้องมีเงินสด {cash}', 'Requires {cash} in cash.', '需要现金 {cash}。'],
  missingAction: ['กิจกรรมนี้ไม่อยู่ในรายการแล้ว', 'That activity is no longer available.', '这项活动已不再开放。'],
  missingChoice: ['ยังไม่มีเรื่องให้ตัดสินใจ', 'There is no choice to make yet.', '目前没有可做的选择。'],
  done: ['เรียบร้อย', 'Done', '已完成'],
  promotion: ['เลื่อนตำแหน่งเป็น {name}', 'Promoted to {name}', '升任{name}'],
  totalOrders: ['ส่งแล้ว {total} รอบ', '{total} orders delivered', '已完成 {total} 单'],
  stats: [
    ['เงินสด', 'Cash', '现金'], ['พลัง', 'Energy', '体力'], ['กำลังใจ', 'Morale', '心情'],
    ['ทักษะ', 'Skill', '技能'], ['ชื่อเสียง', 'Reputation', '声望'], ['หนี้', 'Debt', '欠款'],
  ],
  dayClose: ['สรุปสิ้นวัน', 'Day close', '日结'],
  dayExpenses: ['ค่าใช้จ่ายวันนี้ {cash}', 'Today’s bills {cash}', '今日支出 {cash}'],
  rent: ['ค่าเช่า {cash}', 'Rent {cash}', '房租 {cash}'],
  overhead: ['ค่าดำเนินกิจการ {cash}', 'Business overhead {cash}', '经营费用 {cash}'],
  newDebt: ['เพิ่มหนี้ {cash}', 'Debt increased by {cash}', '欠款增加 {cash}'],
  sleep: ['พลังหลังนอน +{energy}', 'Energy after sleep +{energy}', '睡眠恢复体力 +{energy}'],
  fundChange: ['กองทุน {change}', 'Fund {change}', '基金 {change}'],
  reserveGoal: ['เงินสำรอง', 'Cash reserve', '备用金'],
  reserveGoalDetail: ['เหลือ ฿1,800 หลังรวมเงินออมและหักหนี้', 'Keep ฿1,800 after savings and debt are counted.', '计入资产、扣除欠款后，留出 ฿1,800。'],
  skillGoal: ['ทักษะทำมาหากิน', 'Marketable skills', '谋生技能'],
  skillGoalDetail: ['ฝึกทักษะให้ถึง 5 เพื่อเข้าถึงงานที่จ่ายดีขึ้น', 'Reach skill 5 to unlock better-paying work.', '技能达到 5，解锁收入更高的工作。'],
  businessGoal: ['กิจการแรก', 'First business', '第一门生意'],
  businessGoalDetail: ['เลือกและเปิดกิจการในย่านหนึ่งอย่าง', 'Choose and open a neighborhood business.', '选择并开办一家社区生意。'],
  routeGoal: ['รายได้ต่อเนื่อง', 'Regular income', '稳定收入'],
  routeGoalDetail: ['ส่งงานกิจการ 5 รอบ รับงานจ็อบ 5 งาน หรือเข้ากะ 10 ครั้ง', 'Fill 5 orders, take 5 gigs, or work 10 shifts.', '完成 5 单生意、接 5 次零工，或上 10 个班。'],
};

// Starting careers, gigs, and setup costs come from the Unity edition’s CSVs.
// Payouts and costs are scaled to Bang Rak's playable 30-day calendar.
const gigs = [
  {
    id: 'gig-delivery', day: 1, skill: 1, energy: 18, pay: 270, legacyPay: 350, exposed: true,
    title: ['ขับรถส่งของพาร์ทไทม์', 'Part-time delivery', '兼职配送'],
    detail: ['ส่งของจากหน้าตลาดให้ทันก่อนร้านปิด ชื่อเสียง +1', 'Deliver a parcel before the shops close. +1 reputation.', '在商铺打烊前送达货物。声望 +1。'],
  },
  {
    id: 'gig-catering', day: 4, skill: 3, energy: 23, pay: 370, legacyPay: 450, offerDays: [0, 2, 4],
    title: ['รับจ้างเสิร์ฟงานจัดเลี้ยง', 'Catering shift', '宴会帮工'],
    detail: ['ช่วยจัดโต๊ะและเสิร์ฟงานชุมชน ชื่อเสียง +1', 'Set tables and serve at a community dinner. +1 reputation.', '帮社区聚餐布置餐桌并上菜。声望 +1。'],
  },
  {
    id: 'gig-barista', day: 8, skill: 5, energy: 18, pay: 450, legacyPay: 500, offerDays: [0, 2, 5],
    title: ['บาริสต้างานอีเวนต์', 'Event barista', '活动咖啡师'],
    detail: ['ชงกาแฟในงานเปิดร้านของคนในย่าน ชื่อเสียง +1', 'Make coffee for a neighborhood shop opening. +1 reputation.', '在街坊的新店开业活动上做咖啡。声望 +1。'],
  },
  {
    id: 'gig-stock', day: 2, skill: 1, energy: 20, pay: 260, legacyPay: 340,
    title: ['รับจ้างจัดสต็อก', 'Stockroom gig', '临时理货'],
    detail: ['เช็กสินค้าและเติมชั้นวาง ชื่อเสียง +1', 'Check inventory and restock shelves. +1 reputation.', '盘点存货并补齐货架。声望 +1。'],
  },
  {
    id: 'gig-jewelry', day: 6, skill: 4, energy: 17, pay: 375, legacyPay: 425, offerDays: [0, 3, 5],
    title: ['รับร้อยเครื่องประดับ', 'Jewelry assembly', '串制首饰'],
    detail: ['ร้อยลูกปัดตามแบบของร้าน ชื่อเสียง +1', 'String beads to a shop’s sample. +1 reputation.', '按照店家的样品串珠。声望 +1。'],
  },
  {
    id: 'gig-fashion', day: 7, skill: 3, energy: 20, pay: 360, legacyPay: 420, offerDays: [0, 1, 4],
    title: ['ถ่ายภาพเสื้อผ้า', 'Clothing photo shoot', '拍摄服装图片'],
    detail: ['เตรียมราวเสื้อและถ่ายภาพลงแค็ตตาล็อก ชื่อเสียง +1', 'Set up samples and shoot catalog photos. +1 reputation.', '布置样衣并拍摄商品目录。声望 +1。'],
  },
  {
    id: 'gig-review', day: 9, skill: 4, energy: 15, pay: 370, legacyPay: 430, offerDays: [0, 2, 4],
    title: ['เขียนรีวิวสินค้าชุมชน', 'Write a product review', '撰写社区商品测评'],
    detail: ['ทดลองสินค้าจริงก่อนเขียน ชื่อเสียง +1', 'Try a neighborhood product and write about it. +1 reputation.', '试用街区商品并写下体验。声望 +1。'],
  },
  {
    id: 'gig-harvest', day: 7, skill: 2, energy: 24, pay: 410, legacyPay: 465, offerDays: [0, 2, 5], exposed: true,
    title: ['แพ็กผลผลิตจากสวน', 'Pack farm produce', '包装农产品'],
    detail: ['คัดและแพ็กผลผลิตพร้อมส่งตลาด ชื่อเสียง +1', 'Sort and pack produce for the market. +1 reputation.', '把农产品分拣打包后送往市场。声望 +1。'],
  },
  {
    id: 'gig-sourcing', day: 10, skill: 5, energy: 16, pay: 430, legacyPay: 480, offerDays: [0, 3, 5],
    title: ['คัดใบสมัครงาน', 'Screen job applications', '筛选求职申请'],
    detail: ['เทียบประสบการณ์ผู้สมัครกับงานที่ร้านต้องการ ชื่อเสียง +1', 'Match applications to a shop’s criteria. +1 reputation.', '按店家的要求筛选合适的申请。声望 +1。'],
  },
  {
    id: 'gig-viewing', day: 12, skill: 6, energy: 24, pay: 495, legacyPay: 570, offerDays: [0, 1, 4], exposed: true,
    title: ['พาลูกค้าดูห้องเช่า', 'Assist a property viewing', '协助带看出租房'],
    detail: ['เช็กสภาพห้องและพาลูกค้าเข้าชมตามนัด ชื่อเสียง +1', 'Check the room and guide the viewing. +1 reputation.', '检查房间并按约接待看房客户。声望 +1。'],
  },
];

function nextGigOffer(gig, day) {
  if (!gig.offerDays) return day;
  const offset = (day - gig.day) % GIG_OFFER_PERIOD;
  const next = gig.offerDays.find(position => position >= offset);
  return day - offset + (next ?? GIG_OFFER_PERIOD + gig.offerDays[0]);
}

function inferPaidToday(run) {
  const orders = Number.isSafeInteger(run.ordersToday) ? run.ordersToday : 0;
  const slots = Number.isSafeInteger(run.slot) ? run.slot : 0;
  const completed = Number(run.shiftToday === true) + Number(run.gigToday === true) + orders;
  return Math.max(0, Math.min(slots, completed));
}

const statKeys = ['cash', 'energy', 'morale', 'skill', 'reputation', 'debt'];
const savedFlagKeys = ['shiftToday', 'gigToday', 'communityToday', 'bankToday', 'finished'];
const savedIntKeys = [
  ...statKeys, 'day', 'slot', 'businessLevel', 'orders', 'ordersToday', 'gigs', 'shifts',
  'jobShifts', 'workLevel', 'savings', 'savingsDay', 'fundValue', 'fundBoughtDay', 'customers', 'marketSeed',
  'businessOrders', 'clockSlot', 'clockMinute', 'paidToday',
];

function safeName(name) {
  const cleaned = String(name ?? '').replace(/[<>\u0000-\u001f]/g, '').trim();
  if (!cleaned) return 'ข้าวใหม่';
  if (Intl.Segmenter) {
    return Array.from(new Intl.Segmenter().segment(cleaned), item => item.segment).slice(0, 24).join('');
  }
  return Array.from(cleaned).slice(0, 24).join('');
}

function safeAvatar(id) {
  return typeof id === 'string' && /^[a-z0-9_-]{0,40}$/i.test(id) ? id : '';
}

function safeGender(gender) {
  return CHARACTER_GENDERS.includes(gender) ? gender : '';
}

function localizedTexts(values) {
  return Array.isArray(values) && values.length === LANGUAGES.length
    && values.every(value => typeof value === 'string' && value.length <= 1000 && !/[<>]/.test(value));
}

function cleanSlot(id) {
  const value = Number(id);
  return Number.isInteger(value) && value >= 1 && value <= SAVE_SLOTS ? value : 1;
}

function getActiveSlot() {
  try {
    const storage = globalThis.localStorage;
    return cleanSlot(storage?.getItem(ACTIVE_KEY) ?? storage?.getItem(PREVIOUS_SAVE_KEY + ':active')
      ?? storage?.getItem(LEGACY_SLOTS_KEY + ':active') ?? storage?.getItem(SAVE_KEY + ':active') ?? activeSlot);
  } catch {
    return activeSlot;
  }
}

export function setActiveSlot(id) {
  activeSlot = cleanSlot(id);
  try { globalThis.localStorage?.setItem(ACTIVE_KEY, String(activeSlot)); }
  catch { /* This session can still switch slots. */ }
  return activeSlot;
}

function migrate(run) {
  const oldFinished = run.finished === true;
  const oldDay = run.day;
  const clockSlot = oldFinished ? 0 : Math.min(run.slot, SLOTS - 1);
  const endingId = oldFinished
    ? getEnding({ ...run, reserve: run.cash + run.savings + run.fundValue - run.debt }).id
    : '';
  return {
    ...run, version: SAVE_VERSION, difficultyId: 'standard', clockSlot, clockMinute: clockSlot * MINUTES_PER_SLOT,
    activity: null, location: run.businessId ? 'business' : run.jobId ? 'job' : 'home',
    businessOrders: run.orders, endingId, finished: false, interviews: {},
    day: oldFinished && oldDay === LAST_DAY ? LAST_DAY + 1 : oldDay,
    slot: oldFinished ? 0 : run.slot, ordersToday: oldFinished ? 0 : run.ordersToday,
    shiftToday: oldFinished ? false : run.shiftToday, gigToday: oldFinished ? false : run.gigToday,
    communityToday: oldFinished ? false : run.communityToday, bankToday: oldFinished ? false : run.bankToday,
    journal: Array.isArray(run.journal) ? run.journal.slice(-MAX_JOURNAL) : run.journal,
  };
}

function readSave(raw) {
  try {
    let value = typeof raw === 'string' && raw.length <= 750_000 ? JSON.parse(raw) : null;
    const earlierSave = [1, 2, 3, 4].includes(value?.version);
    if (value?.version === 1) {
      if (!Number.isSafeInteger(value.day) || value.day < 1 || value.day > LAST_DAY
        || !Number.isSafeInteger(value.slot) || value.slot < 0 || value.slot > SLOTS
        || typeof value.finished !== 'boolean' || (value.finished && value.day !== LAST_DAY)) return null;
      value = migrate(value);
    } else if (value?.version === 2) {
      const pending = value.activity?.id;
      const interviews = interviewProfile(pending) ? { [pending]: { legacy: true } } : {};
      value = { ...value, version: SAVE_VERSION, interviews };
    } else if ([3, 4, 5].includes(value?.version)) {
      value = { ...value, version: SAVE_VERSION };
    }
    if (value?.paidToday === undefined && value && typeof value === 'object') {
      value.paidToday = inferPaidToday(value);
    }
    if (!value || value.version !== SAVE_VERSION || typeof value.name !== 'string'
      || !origins.some(origin => origin.id === value.originId)
      || !difficulties.some(difficulty => difficulty.id === value.difficultyId)
      || !savedIntKeys.every(key => Number.isSafeInteger(value[key]) && value[key] >= 0 && value[key] <= 1_000_000_000)
      || !savedFlagKeys.every(key => typeof value[key] === 'boolean')
      || value.day < 1 || value.slot > MAX_ACTIVITIES_PER_DAY || value.paidToday > value.slot || value.clockSlot >= SLOTS
      || value.clockMinute >= MINUTES_PER_DAY || Math.floor(value.clockMinute / MINUTES_PER_SLOT) !== value.clockSlot
      || value.energy > 100 || value.morale > 100 || value.skill > 20 || value.reputation > 20
      || value.workLevel > 3 || value.businessLevel > 3 || value.businessOrders > value.orders
      || (value.workLevel ? !jobs.some(job => job.id === value.jobId) : value.jobId !== '')
      || (value.businessLevel ? !businesses.some(business => business.id === value.businessId) : value.businessId !== '')
      || !['home', 'room', 'job', 'business', 'hospital'].includes(value.location)
      || typeof value.endingId !== 'string' || (value.endingId && !Object.hasOwn(endings, value.endingId))
      || (value.finished && (!value.endingId || value.activity !== null || earlierSave && value.day <= LAST_DAY))
      || !(value.activity === null || (
        typeof value.activity?.id === 'string' && /^[a-z0-9-]{1,50}$/.test(value.activity.id)
        && Number.isInteger(value.activity.until) && value.activity.until >= 1 && value.activity.until <= MINUTES_PER_DAY
      ))
      || !Array.isArray(value.resolvedEvents) || value.resolvedEvents.length > narrativeEvents.length
      || !value.resolvedEvents.every(id => narrativeEvents.some(event => event.id === id && event.day <= value.day))
      || !Array.isArray(value.gear) || value.gear.length > PERMANENT_GEAR_LIMIT
      || !value.gear.every(id => Object.hasOwn(HOUSEHOLD_GOODS, id) && id !== 'comfort')
      || new Set(value.gear).size !== value.gear.length
      || !Array.isArray(value.journal) || value.journal.length > MAX_JOURNAL
      || !value.journal.every(row => row && Number.isInteger(row.day) && row.day >= 1 && row.day <= value.day
        && localizedTexts(row.titles) && localizedTexts(row.bodies)
        && row.titles.includes(row.title) && row.bodies.includes(row.body))) return null;
    value.name = safeName(value.name);
    value.avatarId = safeAvatar(value.avatarId);
    value.gender = safeGender(value.gender);
    value.background = restoreBackground(value.background);
    value.education = restoreEducation(value.education,value.background?.familyId);
    const modelYear=calendarFor(value.day).year;
    value.phoneModel=Number.isInteger(value.phoneModel)?Math.max(0,Math.min(modelYear,value.phoneModel)):0;
    value.equipmentDates=Object.fromEntries([...Object.keys(HOUSEHOLD_GOODS),'phone'].flatMap(id=>{
      const day=value.equipmentDates?.[id];
      return Number.isInteger(day)&&day>=1&&day<=value.day?[[id,day]]:[];
    }));
    if (value.activity) {
      const { id, until, started, conditions, terms } = value.activity;
      value.activity = { id, until };
      if (value.version === SAVE_VERSION && value.finance && terms === 2) value.activity.terms = 2;
      if (Number.isInteger(started) && started >= 0 && started < until && started <= value.clockMinute) {
        value.activity.started = started;
      }
      if (['clear', 'cloudy', 'rain', 'storm'].includes(conditions?.weather) && typeof conditions.blackout === 'boolean') {
        value.activity.conditions = { weather: conditions.weather, blackout: conditions.blackout };
      }
    }
    value.prologueSeen = value.prologueSeen !== false;
    value.tutorialSeen = value.tutorialSeen !== false;
    value.lastStoryDay = Number.isInteger(value.lastStoryDay) && value.lastStoryDay >= 0 && value.lastStoryDay <= value.day
      ? value.lastStoryDay : 0;
    value.tutorialStep = Number.isInteger(value.tutorialStep) && value.tutorialStep >= 0 ? Math.min(value.tutorialStep, TUTORIAL.length - 1) : 0;
    const perk = legacyPerk(value.legacy?.endingId);
    value.legacy = perk && perk.id === value.legacy.perkId && typeof value.legacy.sourceName === 'string'
      ? { sourceName: safeName(value.legacy.sourceName), endingId: value.legacy.endingId, perkId: perk.id }
      : null;
    value.interviews = restoreInterviewRecords(value.interviews, value);
    value.jobKpi = restoreCareerKpi(value.jobKpi, kpiPeriod(value.day));
    value.careerLedger = restoreCareerLedger(value);
    value.health = restoreLifeHealth(value.health, value);
    value.cardPlan = ['none','starter','standard'].includes(value.cardPlan) ? value.cardPlan : undefined;
    value.finance = restoreLifeFinance(value.finance, value.day, { rate: difficultyFor(value.difficultyId).bills });
    value.homeLife = restoreHomeLife(value.homeLife, value.day, value.finance.lastSettledDay,value.background);
    value.routines = restoreDailyActivities(value.routines, value.day);
    value.arcade = restoreArcade(value.arcade, value.day);
    if (value.slot > activitySlotProgress(value).limit) return null;
    value.ethics = restoreWorkEthics(value.ethics, value.day);
    const totalDebt = financeSummary(value).totalDebt;
    const netWorth = value.cash + savingsPayout(value.savings, value.savingsDay, value.day) + value.fundValue + homeAssetValue(value) - totalDebt;
    value.life = restoreLife(value.life, value.day, netWorth, value.education?.startAge);
    value.lineage = restoreLineage(value.lineage, safeName);
    value.retirement = restoreRetirement(value.retirement, value, netWorth, totalDebt, earlierSave && value.finished);
    value.motherLetter = restoreMotherLetter(value.motherLetter, value);
    if (value.finished && !value.retirement) return null;
    value.endingId = value.retirement?.endingId ?? '';
    value.staffing = restoreStaff(value.staffing, value);
    value.growth = restoreGrowth(value.growth, value, lifeStageFor(value) === 'adult');
    value.rivals = restoreRivals(value.rivals, value);
    value.achievements = restoreAchievementBook(value.achievements, value);
    return value;
  } catch {
    return null;
  }
}

function storedSave(id) {
  if (memoryOnly.has(id)) return memorySaves.get(id) ?? null;
  try {
    const storage = globalThis.localStorage;
    if (storage) return storage.getItem(CURRENT_SAVE_KEY + ':' + id)
      ?? storage.getItem(PREVIOUS_SAVE_KEY + ':' + id)
      ?? storage.getItem(LEGACY_SLOTS_KEY + ':' + id)
      ?? storage.getItem(SAVE_KEY + ':' + id)
      ?? (id === 1 ? storage.getItem(SAVE_KEY) : null);
  } catch { /* Keep the last session snapshot readable if storage becomes unavailable. */ }
  return memorySaves.get(id) ?? null;
}

function persist(run, id, temporary = false) {
  const raw = JSON.stringify(run);
  memorySaves.set(id, raw);
  if (!temporary) {
    try {
      const storage = globalThis.localStorage;
      if (storage) {
        storage.setItem(CURRENT_SAVE_KEY + ':' + id, raw);
        memoryOnly.delete(id);
        return { raw, state: 'saved' };
      }
    } catch { /* Fall back to an in-memory session. */ }
  }
  memoryOnly.add(id);
  return { raw, state: 'temporary' };
}

export function listSlots() {
  return Array.from({ length: SAVE_SLOTS }, (_, index) => {
    const id = index + 1;
    const raw = storedSave(id);
    const run = readSave(raw);
    return { id, run, occupied: raw !== null, archived: Boolean(run?.finished) };
  });
}

export function hasSave(id = getActiveSlot()) {
  return Boolean(readSave(storedSave(cleanSlot(id))));
}

export function hasOccupiedSlot(id = getActiveSlot()) {
  return storedSave(cleanSlot(id)) !== null;
}

export function legacyOptions() {
  return listSlots().filter(({ run, archived }) => archived && !['bankruptcy','fraud'].includes(run.retirement?.reason)).map(({ id, run }) => ({
    slotId: id, name: run.name, age: run.retirement?.age ?? calendarFor(run.day, run.education?.startAge).age,
    endingId: run.endingId, perk: legacyPerk(run.endingId),
  }));
}

export function load(id = getActiveSlot()) {
  id = cleanSlot(id);
  const raw = storedSave(id);
  const savedRun = readSave(raw);
  if (!savedRun) return null;
  setActiveSlot(id);
  return new Simulation(savedRun, id, raw);
}

export function exportSave(id = getActiveSlot()) {
  const savedRun = readSave(storedSave(cleanSlot(id)));
  return savedRun ? JSON.stringify(savedRun, null, 2) : null;
}

export function importSave(raw, id = getActiveSlot()) {
  id = cleanSlot(id);
  const savedRun = readSave(raw);
  if (!savedRun) return null;
  setActiveSlot(id);
  const result = persist(savedRun, id);
  return new Simulation(savedRun, id, result.raw);
}

function difficultyFor(id) {
  return difficulties.find(candidate => candidate.id === id) ?? difficulties[1];
}

export function previewOrigin(originId, background = null) {
  const origin = origins.find(candidate => candidate.id === originId) ?? origins[0];
  const family = FAMILY_ODDS.find(entry => entry.id === background?.familyId);
  return { ...origin, cash: family?.cash ?? STARTING_SUPPORT };
}

export function startNew(name, originId, avatarId = '', difficultyId = 'standard', id = getActiveSlot(), options = {}) {
  const legacySlot = Number(options?.legacySlot);
  const source = Number.isInteger(legacySlot) && legacySlot !== cleanSlot(id)
    && legacySlot >= 1 && legacySlot <= SAVE_SLOTS
    ? readSave(storedSave(legacySlot))
    : null;
  const perk = source?.finished && !['bankruptcy','fraud'].includes(source.retirement?.reason) ? legacyPerk(source.endingId) : null;
  const run = makeRun(name, originId, avatarId, difficultyId, options, source, perk);
  const sim = new Simulation(run, setActiveSlot(id));
  sim.record(lifeStory.started, LANGUAGES.map(lang => words(lang, lifeStory.startedBody, {
    funds: amount(lang, run.cash), age: sim.age,
  })));
  sim.checkpoint({ replace: true });
  return sim;
}

function makeRun(name, originId, avatarId, difficultyId, options, source, perk) {
  const difficulty = difficultyFor(difficultyId);
  const background = restoreBackground(options.background);
  const education = restoreEducation(options.education, background?.familyId);
  const origin = previewOrigin(originId, background);
  const finance = options.finance ?? options;
  const run = {
    version: SAVE_VERSION, day: 1, slot: 0, clockSlot: 0, clockMinute: 0, activity: null,
    name: safeName(name), originId: origin.id, difficultyId: difficulty.id, location: 'home', endingId: '',
    avatarId: safeAvatar(avatarId), gender: safeGender(options.gender), background, education,
    cash: origin.cash, energy: origin.energy, morale: origin.morale, skill: origin.skill + (education?.skillBonus ?? 0),
    reputation: origin.reputation + (education?.portfolioBonus ?? 0), debt: origin.debt, jobId: '', businessId: '', businessLevel: 0,
    orders: 0, businessOrders: 0, ordersToday: 0, gigs: 0, shifts: 0, jobShifts: 0, workLevel: 0, savings: 0,
    savingsDay: 0, fundValue: 0, fundBoughtDay: 0, customers: 0, gear: [],
    marketSeed: Math.floor(Math.random() * 1_000_000_000),
    shiftToday: false, gigToday: false, communityToday: false, bankToday: false, paidToday: 0,
    finished: false, resolvedEvents: [], journal: [], interviews: {}, jobKpi: {},
    prologueSeen: false, tutorialSeen: options?.skipTutorial === true, tutorialStep: 0, lastStoryDay: 0,
    legacy: perk ? { sourceName: source.name, endingId: source.endingId, perkId: perk.id } : null,
    lineage: createLineage(), retirement: null,
    cardPlan: 'none',
    finance: createLifeFinance(education ? { ...finance, studentPrincipal: education.principal, studentYears: education.loanYears } : finance),
    homeLife: restoreHomeLife(null, 1),
  };
  if (perk) run[perk.stat] += perk.amount;
  run.health = createLifeHealth(run);
  run.motherLetter = restoreMotherLetter(null, run);
  run.routines = restoreDailyActivities(null, run.day);
  run.arcade = restoreArcade(null, run.day);
  run.ethics = restoreWorkEthics(null, run.day);
  run.careerLedger = restoreCareerLedger(run);
  run.staffing = restoreStaff(null, run);
  run.growth = restoreGrowth(null, run);
  run.rivals = restoreRivals(null, run);
  run.life = createLife(run.cash - financeSummary(run).totalDebt);
  return run;
}

function conditionsAt(day, period) {
  if (day === 5) return { weather: period ? 'rain' : 'cloudy', blackout: false };
  if (day === 8 || day === 18 || day > LAST_DAY && day % 23 === 0) {
    return { weather: period ? 'storm' : 'rain', blackout: period === 1 };
  }
  if (day === 12 || day === 21 || day % 11 === 0) {
    return { weather: period === 2 ? 'storm' : 'rain', blackout: false };
  }
  if ((day + period) % 7 === 0) return { weather: 'cloudy', blackout: false };
  if (period > 0 && day % 4 === 0) return { weather: 'rain', blackout: false };
  return { weather: 'clear', blackout: false };
}

const kpiPeriod = totalDay => Math.floor((totalDay - 1) / LAST_DAY);

export class Simulation {
  constructor(run, id = getActiveSlot(), raw) {
    this.run = run;
    this.run.interviews ??= {};
    this.run.paidToday ??= inferPaidToday(run);
    this.run.jobKpi ??= {};
    this.run.finance ??= createLifeFinance({ day: run.day });
    this.run.homeLife ??= restoreHomeLife(null, run.day, this.run.finance.lastSettledDay,run.background);
    this.run.motherLetter ??= restoreMotherLetter(null, run);
    this.run.routines ??= restoreDailyActivities(null, run.day);
    this.run.arcade ??= restoreArcade(null, run.day);
    this.run.ethics ??= restoreWorkEthics(null, run.day);
    this.run.careerLedger ??= restoreCareerLedger(run);
    this.run.health ??= createLifeHealth(run);
    this.run.staffing ??= restoreStaff(null, run);
    this.run.growth ??= restoreGrowth(null, run);
    this.run.rivals ??= restoreRivals(null, run);
    this.run.life ??= createLife(run.cash + run.savings + run.fundValue - financeSummary(run).totalDebt);
    this.run.lineage ??= createLineage();
    refreshPromotion(run, this.careerKpi());
    collectAchievements(this.run);
    this.saveSlot = cleanSlot(id);
    this.saveBaseline = raw ?? storedSave(this.saveSlot);
    if (this.saveBaseline !== null) memorySaves.set(this.saveSlot, this.saveBaseline);
    this.saveState = memoryOnly.has(this.saveSlot) ? 'temporary' : 'saved';
  }

  checkSave() {
    if (this.saveState === 'conflict' || storedSave(this.saveSlot) !== this.saveBaseline) {
      this.saveState = 'conflict';
      return false;
    }
    return true;
  }

  checkpoint({ replace = false } = {}) {
    // At an exact boundary the clock may finish an activity before it commits the period.
    const { clockMinute, clockSlot } = this.run;
    if (Math.floor(clockMinute / MINUTES_PER_SLOT) !== clockSlot || !this.checkSave()) return this.saveState;
    collectAchievements(this.run);
    const { raw, state } = persist(this.run, this.saveSlot, this.saveState === 'temporary' && !replace);
    this.saveBaseline = raw;
    this.saveState = state;
    return state;
  }

  pinAchievement(id) {
    if (!this.checkSave() || !setPinnedAchievement(this.run, id)) return false;
    this.checkpoint();
    return true;
  }

  chooseGender(gender) {
    if (this.run.gender || !CHARACTER_GENDERS.includes(gender) || !this.checkSave()) return false;
    this.run.gender = gender;
    this.checkpoint();
    return true;
  }

  completePrologue() {
    if (this.run.finished || !this.checkSave()) return false;
    this.run.prologueSeen = true;
    this.checkpoint();
    return true;
  }

  completeTutorial() {
    if (this.run.finished || !this.run.prologueSeen || !this.checkSave()) return false;
    this.run.tutorialSeen = true;
    this.checkpoint();
    return true;
  }

  get lifeStage() {
    return lifeStageFor(this.run);
  }

  get activitySlotLimit() {
    return this.activitySlotProgress.limit;
  }

  get activitySlotProgress() {
    return activitySlotProgress(this.run);
  }

  get lifecyclePaused() {
    return this.lifeStage !== 'adult' || this.run.life.monthPending || this.relationshipDue ||
      Boolean(this.pendingMotherLetter || this.pendingPetIllness || this.pendingWorkEthics || this.pendingCourt);
  }

  get pendingWorkEthics() {
    const {clockMinute, clockSlot} = this.run;
    return this.lifeStage === 'adult' && clockMinute < (clockSlot + 1) * MINUTES_PER_SLOT &&
      Boolean(workEthicsOffer(this.run));
  }

  get pendingCourt() {
    const { auditDay } = this.run.ethics;
    return !this.run.finished && !this.run.retirement && auditDay > 0 &&
      (this.run.day >= auditDay || this.lifeStage === 'retirement-ready');
  }

  answerWorkEthics(decision, lang = 'th') {
    if (!this.checkSave() || !this.pendingWorkEthics || this.pendingCourt) return { ok:false };
    const result = acceptWorkEthics(this.run, decision);
    if (!result) return { ok:false };
    trackLifeCash(this.run, result.cash);
    const notes = result.accepted ? ethicsLabels.ethicsTaken : ethicsLabels.ethicsDeclined;
    this.record(ethicsLabels.ethicsOfferTitle, notes, lang);
    this.checkpoint();
    return { ok:true, message:words(lang, notes) };
  }

  closeCourtCase(lang = 'th') {
    if (!this.checkSave() || !this.pendingCourt) return { ok:false };
    this.record(ethicsLabels.ethicsCourt, ethicsLabels.ethicsCourtBody, lang);
    this.run.ethics.auditDay = 0;
    this.finishCareer('fraud', lang);
    this.checkpoint();
    return { ok:true };
  }

  get pendingMotherLetter() {
    return motherOffer(this.run);
  }

  arcadeAction(command, value) {
    if (!this.checkSave() || !this.run.prologueSeen || this.lifecyclePaused ||
      this.currentEvent || this.run.activity || this.healthStatus.symptomsPending) return { ok: false };
    const result = changeArcade(this.run, command, value);
    if (result.ok) this.checkpoint();
    return result;
  }

  receiveMotherLetter(lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    const result = claimMotherAid(this.run);
    if (!result) return { ok: false, message: words(lang, motherText.fallback) };
    const paid = Object.values(result.paid).reduce((sum, amount) => sum + amount, 0);
    trackLifeCash(this.run, result.aid);
    trackLifeCash(this.run, -paid);
    this.run.life.monthProgress.studentPaid += result.paid['education-pay'];
    this.run.life.monthProgress.cardPaid += result.paid['credit-pay-min'];
    const details = LANGUAGES.map(locale => words(locale, motherText.applied, {
      paid: amount(locale, paid), cash: amount(locale, result.pocket),
    }));
    this.record(motherText.title, details, lang);
    this.checkpoint();
    return { ok: true, message: details[localeIndex(lang)] };
  }

  lifecycleMessage(lang = 'th') {
    if (this.run.finished) return words(lang, text.past);
    if (this.lifeStage !== 'adult') return words(lang, lifeStory.retiredLocked);
    if (this.pendingMotherLetter) return words(lang, motherText.locked);
    return words(lang, lifeStory.paused);
  }

  get relationshipDue() {
    return relationshipDueFor(this.run);
  }

  get monthSummary() {
    return this.run.life.monthPending ? this.lastMonthSummary : null;
  }

  get lastMonthSummary() {
    return this.run.life.monthHistory.at(-1) ?? null;
  }

  get monthHistory() {
    return this.run.life.monthHistory;
  }

  get retirementSummary() {
    return this.run.retirement ?? null;
  }

  get successor() {
    return this.lifeStage === 'succession-ready' ? successorLineage(this.run).parent : null;
  }

  acknowledgeMonth() {
    if (!this.run.life.monthPending || !this.checkSave()) return false;
    this.run.life.monthPending = false;
    this.checkpoint();
    return true;
  }

  chooseRelationship(together, lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    if (!this.relationshipDue || this.monthSummary) return { ok: false, message: words(lang, lifeStory.noHouseholdChoice) };
    this.run.lineage.relationship = together ? 'partner' : 'family';
    if (together) this.run.morale += 14;
    else this.run.reputation += 3;
    this.limitStats();
    const body = castLines(this.run.lineage.generation, together ? lifeStory.planTogetherBody : lifeStory.askNeighborsBody);
    this.record(lifeStory.at39, body, lang);
    this.checkpoint();
    return { ok: true, message: words(lang, body) };
  }

  retire(lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    if (this.lifeStage !== 'retirement-ready') return { ok: false, message: words(lang, lifeStory.retireEarly) };
    if (this.monthSummary || this.relationshipDue || this.run.activity || this.pendingMotherLetter || this.pendingPetIllness || this.pendingCourt) {
      return { ok: false, message: words(lang, lifeStory.retirePending) };
    }
    const summary = this.finishCareer('retirement', lang);
    const ending = this.ending;
    this.record(ending.title, ending.body, lang);
    this.checkpoint();
    return { ok: true, summary, message: words(lang, lifeStory.retired) };
  }

  advanceEpilogue(lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    if (this.lifeStage !== 'retired') return { ok: false, message: words(lang, lifeStory.noSuccession) };
    const r = this.run;
    r.day = Math.max(r.day, dayAtAge(SUCCESSION_AGE, r.education?.startAge));
    r.slot = r.clockSlot = r.clockMinute = 0;
    const body = castLines(r.lineage.generation, lifeStory.epilogueBody);
    this.record(lifeStory.epilogue, body, lang);
    this.checkpoint();
    return { ok: true, message: words(lang, body) };
  }

  succeed(name, lang = 'th', gender = this.run.gender) {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    if (this.lifeStage !== 'succession-ready') return { ok: false, message: words(lang, lifeStory.noSuccession) };
    const previous = this.run;
    const lineage = successorLineage(previous);
    const successor = makeRun(name, 'local', previous.avatarId, previous.difficultyId, {
      skipTutorial: true, gender, finance: {
        defaultLimit: previous.finance.defaultLimit, defaultGraceDays: previous.finance.defaultGraceDays,
      },
    });
    successor.lineage = lineage;
    successor.achievements = previous.achievements;
    this.run = successor;
    this.record(lifeStory.successor, LANGUAGES.map(locale => words(locale, lifeStory.successorBody, {
      parent: lineage.parent.name,
    })), lang);
    this.checkpoint();
    return { ok: true, lineage, message: words(lang, lifeStory.successor) };
  }

  finishCareer(reason, lang) {
    const r = this.run;
    const summary = retirementSnapshot(r, this.reserve, this.debt, reason);
    r.retirement = summary;
    r.endingId = summary.endingId;
    r.location = 'home';
    if (r.jobId) {
      const kpi = this.careerKpi();
      leaveCareer(r, kpi.current, kpi.target);
    }
    clearStaff(r);
    r.jobId = r.businessId = '';
    r.workLevel = r.jobShifts = r.businessLevel = r.businessOrders = r.ordersToday = 0;
    clearPromotion(r);
    r.growth.pending = [];
    r.interviews = {};
    if (reason === 'bankruptcy' || reason === 'fraud') {
      r.finished = true;
      r.activity = null;
      if (reason === 'fraud') this.record(ethicsLabels.ethicsOver, ethicsLabels.ethicsJail, lang);
      else this.record(lifeStory.bankruptcy, LANGUAGES.map(locale => words(locale, lifeStory.bankruptcyBody, summary)), lang);
    } else {
      this.record(lifeStory.retired, LANGUAGES.map(locale => words(locale, lifeStory.retiredBody, {
        ...summary, netWorth: amount(locale, summary.netWorth),
      })), lang);
    }
    return summary;
  }

  archiveLife(lang = 'th') {
    if (this.run.finished) return { ok: false, message: words(lang, text.past) };
    if (this.run.retirement?.reason !== 'retirement') return { ok: false, message: words(lang, text.archiveEarly) };
    if (this.run.activity) return { ok: false, message: words(lang, text.archiveBusy) };
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    this.run.finished = true;
    this.record(text.archived, LANGUAGES.map(locale => words(locale, text.archivedBody, {
      age: this.age, reserve: amount(locale, this.reserve),
    })), lang);
    this.checkpoint();
    return { ok: true, message: words(lang, text.archived) };
  }

  get calendar() {
    return calendarFor(this.run.day, this.run.education?.startAge);
  }

  get age() {
    return this.run.retirement?.reason === 'legacy-archive' ? this.run.retirement.age : this.calendar.age;
  }

  get debt() {
    return this.finances.totalDebt;
  }

  get finances() {
    return financeSummary(this.run);
  }

  get conditions() {
    return conditionsAt(this.run.day, this.run.clockSlot);
  }

  get difficulty() {
    return difficultyFor(this.run.difficultyId);
  }

  get scene() {
    if (this.run.location === 'job' && this.job) return { id: this.job.id, level: this.run.workLevel, kind: 'job' };
    if (this.run.location === 'business' && this.business) {
      return { id: this.business.id, level: this.run.businessLevel, kind: 'business' };
    }
    return { id: 'home', level: 1, kind: 'home' };
  }

  get currentEvent() {
    if (this.lifecyclePaused) return null;
    const { run } = this;
    const scripted = events.find(event => event.day <= run.day && !run.resolvedEvents.includes(event.id));
    if (scripted) return scripted;
    if (!run.activity && run.clockMinute < (run.clockSlot + 1) * MINUTES_PER_SLOT) {
      const growth = nextGrowthStory(run);
      if (growth) return growth;
    }
    if (run.activity || run.clockMinute !== 0 || run.lastStoryDay === run.day) return null;
    return MILESTONES.find(event => event.day <= run.day && !run.resolvedEvents.includes(event.id) && event.when(run)) ?? null;
  }

  get ending() {
    const id = this.run.endingId;
    if (!id) return null;
    const reason = this.run.retirement?.reason;
    const story = reason === 'retirement' ? retirementEndings[id]
      : reason === 'fraud' ? {title:ethicsLabels.ethicsOver,body:ethicsLabels.ethicsJail}
      : reason === 'bankruptcy' ? {
        title: lifeStory.bankruptcy,
        body: LANGUAGES.map(locale => words(locale, lifeStory.bankruptcyBody, this.run.retirement)),
      } : endings[id];
    return { id, title: castLines(this.run.lineage.generation, story.title), body: castLines(this.run.lineage.generation, story.body) };
  }

  get reserve() {
    const { cash, fundValue } = this.run;
    return cash + this.savingsPayout + fundValue + homeAssetValue(this.run) - this.debt;
  }

  get business() {
    return businesses.find(business => business.id === this.run.businessId);
  }

  get job() {
    return jobs.find(job => job.id === this.run.jobId);
  }

  careerKpi(id = this.run.jobId, lang = 'th', entry = false, entryRank = this.run.interviews[id]?.rank ?? 1) {
    const profile = careerMetric(id);
    if (!profile) return null;
    const { run } = this;
    const row = run.jobKpi[id];
    const present = !entry && row?.period === kpiPeriod(run.day);
    const rank = entry ? entryRank : id === run.jobId ? run.workLevel : present ? row.rank : 1;
    const reviewRank = present ? row.reviewRank : rank;
    return {
      id, rank, reviewRank, period: kpiPeriod(run.day), label: words(lang, profile.label),
      current: present ? row.current : 0,
      target: profile.targets[reviewRank - 1],
      promotionTarget: profile.targets[rank - 1],
      lastGain: present ? row.lastGain : 0,
    };
  }

  rivalView(kind) {
    const r = this.run;
    const busy = !r.prologueSeen || r.activity || this.currentEvent || this.lifecyclePaused ||
      this.saveState === 'conflict' || this.healthStatus.symptomsPending || this.finances.warningDay;
    return rivalView(r, kind, Boolean(busy));
  }

  respondToRival(kind, strategy, lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    const result = resolveRival(this.run, kind, strategy, this.rivalView(kind));
    if (!result) return { ok: false, message: words(lang, rivalText.busy) };
    trackLifeCash(this.run, -result.cost);
    const details = LANGUAGES.map(locale => words(locale, result.result, { fine: amount(locale, result.fine) }));
    this.record(kind === 'job' ? rivalText.employer : rivalText.venture, details, lang);
    this.checkpoint();
    return { ok: true, outcome: result.outcome, message: details[localeIndex(lang)] };
  }

  promotionView(lang = 'th') {
    const r = this.run;
    if (!this.job || r.workLevel >= 3) return null;
    const blocked = r.activity || this.currentEvent || this.lifecyclePaused || !r.prologueSeen || this.saveState === 'conflict'
      ? words(lang, promotionText.busy) : this.healthStatus.sickDays ? words(lang, promotionText.sick) : '';
    return promotionInterview(r, this.job, this.careerKpi(), blocked);
  }

  get promotionReady() {
    return Boolean(this.promotionView()?.available);
  }

  answerPromotion(answer, lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    const kpi = this.careerKpi();
    refreshPromotion(this.run, kpi);
    const view = this.promotionView(lang);
    const result = gradePromotion(this.run, view, answer, kpi);
    if (!result) return { ok: false, message: view?.blocked || words(lang, promotionText.waiting) };
    if (result.passed) this.run.location = 'job';
    const details = !result.pending ? LANGUAGES.map(locale => words(locale,
      result.passed ? promotionText.passed : promotionText.failed,
      { score: result.score, role: words(locale, view.role) })) : null;
    if (details) this.record(promotionText.title, details, lang);
    this.checkpoint();
    return { ok: true, ...result, message: details?.[localeIndex(lang)] ?? '' };
  }

  businessInvestment(lang = 'th') {
    const business = this.business;
    if (!business) return null;
    const level = this.run.businessLevel;
    const quote = businessUpgradeTerms(business, level);
    if (!quote) return null;
    const rate = this.businessCostRate;
    return {
      ...quote, title: words(lang, business.titles[quote.next - 1]),
      workingReserve: businessCapitalTarget(quote.cost, business, quote.next, rate),
      beforeOverhead: businessWeeklyOverhead(business, level, rate),
      afterOverhead: businessWeeklyOverhead(business, quote.next, rate),
      beforeCapacity: level, afterCapacity: quote.next, revenueBonus: Math.round(BUSINESS_LEVEL_BONUS * this.market.businessRate),
    };
  }

  get businessWeeklyCosts() {
    return this.business ? businessWeeklyOverhead(this.business, this.run.businessLevel, this.businessCostRate) : 0;
  }

  get market() { return economyFor(this.run.background); }

  get businessCostRate() { return this.difficulty.bills * this.market.businessRate; }

  shiftWage(job, level = 1) {
    const { percent } = careerTerms(this.run, job);
    return Math.round(job.wages[level - 1] * this.market.wageRate * (100 + percent) / 100);
  }

  payQuote(job, rank) {
    const terms = careerTerms(this.run, job);
    const gross = this.shiftWage(job, rank);
    const commute = this.shiftCommute;
    return { ...terms, rank, gross, commute, net: gross - commute, monthlyGross: gross * 22 };
  }

  get shiftCommute() { return homeCommuteCost(this.run, SHIFT_COMMUTE); }

  staffReserve(settledToday = false) {
    const day = this.run.day + Number(settledToday);
    const finance = this.finances;
    const monthlyBills = finance.nextMonthlyBillDay >= day && finance.nextMonthlyBillDay < day + 7
      ? finance.nextRent + finance.monthlyElectricity + finance.studentNextPayment
        + finance.nextHomeCosts.housing + finance.nextHomeCosts.car + finance.nextHomeCosts.petFood : 0;
    const cardPayment = finance.creditDueDay >= day && finance.creditDueDay < day + 7 ? finance.creditMinimum : finance.creditPastDue;
    const bills = staffOperatingReserve(this.business, this.businessWeeklyCosts, this.billBreakdown.meal) + monthlyBills + cardPayment;
    return bills;
  }

  staffView(candidateId = '') {
    const busy = this.run.finished || Boolean(this.run.activity || this.currentEvent || this.lifecyclePaused ||
      this.healthStatus.symptomsPending || this.finances.warningDay || this.saveState === 'conflict');
    return staffView(this.run, this.staffReserve(), candidateId, busy);
  }

  staffAction(command, candidateId, answer, lang = 'th') {
    if (!this.checkSave()) return {ok:false,message:words(lang,text.saveConflict)};
    const view = this.staffView(candidateId);
    const result = changeStaff(this.run, view, command, answer);
    if (result.paid) {
      trackLifeCash(this.run, -result.paid);
      this.record(staffText.payroll, LANGUAGES.map(locale => words(locale, staffText.hired, {
        name:words(locale,result.profile.name),
      }) + ' · ' + words(locale,staffText.paid,{cash:amount(locale,result.paid)})), lang);
    }
    if (result.changed) this.checkpoint();
    return {ok:result.ok,passed:result.passed,message:words(lang,result.message ?? ['', '', ''], {
      name:result.profile ? words(lang,result.profile.name) : '',
    })};
  }

  get pendingPetIllness() {
    return Boolean(this.run.homeLife?.pet?.sickSince && this.lifeStage === 'adult');
  }

  housingOffer(command) {
    const run = this.run;
    const petCare = command === 'treat' || command === 'monitor';
    const blocked = !run.prologueSeen || this.lifeStage !== 'adult' || Boolean(run.activity || this.saveState === 'conflict'
      || (!petCare && (this.lifecyclePaused || this.currentEvent || this.healthStatus.symptomsPending)));
    const costs = currentHomeCosts(run.homeLife, run.background);
    const householdReserve = startingLivingCosts(this.difficulty.bills,run.background) + costs.rent
      - Math.round(HOMES.room.rent * this.market.livingRate) + costs.housing
      + costs.petFood + costs.car + this.finances.monthlyElectricity - HOMES.room.power;
    return { blocked, reserve: Math.max(this.monthlyForecast.total, householdReserve) };
  }

  homeView() {
    const run = this.run;
    const household = this.housingOffer('move');
    const petCare = this.housingOffer('treat');
    const offer = (command, id) => homeLifeOffer(run, command, id, ['treat','monitor'].includes(command) ? petCare : household);
    return {
      state: run.homeLife,
      assets: homeAssetValue(run),
      homes: Object.entries(HOMES).map(([id, profile]) => ({
        id, profile: { ...profile, rent: Math.round(profile.rent * this.market.livingRate) }, offer: offer('move', id),
      })),
      pets: Object.entries(PETS).map(([id, profile]) => ({ id, profile, offer: offer('adopt', id) })),
      car: offer('car'),
      vet: offer('treat'),
      monitoring: offer('monitor'),
      costs: currentHomeCosts(run.homeLife,run.background),
      careDays: Math.max(0, (run.homeLife.pet?.careUntil || run.day - 1) - run.day + 1),
      canRename: offer('rename').available,
    };
  }

  homeAction(command, id, name, lang = 'th') {
    if (!this.checkSave()) return {ok:false,message:words(lang,text.saveConflict)};
    const result = changeHomeLife(this.run, command, id, name, this.housingOffer(command));
    const message = (locale, label) => {
      const fields = Object.fromEntries(Object.entries(result.fields || {}).map(([key, value]) =>
        [key, Array.isArray(value) ? words(locale,value) : value]));
      return words(locale,homeLifeText[label], {...fields, amount:amount(locale,result.cashNeeded),
        date:words(locale,homeLifeText.date,calendarFor(result.unlock))});
    };
    if (!result.available) return {ok:false,message:message(lang,result.reason)};
    if (result.price) trackLifeCash(this.run,-result.price);
    this.limitStats();
    this.record(homeLifeText.changeRecorded,LANGUAGES.map(locale => message(locale,result.label)),lang);
    this.checkpoint();
    return {ok:true,message:message(lang,result.label)};
  }

  careerHistory() {
    return this.run.careerLedger.history;
  }

  get billBreakdown() {
    const overhead = this.run.day % 7 === 0 ? this.businessWeeklyCosts : 0;
    return financeBill(this.run, this.difficulty.bills, overhead);
  }

  get nextBill() {
    return this.billBreakdown.total + (this.calendar.day === LAST_DAY ? this.finances.studentNextPayment : 0);
  }

  get monthlyForecast() {
    const forecast = financeMonthlyForecast(this.run, this.difficulty.bills, this.businessWeeklyCosts);
    const payroll = staffWageForecast(this.run,this.finances.nextMonthlyBillDay);
    return {...forecast,payroll,total:forecast.total + payroll,afterBills:forecast.afterBills - payroll};
  }

  get healthStatus() {
    return healthSummary(this.run);
  }

  get attendanceStatus() {
    if (!this.job) return null;
    const health = this.healthStatus;
    return { required: health.onDutyToday, misses: health.strikes, leaveRemaining: health.leaveRemaining };
  }

  acknowledgeSymptoms() {
    if (!this.checkSave()) return false;
    acknowledgeSymptoms(this.run);
    this.checkpoint();
    return true;
  }

  get savingsPayout() {
    const { savings, savingsDay, day } = this.run;
    return savingsPayout(savings, savingsDay, day);
  }

  jobName(lang = 'th') {
    return words(lang, this.job?.titles[this.run.workLevel - 1] ?? text.noJob);
  }

  businessName(lang = 'th') {
    return words(lang, this.business?.titles[this.run.businessLevel - 1] ?? text.noBusiness);
  }

  period(lang = 'th') {
    return words(lang, text.periods[this.run.clockSlot]);
  }

  journal(lang = 'th') {
    return this.run.journal.map(row => ({
      day: row.day, title: words(lang, row.titles), body: words(lang, row.bodies),
    }));
  }

  record(titles, bodies, lang = 'th') {
    this.run.journal.push({ day: this.run.day, titles, bodies, title: words(lang, titles), body: words(lang, bodies) });
    if (this.run.journal.length > MAX_JOURNAL) this.run.journal.shift();
  }

  actions(lang = 'th') {
    return this.actionRows(lang).map(({ apply, ...row }) => row);
  }

  actionRows(lang, conditions = this.conditions, { legacy = false, previousTerms = false } = {}) {
    const r = this.run;
    const rows = [];
    const t = (key, variables) => words(lang, text[key], variables);
    const bill = value => amount(lang, value);
    const hasEvent = Boolean(this.currentEvent);
    const health = this.healthStatus;
    const paused = this.lifecyclePaused;
    const pausedMessage = this.lifecycleMessage(lang);
    const household = householdEffects(r);
    const { weather, blackout } = conditions;
    const slotLimit = this.activitySlotLimit;
    const workloadEnergy = legacy ? 0 : r.paidToday * WORKLOAD_ENERGY;
    const workloadNote = description => workloadEnergy > 0
      ? description + ' · ' + t('workloadCost', { energy: workloadEnergy }) : description;
    const weatherEnergy = weather === 'storm' ? 8 : weather === 'rain' ? 4 : 0;
    const exposedCost = exposed => exposed ? weatherEnergy : 0;
    const weatherNote = (description, energy) => energy > 0
      ? description + ' · ' + t('weatherCost', { energy }) : description;

    function add(id, title, description, category, slotCost, energyDelta, cashDelta, requirements, apply, locked = false) {
      if (r.finished) requirements = t('past');
      else if (paused) requirements = pausedMessage;
      else if (hasEvent) requirements = t('currentEvent');
      else if (health.sickDays && !previousTerms && (id === 'work-shift' || id === 'business-order' || id === 'business-delegate' || id.startsWith('gig-'))) requirements = t('illness');
      else if (!requirements) {
        if (r.slot + slotCost > slotLimit) requirements = t('time');
        else if (r.energy + energyDelta < 0) requirements = t('energy', { energy: -energyDelta });
        else if (r.cash + cashDelta < 0) requirements = t('cash', { cash: bill(-cashDelta) });
        else if (interviewProfile(id) && !hasInterviewApproval(r, id)) requirements = words(lang, interviewText.required);
      }
      rows.push({ id, title, description, category, slotCost, energyDelta, cashDelta,
        requirements, available: !requirements, locked: Boolean(requirements && locked), apply });
    }

    const heldJob = this.job;
    if (heldJob) {
      const place = words(lang, heldJob.place);
      const progression = r.workLevel >= 3 ? t('shiftTop') : t('shiftGrowth', {
        done: r.jobShifts, target: previousTerms ? (r.workLevel === 1 ? 7 : 15) : PROMOTION_SHIFTS[r.workLevel - 1], skill: r.workLevel === 1 ? 4 : 8,
      });
      const extraEnergy = exposedCost(heldJob.exposed);
      const kpi = this.careerKpi(heldJob.id, lang);
      const gain = Math.max(1, careerShiftOutput(heldJob.id, r.workLevel, r, conditions) +
        (previousTerms ? 0 : rivalImpact(r, 'job')));
      const commute = previousTerms ? 0 : this.shiftCommute;
      const driveEnergy = !previousTerms && r.homeLife.hasCar ? VEHICLE.energy : 0;
      const wage = this.shiftWage(heldJob,r.workLevel);
      const payNote = commute ? ' · ' + t('commute', { pay: bill(wage), cost: bill(commute) }) : '';
      const description = workloadNote(weatherNote(progression + ' · ' + t('kpiShift', { gain, label: kpi.label }), extraEnergy)) + payNote;
      add('work-shift', t('shift', { place }), description, 'Work', 1,
        -heldJob.cost - 2 * (r.workLevel - 1) - extraEnergy - workloadEnergy + household.energyDiscount + driveEnergy,
        wage - commute,
        r.shiftToday ? t('shiftLock') : '', () => {
          r.shiftToday = true;
          r.shifts += 1;
          r.jobShifts += 1;
          r.morale -= 1;
          const current = kpi.current + gain;
          if (previousTerms && current >= kpi.promotionTarget) {
            const oldRank = r.workLevel;
            if (oldRank === 2 && r.jobShifts >= 15 && r.skill >= 8) r.workLevel = 3;
            else if (oldRank === 1 && r.jobShifts >= 7 && r.skill >= 4) r.workLevel = 2;
            if (r.workLevel > oldRank) {
              clearPromotion(r);
              addGrowthStory(r, r.jobId, r.workLevel);
            }
          }
          r.jobKpi[heldJob.id] = {
            period: kpiPeriod(r.day), rank: r.workLevel, reviewRank: kpi.reviewRank, current, lastGain: gain,
          };
        });
      add('job-resign', t('jobResign'), t('jobResignDetail'), 'Work', 0, 0, 0, '', () => {
        clearPromotion(r);
        leaveCareer(r, kpi.current, kpi.target);
        r.jobId = '';
        r.jobShifts = 0;
        r.workLevel = 0;
        r.location = 'home';
      });
    }

    for (const job of jobs) {
      if (job.id === r.jobId) continue;
      const name = t('join', { place: words(lang, job.place) });
      const rank = r.interviews[job.id]?.rank === 2 ? 2 : 1;
      const detail = t('jobOffer', { title: words(lang, job.titles[rank - 1]), pay: bill(this.shiftWage(job, rank)) });
      const retryDay = canReapply(r, job.id);
      const need = r.jobId ? t('jobSwitchLock') : retryDay && retryDay > r.day ? t('reapply', { day: retryDay })
        : rank === 2 && !careerTerms(r, job).seniorEligible ? words(lang, interviewText.rankLocked)
        : r.skill < job.skill ? t('skillLock', { skill: job.skill }) : '';
      add(job.id, name, detail, 'Work', 1, -5, 0, need, () => {
        r.jobId = job.id;
        r.jobShifts = 0;
        r.workLevel = rank;
        delete r.jobKpi[job.id];
        clearPromotion(r);
        beginCareer(r, job.id);
        beginAttendance(r, job.id);
        addGrowthStory(r, job.id, rank);
      });
    }

    for (const gig of gigs) {
      let need = '';
      if (r.day < gig.day) need = t('dayLock', { day: gig.day });
      else if (r.skill < gig.skill) need = t('skillLock', { skill: gig.skill });
      else if (r.gigToday) need = t('gigLock');
      else if (!legacy) {
        const next = nextGigOffer(gig, r.day);
        if (next !== r.day) need = t('gigNext', calendarFor(next));
      }
      const kitBonus = previousTerms && r.gear.includes('kit') ? 65 : blackout && !household.backupPower ? 0 : household.gigBonus;
      const pay = (legacy ? gig.legacyPay : gig.offerDays && !previousTerms ? Math.round(gig.pay * .9) : gig.pay) + kitBonus;
      const extraEnergy = exposedCost(gig.exposed);
      const description = workloadNote(weatherNote(words(lang, gig.detail), extraEnergy));
      add(gig.id, words(lang, gig.title), description, 'Work', 1,
        -gig.energy - extraEnergy - workloadEnergy + household.energyDiscount, pay, need, () => {
        r.gigToday = true;
        r.gigs += 1;
        r.reputation += 1;
      }, r.day < gig.day || r.skill < gig.skill);
    }

    const ownedBusiness = this.business;
    if (!ownedBusiness) {
      for (const business of businesses) {
        const float = businessCapitalTarget(business.cost, business, 1, this.businessCostRate, { legacy: previousTerms });
        const need = r.day < 3 ? t('dayLock', { day: 3 })
          : r.skill < 2 || r.reputation < 2 ? t('startupLock')
          : !legacy && r.cash < float
            ? t('businessFloat', { cash: bill(float) }) : '';
        const name = t('startup', { business: words(lang, business.title) });
        add(business.id, name, words(lang, business.detail), 'Business', 1, -14, -business.cost, need, () => {
          r.businessId = business.id;
          r.businessLevel = 1;
          r.businessOrders = 0;
          r.ordersToday = 0;
          r.reputation += 1;
          addGrowthStory(r, business.id, 1);
        });
      }
    } else {
      const { order, exposed } = ownedBusiness;
      const extraEnergy = exposedCost(exposed);
      const quote = businessOrderQuote(ownedBusiness, {
        level: r.businessLevel, reputation: r.reputation, blackout, weatherEnergy, legacy: previousTerms, marketRate: this.market.businessRate,
      });
      const staff = previousTerms ? {discount:0,revenue:0,energy:0,customers:0} : staffOrderEffects(r,ownedBusiness,quote);
      const supply = quote.supply - staff.discount;
      const net = quote.net + staff.revenue + staff.discount + (previousTerms ? 0 : rivalImpact(r, 'business'));
      const need = r.ordersToday >= r.businessLevel ? t('ordersLock')
        : r.cash < supply ? t('suppliesLock', { cash: bill(supply) }) : '';
      let orderDetail = workloadNote(weatherNote(t('order', { cash: bill(net), cost: bill(supply), capacity: r.businessLevel }), extraEnergy));
      if (quote.outageLoss) orderDetail += ' · ' + t('outageCost', { cash: bill(quote.outageLoss) });
      if (quote.rainLoss) orderDetail += ' · ' + t('weatherRevenue', { cash: bill(quote.rainLoss) });
      if (staff.revenue || staff.discount || staff.energy) {
        orderDetail += ' · ' + words(lang, staffText.assisted, {cash:bill(staff.revenue + staff.discount),energy:staff.energy});
      }
      const fillOrder = delegated => {
        r.orders += 1;
        r.businessOrders += 1;
        r.ordersToday += 1;
        r.customers += r.businessLevel + 1 + staff.customers;
        if (delegated) {
          r.staffing.lastDelegatedDay = r.day;
          r.staffing.delegated = Math.min(1_000_000_000,r.staffing.delegated + 1);
        } else r.reputation += 1;
      };
      add('business-order', words(lang, order), orderDetail, 'Business', 1,
        -19 - extraEnergy - workloadEnergy + household.energyDiscount + staff.energy, net, need, () => fillOrder(false));
      rows[rows.length - 1].directCost = supply;
      if (r.staffing.team.length) {
        const delegatedNet = Math.round((net + supply) * .72) - supply;
        const reason = need || (r.staffing.lastDelegatedDay === r.day ? words(lang,staffText.delegateUsed) : '');
        add('business-delegate', words(lang,staffText.delegate), words(lang,staffText.delegateDetail,{
          cash:bill(delegatedNet),supply:bill(supply),
        }), 'Business', 1, -7 - workloadEnergy, delegatedNet, reason, () => fillOrder(true));
        rows[rows.length - 1].directCost = supply;
      }
      if (r.businessLevel < 3) {
        const { next, orders, skill, cost: upgradeCost } = businessUpgradeTerms(ownedBusiness, r.businessLevel, { legacy: previousTerms });
        const float = businessCapitalTarget(upgradeCost, ownedBusiness, next, this.businessCostRate, { legacy: previousTerms });
        const description = t('upgradeDetail', { next: words(lang, ownedBusiness.titles[next - 1]), capacity: next, bonus: bill(BUSINESS_LEVEL_BONUS) });
        const upgradeLocked = r.businessOrders < orders || r.skill < skill;
        const required = upgradeLocked
          ? t('upgradeLock', { done: r.businessOrders, orders, skill })
          : !legacy && r.cash < float
            ? t('businessFloat', { cash: bill(float) }) : '';
        add('business-upgrade', t('upgrade'), description, 'Business', 1, -16, -upgradeCost, required, () => {
          r.businessLevel = next;
          r.reputation += 1;
          addGrowthStory(r, r.businessId, next);
        }, upgradeLocked);
      }
      add('business-close', t('closeBusiness'), t('closeBusinessDetail'), 'Business', 0, 0, 0, '', () => {
        clearStaff(r);
        r.businessId = '';
        r.businessLevel = 0;
        r.businessOrders = 0;
        r.ordersToday = 0;
      });
    }

    if (r.jobId) {
      add('health-leave', t('leave'), t('leaveDetail'), 'Work', 0, 0, 0,
        health.leaveAvailable ? '' : t('noLeave'), () => requestLeave(r), !health.leaveRemaining);
    }
    if (health.sickDays) {
      add('health-rest', t('sickRest'), t('sickRestDetail'), 'Personal', 1, 22, 0, '', () => { r.morale += 5; });
      add('health-clinic', t('clinic'), t('clinicDetail'), 'Personal', 1, 0, -health.clinicCost,
        health.clinicAvailable ? '' : t('noCare'), () => visitClinic(r, { cashHandled: true, quotedAmount: health.clinicCost }));
    }
    const learningGain = previousTerms ? 2 : r.skill < 8 ? Math.min(2, 8 - r.skill) : 1;
    add('learn', t('learn'), t('learnDetail', { gain: learningGain }), 'Personal', 1, -10, -85,
      r.skill === 20 ? t('learnLock') : '', () => { r.skill += learningGain; }, r.skill === 20);
    const restEnergy = 38 + household.restBonus;
    add('rest', t('rest'), t('restDetail', { energy: restEnergy }), 'Personal', 1, restEnergy, 0,
      r.energy === 100 && r.morale === 100 ? t('restLock') : '', () => { r.morale += 10; });
    add('community', t('community'), t('communityDetail'), 'Personal', 1, -6, 0,
      r.communityToday ? t('communityLock') : '', () => {
        r.communityToday = true;
        r.reputation += 2;
        r.morale += 5;
      });
    for (const [id, activity] of Object.entries(DAILY_ACTIVITIES)) {
      const status = dailyActivityStatus(r, id, conditions, household.backupPower);
      const reasons = {
        day: () => t('dayLock', { day: status.days }),
        gear: () => t('activityGear', { item: t(activity.gear) }),
        skill: () => t('learnLock'),
        cooldown: () => t('storeCooldown', { days: status.days }),
        weekend: () => t('activityWeekend'),
        power: () => t('activityPower'),
        weather: () => t('activityWeather'),
      };
      const requirements = status.reason ? reasons[status.reason]()
        : health.sickDays && activity.location === 'home' ? t('activitySick') : '';
      add(id, words(lang, activity.title), words(lang, activity.detail), 'Leisure', 1,
        status.energy ?? activity.energy, activity.cash ?? 0, requirements,
        () => finishDailyActivity(r, id), status.locked);
    }
    const extra = (th,en,zh) => words(lang,[th,en,zh]);
    const phone = phoneOffer(r);
    const dates = () => (r.equipmentDates ??= {});
    add('shop-phone', 'Bang Rak Mobile ' + phone.year,
      extra('รุ่นใหม่ทุกปี · เทิร์นเครื่อง ', 'New model yearly · Trade-in ', '每年推出新机 · 折抵 ') + bill(phone.tradeIn),
      'Personal',0,0,-phone.price,phone.current===phone.year?t('ownedGood'):'',()=>{
        r.phoneModel=phone.year;dates().phone=r.day;r.morale+=3;
      });
    for (const id of [...new Set(r.gear.filter(key=>Object.hasOwn(HOUSEHOLD_GOODS,key)&&key!=='comfort')), ...(r.phoneModel?['phone']:[])]) {
      const condition=deviceCondition(r,id);
      add('shop-service-'+id,extra('ซ่อม ', 'Service ', '维修 ')+(id==='phone'?'Mobile '+r.phoneModel:t(id)),
        extra('สภาพ ', 'Condition ', '状态 ')+condition+'%', 'Personal',0,0,
        -Math.round((id==='phone'?5200:HOUSEHOLD_GOODS[id].price)*.16),condition>=90?extra('ยังไม่ต้องซ่อม','No service needed yet','暂不需要维修'):'',
        ()=>{dates()[id]=r.day;});
    }
    if (creditPlan(r)==='none') {
      const eligible=(r.shifts+r.gigs+r.orders)>=7 && !r.finance.warningDay && !r.finance.credit.pastDue;
      for(const plan of ['starter','standard']) {
        const standard=plan==='standard';
        const qualifies=eligible&&(!standard||(r.jobId&&r.jobShifts>=7)||(r.businessId&&r.businessOrders>=12));
        add('card-apply-'+plan,standard?extra('สมัครบัตรมาตรฐาน','Apply for Standard card','申请标准卡'):extra('สมัครบัตรเริ่มต้น','Apply for Starter card','申请入门卡'),
          standard?extra('ต้องมีงานหรือธุรกิจที่มีผลงาน','Requires an established job or business','需有稳定的工作或经营记录'):extra('วงเงิน ฿2,500 · ทำงานอย่างน้อย 7 ครั้ง','฿2,500 limit · Complete seven paid activities','额度 ฿2,500 · 完成七次有偿活动'),
          'Finance',0,0,0,qualifies?'':extra('คุณสมบัติยังไม่ครบ','Requirements not met','尚未满足申请条件'),()=>{r.cardPlan=plan;});
      }
    } else {
      add('card-close',extra('ยกเลิกบัตร','Close card','注销信用卡'),extra('สมัครใหม่ได้เมื่อมีคุณสมบัติ','Reapply when eligible','满足条件后可重新申请'),
        'Finance',0,0,0,r.finance.credit.balance||r.finance.credit.pastDue?extra('ชำระยอดค้างก่อน','Pay off outstanding balances first','请先结清欠款'):'',()=>{r.cardPlan='none';});
    }
    for (const id of Object.keys(HOUSEHOLD_GOODS)) {
      if (r.gear.includes(id)) continue;
      for (const credit of [false, true]) {
        const offer = purchaseOffer(r, id, { credit });
        const reasonKey = SHOP_REASONS[offer.reason];
        const unlockDate = calendarFor(offer.minDay);
        const reason = reasonKey ? t(reasonKey, { ...unlockDate, count: offer.minWork, cash: bill(offer.price), days: offer.days }) : '';
        const title = t(credit ? 'buyCredit' : 'buyCash', { item: t(id) });
        const description = t(id + 'Detail') + (credit ? ' · ' + t('cardCharge', { cash: bill(offer.price) }) : '');
        add('shop-' + id + (credit ? '-credit' : ''), title, description, 'Personal', 0, 0,
          credit ? 0 : -offer.price, reason, () => {if(purchaseHousehold(r, id, { credit, cashHandled: true })) dates()[id]=r.day;},
          ['shopDay', 'shopWork', 'cashOnly'].includes(offer.reason));
      }
    }

    const bank = r.bankToday ? t('bankLock') : '';
    if (r.savings === 0) {
      add('save-deposit', t('deposit'), t('depositDetail'), 'Finance', 0, 0, -SAVINGS_PRINCIPAL, bank, () => {
        r.savings = SAVINGS_PRINCIPAL;
        r.savingsDay = r.day;
        r.bankToday = true;
      });
    } else {
      add('save-withdraw', t('withdraw'), t('withdrawDetail'), 'Finance', 0, 0, this.savingsPayout, bank, () => {
        r.savings = 0;
        r.savingsDay = 0;
        r.bankToday = true;
      });
    }
    if (r.fundValue === 0) {
      add('fund-buy', t('buy'), t('buyDetail'), 'Finance', 0, 0, -FUND_COST, bank, () => {
        r.fundValue = FUND_INITIAL_VALUE;
        r.fundBoughtDay = r.day;
        r.bankToday = true;
      });
    } else {
      add('fund-sell', t('sell'), t('sellDetail'), 'Finance', 0, 0, r.fundValue, bank, () => {
        r.fundValue = 0;
        r.fundBoughtDay = 0;
        r.bankToday = true;
      });
    }
    if (r.debt > 0) {
      const payment = Math.min(r.debt, 300);
      add('repay', t('repay'), t('repayDetail', { cash: bill(payment) }), 'Finance', 0, 0, -payment, bank, () => {
        r.debt -= payment;
        r.bankToday = true;
      });
    }
    for (const [id, title] of Object.entries(FINANCE_ACTIONS)) {
      const payment = financePayment(r, id);
      if (!payment || id === 'arrears-pay-full' && payment === financePayment(r, 'arrears-pay')) continue;
      const description = t('repayDetail', { cash: bill(payment) });
      const partialCard = id === 'credit-pay-min' && payment < this.finances.creditMinimum;
      add(id, t(partialCard ? 'creditPart' : title), description, 'Finance', 0, 0, -payment, '', () => {
        const paid = applyFinancePayment(r, id, { cashHandled: true, quotedAmount: payment });
        if (id.startsWith('credit-')) r.life.monthProgress.cardPaid += paid;
        if (id === 'education-pay') r.life.monthProgress.studentPaid += paid;
      });
    }
    return rows;
  }

  takeAction(id, lang = 'th', conditions, options) {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    if (this.run.activity) return { ok: false, message: words(lang, interviewText.busy) };
    const translatedRows = LANGUAGES.map(locale => this.actionRows(locale, conditions, options).find(action => action.id === id));
    const action = translatedRows[localeIndex(lang)];
    if (!action) return { ok: false, message: words(lang, text.missingAction) };
    if (!action.available) return { ok: false, message: action.requirements };

    const r = this.run;
    const before = statKeys.map(key => key === 'debt' ? this.debt : r[key]);
    const level = r.workLevel;
    const businessOrder = id === 'business-order' || id === 'business-delegate';
    const directCost = action.directCost ?? (id === 'work-shift' && !options?.previousTerms ? this.shiftCommute : 0);
    const fundFee = id === 'fund-buy' ? FUND_COST - FUND_INITIAL_VALUE : 0;
    r.cash += action.cashDelta;
    r.energy += action.energyDelta;
    r.slot += action.slotCost;
    action.apply();
    const actionWeather = conditions?.weather ?? this.conditions.weather;
    const exposed = id === 'work-shift' ? this.job?.exposed : id === 'business-order' ? this.business?.exposed : gigs.find(gig => gig.id === id)?.exposed;
    trackHealthAction(r, id === 'health-rest' ? 'rest' : id, { weather: actionWeather, exposed });
    trackLifeCash(r, CASH_TRANSFERS.has(id) ? -fundFee : action.cashDelta + directCost, businessOrder ? 'business-order' : id);
    if (directCost) trackLifeCash(r, -directCost);
    const month = r.life.monthProgress;
    if(id==='work-shift'){month.payroll+=Math.max(0,action.cashDelta+directCost);month.commute+=directCost;}
    if(businesses.some(row=>row.id===id)||id==='business-upgrade')month.businessCosts+=Math.max(0,-action.cashDelta);
    if(businessOrder){month.businessReceipts+=Math.max(0,action.cashDelta+directCost);month.businessCosts+=directCost;}
    if(id.startsWith('gig-')){month.freelanceReceipts+=Math.max(0,action.cashDelta+directCost);month.freelanceCosts+=directCost;}
    if (id === 'work-shift' || businessOrder || id.startsWith('gig-')) {
      if (!options?.previousTerms) r.morale -= r.paidToday * 2;
      r.paidToday += 1;
    }
    if (interviewProfile(id)) delete r.interviews[id];
    if (id === 'work-shift' || this.job?.id === id) r.location = 'job';
    else if (id.startsWith('business-')) r.location = r.businessId ? 'business' : 'home';
    else if (id === 'rest' || id === 'learn' || id === 'health-rest') r.location = 'room';
    else if (id === 'health-clinic') r.location = 'hospital';
    else if (id === 'community') r.location = 'home';
    else if (dailyActivity(id)) r.location = dailyActivity(id).location;
    this.limitStats();
    refreshPromotion(r, this.careerKpi());

    const totalDebt = this.debt;
    const descriptions = LANGUAGES.map((locale, index) => {
      const changes = [];
      statKeys.forEach((key, statIndex) => {
        const delta = (key === 'debt' ? totalDebt : r[key]) - before[statIndex];
        if (delta === 0) return;
        const number = key === 'cash' || key === 'debt' ? amount(locale, Math.abs(delta)) : Math.abs(delta);
        changes.push(`${text.stats[statIndex][index]} ${delta > 0 ? '+' : '−'}${number}`);
      });
      if (this.job?.id === id) changes.push(this.jobName(locale));
      if (id === 'work-shift') {
        const kpi = this.careerKpi(r.jobId, locale);
        changes.push(words(locale, text.kpiGain, { ...kpi, gain: kpi.lastGain }));
        if (r.workLevel > level) changes.push(words(locale, text.promotion, { name: this.jobName(locale) }));
      }
      if (businessOrder) changes.push(words(locale, text.totalOrders, { total: r.orders }));
      return changes.length ? changes.join('  ·  ') : words(locale, text.done);
    });
    this.record(translatedRows.map(row => row.title), descriptions, lang);
    this.checkpoint();
    return { ok: true, message: words(lang, descriptions) };
  }

  interviewView(id, lang = 'th', requestedRank) {
    const profile = interviewProfile(id);
    if (!profile) return null;
    const r = this.run;
    const { kind, content, catalog } = profile;
    const record = r.interviews[id];
    const answers = record?.answers ?? [];
    const total = content.rounds.length;
    const approval = hasInterviewApproval(r, id);
    const retryAt = record?.retryAt ?? 0;
    const closedForDay = retryAt > r.day;
    const pastEmployerRetry = kind === 'career' ? canReapply(r, id) : 0;
    let blocked = null;
    if (r.finished) blocked = text.past;
    else if (this.lifecyclePaused) blocked = [this.lifecycleMessage('th'), this.lifecycleMessage('en'), this.lifecycleMessage('zh')];
    else if (this.currentEvent) blocked = text.currentEvent;
    else if (r.activity) blocked = interviewText.busy;
    else if (kind === 'career' && r.jobId === id) blocked = interviewText.alreadyJob;
    else if (pastEmployerRetry > r.day) blocked = LANGUAGES.map(locale => words(locale, text.reapply, { day: pastEmployerRetry }));
    else if (kind === 'business' && r.businessId) blocked = interviewText.alreadyBusiness;
    else if (closedForDay) blocked = interviewText.cooldown;
    let state = 'ready';
    if (approval) state = 'passed';
    else if (retryAt) state = 'failed';
    else if (blocked) state = 'blocked';
    else if (record) state = 'in-progress';
    const terms = kind === 'career' ? careerTerms(r, catalog) : null;
    const canSelectRank = Boolean(terms && (state === 'ready' || (state === 'failed' && retryAt <= r.day)));
    const rank = canSelectRank ? (terms.seniorEligible && requestedRank !== 1 ? 2 : 1) : record?.rank ?? 1;
    const question = state === 'in-progress' ? content.rounds[answers.length] : null;
    const review = answers.map((answer, index) => {
      const round = content.rounds[index];
      const choice = round.choices[answer];
      return {
        question: words(lang, round.prompt), answer: words(lang, choice.text),
        feedback: words(lang, choice.feedback), points: choice.points,
      };
    });
    return {
      id, kind, state, approval, canStart: !blocked && !approval && (!record || retryAt > 0),
      canAnswer: Boolean(question), blockedReason: blocked ? words(lang, blocked) : '',
      rank, canSelectRank, pay: terms ? this.payQuote(catalog, rank) : null,
      title: words(lang, kind === 'career' ? catalog.titles[rank - 1] : catalog.title),
      interviewer: words(lang, castLines(r.lineage.generation, content.interviewer)),
      brief: words(lang, content.brief),
      hint: words(lang, content.hint),
      round: record ? Math.min(answers.length + 1, total) : 0,
      total, question: question ? words(lang, question.prompt) : '',
      choices: question ? question.choices.map(choice => words(lang, choice.text)) : [],
      requirements: interviewRequirements(profile, r, rank).map(row => ({ ...row, label: words(lang, row.label) })),
      feedback: review.at(-1)?.feedback ?? '',
      review,
      score: interviewScore(profile, record),
      scoreMax: interviewScoreMax(profile),
      educationBonus: record?.educationBonus ?? educationInterviewBonus(r.education,id),
      passScore: record?.passScore ?? interviewPassScore(profile, r, rank),
      nextPassScore: interviewPassScore(profile, r, rank),
      retryAt,
      hiring: interviewHiringView(profile, record, r, lang),
    };
  }

  startInterview(id, lang = 'th', requestedRank) {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    const view = this.interviewView(id, lang, requestedRank);
    if (!view) return { ok: false, message: words(lang, text.missingAction), view };
    if (view.state === 'in-progress') return { ok: true, message: '', view };
    if (!view.canStart) {
      return { ok: false, message: view.blockedReason || words(lang, interviewText.pass), view };
    }
    if (requestedRank != null && view.rank !== requestedRank) {
      return { ok: false, message: words(lang, interviewText.rankLocked), view };
    }
    this.run.interviews[id] = {
      rank: view.rank, answers: [], passScore: view.nextPassScore, retryAt: 0,
      educationBonus: educationInterviewBonus(this.run.education,id),
      ...prepareHiring(this.run, id),
    };
    this.checkpoint();
    return { ok: true, message: '', view: this.interviewView(id, lang) };
  }

  answerInterview(id, index, lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    let view = this.interviewView(id, lang);
    if (!view?.canAnswer) {
      return { ok: false, message: view?.blockedReason || words(lang, interviewText.noSession), view };
    }
    if (!Number.isInteger(index) || index < 0 || index >= view.choices.length) {
      return { ok: false, message: words(lang, text.missingChoice), view };
    }
    const profile = interviewProfile(id);
    const record = this.run.interviews[id];
    record.answers.push(index);
    const finished = record.answers.length === view.total;
    let result = '';
    if (finished) {
      const { score, accepted: passed, qualifies } = evaluateInterview(profile, record);
      if (!passed) record.retryAt = this.run.day + 1;
      const resultText = passed ? interviewText.pass : qualifies ? interviewText.hiringFail : interviewText.fail;
      const title = profile.kind === 'career' ? interviewText.careerResult : interviewText.businessResult;
      const place = profile.catalog.place ?? profile.catalog.title;
      this.record(
        LANGUAGES.map(locale => words(locale, title, { name: words(locale, place) })),
        LANGUAGES.map(locale => words(locale, resultText) + ' · ' + words(locale, interviewText.score, {
          score, max: view.scoreMax, pass: record.passScore,
        })),
        lang,
      );
      result = words(lang, resultText);
    }
    this.checkpoint();
    view = this.interviewView(id, lang);
    return { ok: true, message: result || view.feedback, view };
  }

  choiceRequirement(index, lang = 'th') {
    const choice = this.currentEvent?.choices[index];
    if (!choice) return words(lang, text.missingChoice);
    if (this.run.cash + (choice.cash ?? 0) < 0) return words(lang, text.cash, { cash: amount(lang, -choice.cash) });
    if (this.run.energy + (choice.energy ?? 0) < 0) return words(lang, text.energy, { energy: -choice.energy });
    return '';
  }

  chooseStory(index, lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    const requirement = this.choiceRequirement(index, lang);
    if (requirement) return { ok: false, message: requirement };
    const event = this.currentEvent;
    const choice = event.choices[index];
    const r = this.run;
    for (const key of ['cash', 'energy', 'morale', 'skill', 'reputation']) r[key] += choice[key] ?? 0;
    trackLifeCash(r, choice.cash ?? 0);
    this.limitStats();
    if (event.growth) finishGrowthStory(r, event.id);
    else {
      r.resolvedEvents.push(event.id);
      r.lastStoryDay = r.day;
    }
    refreshPromotion(r, this.careerKpi());
    const generation = r.lineage.generation;
    const choiceTitle = castLines(generation, choice.title);
    const choiceResult = castLines(generation, choice.result);
    this.record(castLines(generation, event.title),
      LANGUAGES.map(locale => `${words(locale, choiceTitle)}\n${words(locale, choiceResult)}`), lang);
    this.checkpoint();
    return { ok: true, message: words(lang, choiceResult) };
  }

  weatherReport(before, lang) {
    const after = this.conditions;
    const alerts = [];
    if (after.weather !== before.weather && (after.weather === 'rain' || after.weather === 'storm')) {
      alerts.push(text[after.weather]);
    }
    if (after.blackout !== before.blackout) alerts.push(after.blackout ? text.blackout : text.powerBack);
    if (!alerts.length) return '';
    const report = LANGUAGES.map(locale => alerts.map(line => words(locale, line)).join(' · '));
    this.record(text.forecast, report, lang);
    return words(lang, report);
  }

  tick(lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    const r = this.run;
    if (this.lifecyclePaused) return { ok: false, message: this.lifecycleMessage(lang) };
    if (this.currentEvent) return { ok: false, message: words(lang, text.currentEvent) };
    if (r.clockMinute !== (r.clockSlot + 1) * MINUTES_PER_SLOT) {
      return { ok: false, message: words(lang, text.clockEarly) };
    }
    if (r.clockSlot === SLOTS - 1) return this.nextDay(lang);
    const conditions = this.conditions;
    r.clockSlot += 1;
    const message = this.weatherReport(conditions, lang);
    this.checkpoint();
    return { ok: true, message, dayRolled: false, monthRolled: false, yearRolled: false, lifeStage: this.lifeStage };
  }

  nextDay(lang = 'th') {
    if (!this.checkSave()) return { ok: false, message: words(lang, text.saveConflict) };
    const r = this.run;
    if (this.lifecyclePaused) return { ok: false, message: this.lifecycleMessage(lang) };
    if (this.currentEvent) return { ok: false, message: words(lang, text.currentEvent) };
    if (r.clockSlot !== SLOTS - 1 || r.clockMinute !== MINUTES_PER_DAY) {
      return { ok: false, message: words(lang, text.clockEarly) };
    }
    const conditions = this.conditions;
    const date = this.calendar;
    const weekly = r.day % 7 === 0;
    const monthRolled = date.day === LAST_DAY;
    const yearRolled = monthRolled && date.month === MONTHS_PER_YEAR;
    const household = householdEffects(r);
    const bill = this.billBreakdown;
    const previousFinance = this.finances;
    const allowance = monthRolled ? collectAllowance(r) : 0;
    const settlement = settleFinanceDay(r, bill);
    const { debtAdded, studentPaid, studentMissed, cardInterest, cardMissed, newWarning, recoveredWarning, bankrupt } = settlement;
    const staff = settleStaff(r,this.staffReserve(true),!(bankrupt || debtAdded || studentMissed || this.finances.warningDay));
    trackLifeCash(r, -(bill.total - debtAdded + studentPaid + staff.paid));
    r.life.monthProgress.businessCosts += (bill.overhead ?? 0) + staff.paid;
    r.life.monthProgress.studentPaid += studentPaid;
    if (allowance) this.record(lifeStory.allowance, LANGUAGES.map(locale => words(locale, lifeStory.allowanceBody, {
      cash: amount(locale, allowance), remaining: r.lineage.parent.remainingPayments,
    })), lang);
    if (debtAdded || studentMissed || cardMissed) r.morale -= 7;

    let fundChange = null;
    if (weekly && r.fundValue) {
      const nextValue = fundValueAfterWeek(r.fundValue, r.marketSeed, r.day, r.fundBoughtDay);
      if (r.day - r.fundBoughtDay >= 7) fundChange = nextValue - r.fundValue;
      r.fundValue = nextValue;
    }

    const health = settleHealthDay(r, { energy: r.energy });
    scheduleMotherLetter(r, settlement, health.dismissed);
    if (health.dismissed && r.jobId) {
      clearPromotion(r);
      const kpi = this.careerKpi();
      leaveCareer(r, kpi.current, kpi.target);
      r.jobId = '';
      r.jobShifts = r.workLevel = 0;
      r.location = 'home';
    }
    const attendanceNotice = HEALTH_NOTICES[health.attendance];
    const wellbeingNotice = health.symptom ? HEALTH_NOTICES.symptoms
      : health.stressWarning ? HEALTH_NOTICES.stress : health.recovered ? HEALTH_NOTICES.recovered : null;
    const wellbeingBody = wellbeingNotice ? castLines(r.lineage.generation, wellbeingNotice.body) : null;
    for (const notice of [attendanceNotice, wellbeingNotice && { title: wellbeingNotice.title, body: wellbeingBody }]) {
      if (notice) this.record(notice.title, notice.body, lang);
    }
    const beforeEnergy = r.energy;
    const recovery = conditions.blackout ? (household.backupPower ? Math.floor(household.recovery / 2) : -5) : household.recovery;
    r.energy += (r.morale >= 40 ? 29 : 23) + this.difficulty.recovery + recovery;
    r.morale += 1 + household.morale + homePetBonuses(r);
    this.limitStats();
    const reports = LANGUAGES.map(locale => {
      const report = [words(locale, text.dayExpenses, { cash: amount(locale, bill.total) })];
      for (const [key, value] of [
        ['rent', bill.rent], ['electricity', bill.electricity], ['overhead', bill.overhead],
        ['studentPaid', studentPaid], ['studentMissed', studentMissed], ['cardInterest', cardInterest], ['cardMissed', cardMissed],
      ]) {
        if (value) report.push(words(locale, text[key], { cash: amount(locale, value) }));
      }
      for (const [key, value] of [['homeBill',bill.housing], ['petBill',bill.petFood], ['carBill',bill.car]]) {
        if (value) report.push(words(locale,homeLifeText[key]) + ' ' + amount(locale,value));
      }
      if (staff.paid) report.push(words(locale, staffText.paid, {cash:amount(locale,staff.paid)}));
      for (const [profiles, label] of [[staff.renewed,staffText.paidReason],[staff.expired,staffText.expired],[staff.unfunded,staffText.unfunded]]) {
        if (profiles.length) report.push(words(locale,label,{names:profiles.map(profile=>words(locale,profile.name)).join(', ')}));
      }
      if (fundChange !== null) {
        const change = fundChange === 0 ? amount(locale, 0)
          : (fundChange > 0 ? '+' : '−') + amount(locale, Math.abs(fundChange));
        report.push(words(locale, text.fundChange, { change }));
      }
      if (debtAdded) report.push(words(locale, text.newDebt, { cash: amount(locale, debtAdded) }));
      report.push(words(locale, text.sleep, { energy: r.energy - beforeEnergy }));
      return report.join('  ·  ');
    });
    this.record(text.dayClose, reports, lang);
    const warningBody = newWarning
      ? LANGUAGES.map(locale => words(locale, text.financeWarningBody, { days: previousFinance.defaultGraceDays })) : null;
    if (warningBody) this.record(text.financeWarning, warningBody, lang);
    if (recoveredWarning) this.record(text.financeWarning, text.financeRecovered, lang);
    if (monthRolled) {
      const finance = this.finances;
      const reviews = jobs.filter(job => r.jobKpi[job.id]?.period === kpiPeriod(r.day))
        .map(job => this.careerKpi(job.id));
      closeLifeMonth(r, this.reserve, finance.totalDebt, {
        studentDue: (previousFinance.studentNextPayment ?? previousFinance.studentPayment)
          + Math.max(0, r.life.monthProgress.studentPaid - studentPaid),
        cardDue: finance.creditMinimum,
        kpis: reviews,
      });
      const title = yearRolled ? text.yearRecord : text.monthRecord;
      const statements = LANGUAGES.map(locale => words(locale, text.statement, {
        reserve: amount(locale, this.reserve), debt: amount(locale, finance.totalDebt),
      }));
      this.record(LANGUAGES.map(locale => words(locale, title, date)), statements, lang);
      if (r.jobId) {
        const kpi = this.careerKpi();
        recordCareerReview(r, kpi.current, kpi.target);
      }
      for (const { id } of reviews) {
        const job = jobs.find(row => row.id === id);
        this.record(
          LANGUAGES.map(locale => words(locale, text.kpiReview, { place: words(locale, job.place) })),
          LANGUAGES.map(locale => {
            const kpi = this.careerKpi(job.id, locale);
            return words(locale, text.kpiReviewLine, {
              ...kpi, assessment: words(locale, kpi.current >= kpi.target ? text.kpiReached : text.kpiMissed),
            });
          }),
          lang,
        );
      }
      r.jobKpi = {};
    }

    r.day += 1;
    if (!bankrupt && this.lifeStage === 'adult') {
      const petEvent = turnHomeDay(r);
      if (petEvent) {
        const name = r.homeLife.pet.name;
        const titles = petEvent === 'illnessBody' ? LANGUAGES.map(locale => words(locale,homeLifeText.illnessTitle,{name}))
          : homeLifeText.changeRecorded;
        this.record(titles,LANGUAGES.map(locale => words(locale,homeLifeText[petEvent],{name})),lang);
      }
    }
    if (yearRolled && !bankrupt) {
      this.record(text.birthday, LANGUAGES.map(locale => words(locale, text.birthdayBody, { age: this.age })), lang);
      if (this.age === RETIREMENT_AGE) this.record(lifeStory.retirementReady, lifeStory.retirementReadyBody, lang);
    }
    r.slot = r.clockSlot = r.clockMinute = r.paidToday = 0;
    r.activity = null;
    r.ordersToday = 0;
    r.shiftToday = r.gigToday = r.communityToday = r.bankToday = false;
    if (bankrupt) this.finishCareer('bankruptcy', lang);
    const weather = !bankrupt ? this.weatherReport(conditions, lang) : '';
    this.checkpoint();
    return {
      ok: true, message: [attendanceNotice?words(lang,attendanceNotice.body):'', wellbeingBody?words(lang,wellbeingBody):'',
        words(lang, reports), weather, warningBody ? words(lang, warningBody) : ''].filter(Boolean).join(' · '),
      dayRolled: true, monthRolled, yearRolled, lifeStage: this.lifeStage,
      financeDistress: bankrupt ? 'bankruptcy' : newWarning ? 'warning' : '',
      healthDistress: health.symptom ? 'sick' : attendanceNotice ? 'attendance' : health.stressWarning ? 'strain' : '',
      staffDistress: staff.unfunded.length > 0,
    };
  }

  goals(lang = 'th') {
    const { skill, businessLevel, businessOrders, gigs, shifts } = this.run;
    return [
      ['reserveGoal', this.reserve, 1800], ['skillGoal', skill, 5],
      ['businessGoal', Number(businessLevel > 0), 1],
      ['routeGoal', Math.max(businessOrders, gigs, Math.floor(shifts / 2)), 5],
    ].map(([key, current, target]) => ({
      title: words(lang, text[key]), description: words(lang, text[`${key}Detail`]), current, target,
    }));
  }

  limitStats() {
    const r = this.run;
    for (const [key, max] of [['energy', 100], ['morale', 100], ['skill', 20], ['reputation', 20]]) {
      r[key] = Math.max(0, Math.min(max, r[key]));
    }
  }
}
