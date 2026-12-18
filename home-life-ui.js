import { HOMES, PETS, VEHICLE, homeLifeText } from './home-life.js';

export function homeLifeLabel(ui, key, fields = {}) {
  return ui.loc(homeLifeText[key]).replace(/\{(\w+)\}/g, (_, field) => fields[field] ?? '');
}

function offerReason(ui, offer, date) {
  return !offer.reason ? '' : homeLifeLabel(ui, offer.reason, {
    amount: ui.cash(offer.cashNeeded), date: date(offer.unlock),
  });
}

function quoteText(ui, price) {
  return homeLifeLabel(ui, 'cost', { amount: ui.cash(price) });
}

function homeCard(view, row, date, ui) {
  const { loc, esc, cash, button } = ui;
  const { id, profile, offer } = row;
  const selected = id === view.state.home;
  const bought = id === 'condo' && view.state.ownsCondo || id === 'house' && view.state.ownsHouse;
  const buttonLabel = homeLifeLabel(ui, profile.upkeep && !bought ? 'purchase' : 'move');
  const buttonAttrs = 'data-val="'+id+'"'+(offer.available?'':' disabled');
  return '<article class="weather-panel"><strong>'+esc(loc(profile.name))+'</strong><p>'+esc(loc(profile.detail))+'</p><small>'+
    esc(homeLifeLabel(ui,'housingBill',{rent:cash(profile.rent+profile.upkeep),power:cash(profile.power)}))+'</small>'+
    (offer.price ? '<small>'+esc(quoteText(ui,offer.price))+'</small>' : '')+
    (selected ? '<b>'+esc(homeLifeLabel(ui,'current'))+'</b>' : button(buttonLabel,'housing-move',
      offer.reason==='opens'?'secondary state-locked':offer.reason?'secondary state-blocked':'secondary',buttonAttrs)+
      (offer.reason ? '<small>'+esc(offerReason(ui,offer,date))+'</small>' : ''))+'</article>';
}

function petPanel(view, date, ui, draft) {
  const { loc, esc, n, cash, button } = ui;
  const pet = view.state.pet;
  const nameLabel = esc(homeLifeLabel(ui,'petName'));
  const field = (value) => '<label class="name-field"><span>'+nameLabel+'</span>'+
    '<input name="petName" maxlength="20" required value="'+esc(value)+'" autocomplete="off"></label>';
  if (pet) {
    const recovering = view.careDays > 0;
    const status = homeLifeLabel(ui,pet.sickSince?'illnessTitle':recovering?'petResting':'petHealthy',{
      days:n(view.careDays),name:pet.name,
    });
    return '<article class="weather-panel"><strong>'+esc(pet.name)+' · '+esc(loc(PETS[pet.kind].name))+'</strong><p>'+
      esc(status)+'</p><small>'+esc(homeLifeLabel(ui,'petFood',{amount:cash(view.costs.petFood)}))+'</small>'+
      '<form id="pet-rename-form" class="home-name-form">'+field(pet.name)+
      '<button type="submit" class="btn secondary"'+(view.canRename?'':' disabled')+'>'+
      esc(homeLifeLabel(ui,'rename'))+'</button></form>'+
      (pet.sickSince ? button(homeLifeLabel(ui,'treat',{amount:cash(view.vet.price)}),'pet-illness','secondary') : '')+
      '</article>';
  }
  const ready = view.pets.filter(row=>row.offer.available);
  const cards = view.pets.map(({ profile, offer }) =>
    '<article class="weather-panel"><strong>'+esc(loc(profile.name))+'</strong><p>'+esc(loc(profile.detail))+'</p><small>'+
    esc(quoteText(ui,offer.price))+' · '+esc(homeLifeLabel(ui,'petFood',{amount:cash(profile.food)}))+'</small>'+
    (offer.reason ? '<small>'+esc(offerReason(ui,offer,date))+'</small>' : '')+'</article>');
  return '<p class="inline-note">'+esc(homeLifeLabel(ui,'adoptionNote'))+'</p><div class="popup-actions">'+cards.join('')+'</div>'+
    (ready.length ? '<form id="pet-adopt-form" class="home-name-form"><label class="name-field"><span>'+
      esc(homeLifeLabel(ui,'pet'))+'</span><select name="kind">'+ready.map(({id,profile})=>
      '<option value="'+id+'">'+esc(loc(profile.name))+'</option>').join('')+'</select></label>'+field(draft)+
      '<button type="submit" class="btn primary">'+esc(homeLifeLabel(ui,'adopt'))+'</button></form>' : '');
}

export function homeLifeBody(view, date, notice, ui, draft = '') {
  const { esc, n, cash, button } = ui;
  const label = (key, fields) => esc(homeLifeLabel(ui,key,fields));
  const car = view.car;
  return '<section class="category-panel home-life-panel">'+
    (notice ? '<p class="inline-note" role="status">'+esc(notice)+'</p>' : '')+
    '<h3>'+label('housing')+'</h3><p class="inline-note">'+label('buyNote')+'</p>'+
    '<div class="popup-actions">'+view.homes.map(row=>homeCard(view,row,date,ui)).join('')+'</div>'+
    (view.assets ? '<p class="inline-note">'+label('housingAssets')+' · '+esc(cash(view.assets))+'</p>' : '')+
    '<h3>'+label('transport')+'</h3><article class="weather-panel"><p>'+label('carDetail',{
      fare:cash(VEHICLE.commute),energy:n(VEHICLE.energy),monthly:cash(VEHICLE.upkeep),
    })+'</p>'+(view.state.hasCar ? '<strong>'+label('carOwned')+'</strong>' :
    '<small>'+esc(quoteText(ui,car.price))+'</small>'+
    button(homeLifeLabel(ui,'purchaseCar'),'housing-car',car.reason==='opens'?'secondary state-locked':'secondary',
      car.available?'':'disabled')+
    (car.reason?'<small>'+esc(offerReason(ui,car,date))+'</small>':''))+'</article>'+
    '<h3>'+label('pet')+'</h3>'+petPanel(view,date,ui,draft)+'</section>';
}

export function petIllnessBody(view, ui) {
  const { esc, cash, button } = ui;
  if (!view.state.pet?.sickSince) return '';
  const pet = view.state.pet;
  return '<section class="category-panel"><p>'+esc(homeLifeLabel(ui,'illnessBody',{name:pet.name}))+'</p>'+
    '<p class="inline-note">'+esc(homeLifeLabel(ui,'homeCareNote'))+'</p><div class="popup-shortcuts">'+
    button(homeLifeLabel(ui,'treat',{amount:cash(view.vet.price)}),'pet-care','primary',
      'data-val="treat"'+(view.vet.available?'':' disabled'))+
    button(homeLifeLabel(ui,'monitor'),'pet-care','secondary','data-val="monitor"'+(view.monitoring.available?'':' disabled'))+
    '</div></section>';
}

export function currentHomeLabel(run, ui) {
  return ui.loc((HOMES[run.homeLife?.home] ?? HOMES.room).name);
}
