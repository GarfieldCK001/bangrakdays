const tr = (th,en,zh) => [th,en,zh];
export const ETHICS_PAY = 900;
const AUDIT_DELAY = 3;

export const ethicsLabels = {
  ethicsOfferTitle: tr('ยอดที่ไม่ควรแตะ','A questionable offer','一笔不该动的钱'),
  ethicsOffer: tr(
    'มีคนชวนเอาเงินบริษัทเข้ากระเป๋า แลกเงินทันที ฿900 หัวหน้าเพิ่งนัดตรวจบัญชีพอดี',
    'Someone offers you ฿900 to pocket company funds. Your boss has just scheduled an audit.',
    '有人提议把公司款项私吞，当场给你 ฿900。老板刚安排了审计。'),
  ethicsDecline: tr('ปฏิเสธ · เก็บงานไว้','Refuse and keep your job','拒绝，保住工作'),
  ethicsTake: tr('รับ ฿900 · เสี่ยงคดี','Take ฿900 and risk a case','收下 ฿900，承担案件风险'),
  ethicsDeclined: tr('คุณปฏิเสธ หัวหน้าถามต่อได้แค่ว่า เย็นนี้กินอะไร','You refused. Your boss’s toughest question today is now “What’s for dinner?”','你拒绝了。老板今天最难的问题变成了“晚饭吃什么？”'),
  ethicsTaken: tr('รับเงินแล้ว ตรวจบัญชีอีก 3 วัน สมุดงานเริ่มร้อน ๆ','You took the money. The audit is in three days. The ledger feels a little warm.','已收钱。三天后审计，账本有点烫手了。'),
  ethicsAuditStatus: tr('นัดตรวจบัญชีวันเล่นที่ {day}','Audit on game day {day}','游戏第 {day} 天审计'),
  ethicsCourt: tr('เจอกันที่ศาลไคฟง!','See you at Kaifeng Court!','开封府见！'),
  ethicsCourtBody: tr(
    'นายจ้างพบยอดหายและแจ้งความ ตำรวจมารับตัว หัวหน้าบอก «เจอกันที่ศาลไคฟง!» กาแฟแก้วนี้เลยได้กินแค่กลิ่น',
    'Your employer finds the missing funds and reports it. The police take you in. “See you at Kaifeng Court!” Your coffee goes cold.',
    '雇主发现款项短缺并报警。警方将你带走。老板喊道：“开封府见！”那杯咖啡还没喝就凉了。'),
  ethicsVerdict: tr('ดูบทสรุปคดี','See the verdict','查看判决'),
  ethicsOver: tr('เกมโอเวอร์ · คดีทุจริต','Game over · Fraud conviction','游戏结束 · 舞弊定罪'),
  ethicsJail: tr('ศาลตัดสินว่ามีความผิด ตัวละครถูกจำคุกและเส้นทางงานรอบนี้จบลง','Convicted and sent to jail. This working life ends here.','法院判决有罪并处以监禁，本轮职业生涯结束。'),
  ethicsPrison: tr('ห้องขัง','Jail cell','牢房'),
};

export function restoreWorkEthics(raw, day) {
  const decision = ['refused','accepted'].includes(raw?.decision) ? raw.decision : '';
  const auditDay = decision === 'accepted' && Number.isSafeInteger(raw.auditDay) &&
    raw.auditDay > 0 && raw.auditDay <= day + AUDIT_DELAY ? raw.auditDay : 0;
  return { decision, auditDay };
}

export function workEthicsOffer(run) {
  return !run.finished && !run.retirement && run.prologueSeen && !run.activity &&
    run.jobId && run.jobShifts >= 5 && !run.ethics.decision;
}

export function acceptWorkEthics(run, decision) {
  if (!workEthicsOffer(run) || !['refuse','take'].includes(decision)) return null;
  const accepted = decision === 'take';
  run.ethics.decision = accepted ? 'accepted' : 'refused';
  run.ethics.auditDay = accepted ? run.day + AUDIT_DELAY : 0;
  if (accepted) run.cash += ETHICS_PAY;
  return { accepted, cash: accepted ? ETHICS_PAY : 0 };
}
