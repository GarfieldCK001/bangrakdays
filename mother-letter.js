import { applyFinancePayment } from './life-finance.js';

const MAX_AID = 6_000;
const PANTRY_CASH = 700;
const causes = ['rent', 'student', 'card', 'job'];
const tr = (th,en,zh) => [th,en,zh];

export const motherText = {
  title: tr('จดหมายจากแม่', 'A letter from Mum', '妈妈的来信'),
  body: tr('แม่ช่วยจ่ายบิลที่ค้างให้ก่อน แล้วกันเงินซื้อข้าวให้ลูก พรุ่งนี้ค่อยเปิดสมุดดูบิลถัดไปนะ',
    'I’ll help with the overdue bills and leave a little food money. When you’ve rested, look at the next bill.',
    '妈妈先帮你付逾期账单，再留点饭钱。休息好后再看看下一笔账单。'),
  note: tr('ครอบครัวช่วยครั้งเดียวต่อรุ่น เงินจะจ่ายยอดค้างก่อน หนี้ที่เหลือและบิลในอนาคตยังอยู่ในบัญชี',
    'Family help is available once per generation. It goes to arrears first. Remaining debt and future bills stay on the account.',
    '每一代只会收到一次家庭援助。先付逾期款，剩余债务和以后的账单仍会保留。'),
  offer: tr('แม่ช่วย {money}', 'Mum sends {money}', '妈妈援助 {money}'),
  applied: tr('จ่ายยอดค้าง {paid} · เหลือเข้ากระเป๋า {cash}', '{paid} paid to arrears · {cash} left in your wallet', '偿还逾期 {paid} · 钱包余留 {cash}'),
  accept: tr('อ่านจดหมายและรับความช่วยเหลือ', 'Read and accept the help', '读信并接受帮助'),
  locked: tr('เปิดจดหมายจากแม่ก่อนเดินเวลาต่อ', 'Open Mum’s letter before continuing.', '先阅读妈妈的来信，再继续时间。'),
  fallback: tr('แม่แนะนำให้กันเงินค่าอาหารและเช็กบิลก้อนถัดไป', 'Mum suggests setting aside food money and checking the next big bill.', '妈妈建议先留饭钱，再看看下一笔大账单。'),
  rent: tr('ค่าครองชีพเริ่มค้างชำระ', 'Living expenses fell overdue', '生活费用开始拖欠'),
  student: tr('งวดกู้เรียนจ่ายไม่ครบ', 'A student installment went unpaid', '助学贷款月供未付清'),
  card: tr('ยอดขั้นต่ำบัตรเลยกำหนด', 'A card minimum went overdue', '信用卡最低还款逾期'),
  job: tr('เพิ่งเสียงานและเงินในมือเหลือน้อย', 'You lost your job with little cash on hand', '失去工作时手头现金所剩无几'),
};

function outstanding(run) {
  const { arrears, credit, student } = run.finance;
  return [
    ['arrears-pay-full', arrears],
    ['credit-pay-min', credit.pastDue],
    ['education-pay', student.pastDue],
  ];
}

export function restoreMotherLetter(raw, run) {
  const validDay = value => Number.isSafeInteger(value) && value > 0 && value <= run.day ? value : 0;
  const triggerDay = validDay(raw?.triggerDay);
  if (triggerDay && causes.includes(raw?.cause)) {
    const closedDay = validDay(raw.closedDay);
    return { triggerDay, closedDay: closedDay >= triggerDay ? closedDay : 0, cause: raw.cause };
  }
  const finance = run.finance;
  const cause = finance.arrears ? 'rent' : finance.credit.pastDue ? 'card' : finance.student.pastDue ? 'student' : '';
  if (cause && !run.finished && !run.retirement) return { triggerDay: run.day, closedDay: 0, cause };
  return { triggerDay: 0, closedDay: 0, cause: '' };
}

export function scheduleMotherLetter(run, { bankrupt, debtAdded, studentMissed, cardMissed }, dismissed) {
  if (run.motherLetter.triggerDay || bankrupt) return;
  const cause = debtAdded ? 'rent' : cardMissed ? 'card' : studentMissed ? 'student' : dismissed && run.cash < PANTRY_CASH ? 'job' : '';
  if (cause) run.motherLetter = { triggerDay: run.day, closedDay: 0, cause };
}

export function motherOffer(run) {
  if (run.finished || run.retirement || !run.motherLetter?.triggerDay || run.motherLetter.closedDay) return null;
  const need = outstanding(run).reduce((sum, [, amount]) => sum + amount, 0);
  const aid = Math.min(MAX_AID, need + Math.max(0, PANTRY_CASH - run.cash));
  return { aid, paid: Math.min(need, aid), pocket: Math.max(0, aid - need), cause: run.motherLetter.cause };
}

export function claimMotherAid(run) {
  const offer = motherOffer(run);
  if (!offer) return null;
  run.cash += offer.aid;
  let available = offer.aid;
  const paid = {};
  for (const [id, amount] of outstanding(run)) {
    const payment = applyFinancePayment(run, id, { cashHandled: true, quotedAmount: Math.min(available, amount) });
    paid[id] = payment;
    run.cash -= payment;
    available -= payment;
  }
  run.motherLetter.closedDay = run.day;
  if (run.finance.warningDay) run.finance.warningDay = run.day;
  run.morale = Math.min(100, run.morale + 6);
  return { ...offer, paid, pocket: available };
}
