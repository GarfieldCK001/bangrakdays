import { rivalText } from './rival-market.js';

export function rivalLabel(ui, key, fields = {}) {
  return ui.loc(rivalText[key]).replace(/\{(\w+)\}/g, (_, field) => fields[field] ?? '');
}

function impactText(view, ui) {
  const amount = Math.abs(view.impact);
  const delta = (view.impact < 0 ? '−' : view.impact > 0 ? '+' : '') +
    (view.kind === 'job' ? ui.n(amount) : ui.cash(amount));
  return rivalLabel(ui, view.kind === 'job' ? 'impactJob' : 'impactBusiness', { delta });
}

export function rivalEntry(view, ui) {
  if (!view) return '';
  const job = view.kind === 'job';
  const title = rivalLabel(ui, job ? 'employer' : 'venture');
  return '<article class="weather-panel"><strong>' + ui.esc(ui.loc(view.name)) + '</strong><p>' +
    ui.esc(view.locked ? rivalLabel(ui, job ? 'unlockJob' : 'unlockBusiness') : impactText(view, ui)) + '</p>' +
    ui.button(title, 'rival-market', 'secondary', 'data-val="' + view.kind + '"') + '</article>';
}

export function rivalBody(view, message, ui) {
  if (!view) return '';
  const { button, esc, cash, n, loc, t } = ui;
  const job = view.kind === 'job';
  const title = rivalLabel(ui, job ? 'employer' : 'venture');
  const note = view.locked ? rivalLabel(ui, job ? 'unlockJob' : 'unlockBusiness')
    : view.busy ? rivalLabel(ui, 'busy') : view.days ? rivalLabel(ui, 'status', { days: n(view.days) }) : '';
  return '<section class="category-panel"><article class="weather-panel"><h3>' +
    esc(loc(view.name)) + '</h3><p>' + esc(title) + ' · ' + esc(impactText(view, ui)) + '</p><small>' +
    esc(rivalLabel(ui, 'rules')) + '</small>' + (note ? '<p>' + esc(note) + '</p>' : '') + '</article>' +
    (message ? '<p class="inline-note" role="status">' + esc(message) + '</p>' : '') +
    (view.locked ? '' : '<div class="popup-actions">' + view.offers.map(offer => {
      const key = offer.strategy === 'fair' ? (job ? 'standardJob' : 'standardBusiness')
        : offer.strategy === 'light' ? 'prankLight' : 'prankHeavy';
      const details = offer.risk ? rivalLabel(ui, 'unclean', { risk: n(offer.risk), fine: cash(offer.fine) }) : rivalLabel(ui, 'fair');
      return '<article class="weather-panel"><small>' + esc(details) +
        '</small>' + (!offer.available && !note ? '<small>' + esc(rivalLabel(ui, 'poor')) + '</small>' : '') +
        button(rivalLabel(ui, key) + ' · ' + cash(offer.price), 'rival-answer', offer.risk ? '' : 'secondary',
          'data-val="' + offer.strategy + '"' + (offer.available ? '' : ' disabled')) + '</article>';
    }).join('') + '</div>') +
    button(t(job ? 'Work' : 'Business'), 'cat', '', 'data-val="' + (job ? 'Work' : 'Business') + '"></section>');
}
