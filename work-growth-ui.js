import { promotionText } from './work-growth.js';

const tr = (th, en, zh) => [th, en, zh];
function localized(ui, value, fields = {}) {
  return ui.loc(value).replace(/\{(\w+)\}/g, (_, key) => fields[key] ?? '');
}

function roleHeading(view, ui) {
  return localized(ui, promotionText.target, { role: ui.loc(view.role) });
}

function requirements(view, ui) {
  const values = Object.fromEntries(Object.entries(view.goals).map(([key, value]) => [key, ui.n(value)]));
  return localized(ui, promotionText.requirements, values);
}

function status(view, ui) {
  if (view.retry) return localized(ui, promotionText.retry, { days: ui.n(view.retry) });
  if (view.blocked) return view.blocked;
  return localized(ui, view.ready ? promotionText.invitation : promotionText.waiting);
}

export function promotionEntry(view, ui) {
  if (!view) return '';
  const { button, esc } = ui;
  return '<article class="weather-panel"><strong>' + esc(roleHeading(view, ui)) + '</strong><p>' +
    esc(requirements(view, ui)) + '</p><small>' + esc(status(view, ui)) + '</small>' +
    button(ui.loc(promotionText.title), 'promotion', view.available ? 'primary' : 'secondary') + '</article>';
}

export function promotionBody(view, message, ui) {
  if (!view) return '';
  const { button, esc, loc, n } = ui;
  return '<section class="category-panel"><article class="weather-panel"><strong>' +
    esc(roleHeading(view, ui)) + '</strong><p>' + esc(requirements(view, ui)) +
    '</p><small>' + esc(status(view, ui)) + '</small></article>' +
    (message ? '<p class="inline-note" role="status">' + esc(message) + '</p>' : '') +
    (view.available ? '<article class="weather-panel"><small>' +
      esc(localized(ui, promotionText.round, { round: n(view.round) })) + '</small>' +
      (view.body ? '<p>' + esc(loc(view.body)) + '</p>' : '') +
      '<strong>' + esc(loc(view.question)) + '</strong>' +
      view.options.map(({ title }, index) => button(loc(title), 'promotion-answer', 'secondary', 'data-val="' + index + '"')).join('') +
      '</article>' : '') +
    button(ui.t('Work'), 'cat', '', 'data-val="Work"') + '</section>';
}

export const investmentText = {
  title: tr('แผนลงทุนขยายกิจการ', 'Business expansion budget', '经营扩张预算'),
  upgradeTarget: tr('กิจการจะขยายเป็น{title}', 'Expand to {title}', '扩张为{title}'),
  cash: tr('เงินจ่ายจริงตอนติดตั้ง', 'Cash paid at completion', '完工时实付现金'),
  reserve: tr('เงินสดขั้นต่ำที่ต้องมี', 'Cash required including the buffer', '含储备金的最低现金要求'),
  overhead: tr('ค่าเดินกิจการต่อสัปดาห์', 'Weekly operating costs', '每周经营开支'),
  work: tr('ออร์เดอร์และที่นั่งพนักงานสูงสุด', 'Daily order capacity and staff slots', '每日订单上限与员工名额'),
  perOrder: tr('รายรับฐานเพิ่มต่อออร์เดอร์', 'Extra base revenue per order', '每单基础收入增加'),
  explanation: tr('จ่ายเฉพาะค่าลงทุน ส่วนที่กันไว้ยังเป็นเงินสดสำหรับวัตถุดิบและค่าเดินร้าน ผลเริ่มเมื่อกิจกรรมเสร็จ',
    'Only the investment price is debited. Keep the rest in cash for supplies and overhead. The expansion starts when the activity finishes.',
    '只扣投资费用，余下现金留作备货和经营开支。活动完成后扩张生效。'),
  confirm: tr('ยืนยันลงทุน', 'Confirm investment', '确认投资'),
};

export function investmentBody(quote, ui) {
  if (!quote) return '';
  const { button, esc, cash, n, loc } = ui;
  const metric = (key, value) => '<div><dt>' + esc(loc(investmentText[key])) + '</dt><dd>' + esc(value) + '</dd></div>';
  return '<section class="category-panel"><p><strong>' +
    esc(localized(ui, investmentText.upgradeTarget, { title: quote.title })) + '</strong></p>' +
    '<dl class="life-metrics">' + [
      metric('cash', cash(quote.cost)), metric('reserve', cash(quote.workingReserve)),
      metric('overhead', cash(quote.beforeOverhead) + ' → ' + cash(quote.afterOverhead)),
      metric('work', n(quote.beforeCapacity) + ' → ' + n(quote.afterCapacity)),
      metric('perOrder', '+' + cash(quote.revenueBonus)),
    ].join('') + '</dl><p class="inline-note">' + esc(loc(investmentText.explanation)) + '</p>' +
    '<div class="inline-buttons">' + button(loc(investmentText.confirm), 'confirm-business-investment', 'primary') +
    button(ui.t('Business'), 'cat', '', 'data-val="Business"') + '</div></section>';
}
