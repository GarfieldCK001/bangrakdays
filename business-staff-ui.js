import { staffMatches, staffStats, staffText } from './business-staff.js';

export function staffLabel(ui, key, fields = {}) {
  return ui.loc(staffText[key]).replace(/\{(\w+)\}/g, (_, field) => fields[field] ?? '');
}

export function staffEntry(view, ui) {
  const {button,esc,n,cash} = ui;
  const title = view.locked ? staffLabel(ui,'locked') : staffLabel(ui,'overview',{
    staff:n(view.team.length),slots:n(view.slots),wages:cash(view.wages),
  });
  return '<div class="catalog-open">'+button(staffLabel(ui,'open'),'staff',
    view.locked?'secondary state-locked':'secondary',
    (view.locked?'disabled ':'')+'title="'+esc(title)+'"')+'<small>'+esc(title)+'</small></div>';
}

function effectText(profile, businessId, ui) {
  const stats = staffStats(profile,businessId);
  return Object.entries(stats).filter(([,value])=>value).map(([key,value]) =>
    staffLabel(ui,key,{value:['energy','customers'].includes(key)?ui.n(value):ui.cash(value)})).join(' · ');
}

function person(profile, businessId, ui) {
  const {loc,esc,cash} = ui;
  return '<div class="staff-person"><canvas class="avatar" data-avatar="staff-'+profile.id+'" aria-hidden="true"></canvas>'+
    '<div><strong>'+esc(loc(profile.name))+'</strong><div>'+esc(loc(profile.role))+'</div></div></div>'+
    '<p>'+esc(effectText(profile,businessId,ui))+'</p><small>'+esc(staffLabel(ui,'terms',{wage:cash(profile.wage)}))+
    (staffMatches(profile,businessId)?' · '+esc(staffLabel(ui,'matched')):'')+'</small>';
}

export function staffBody(view, businessId, dateLabel, notice, ui) {
  const {button,esc,n,cash} = ui;
  return '<section class="category-panel staff-panel">'+
    (notice?'<p class="inline-note" role="status">'+esc(notice)+'</p>':'')+
    '<p>'+esc(staffLabel(ui,'schedule'))+'</p><p class="inline-note">'+esc(staffLabel(ui,'renewal'))+'</p>'+
    '<h3>'+esc(staffLabel(ui,'roster'))+'</h3><p>'+esc(staffLabel(ui,'overview',{
      staff:n(view.team.length),slots:n(view.slots),wages:cash(view.wages),
    }))+'</p>'+
    (view.team.length?'<div class="popup-actions">'+view.team.map(row=>'<article class="weather-panel">'+
      person(row.profile,businessId,ui)+'<small>'+esc(staffLabel(ui,'expires',{date:dateLabel(row.through)}))+'</small>'+
      button(staffLabel(ui,row.auto?'autoOn':'autoOff'),'staff-renew','',
        'data-val="'+row.id+'" aria-pressed="'+row.auto+'"'+(view.busy?' disabled':''))+'</article>').join('')+'</div>':
      '<p class="inline-note">'+esc(staffLabel(ui,'noTeam'))+'</p>')+
    '<h3>'+esc(staffLabel(ui,'candidate'))+'</h3><div class="popup-actions">'+
    view.candidates.filter(row=>!row.hired).map(row=>{
      const {profile,eligible,levelLock,retry,answered,passed} = row;
      const blocked = levelLock?staffLabel(ui,'requireLevel',{level:n(profile.minLevel)}):
        retry?staffLabel(ui,'failed'):view.busy?staffLabel(ui,'busy'):view.locked?staffLabel(ui,'locked'):'';
      return '<article class="weather-panel">'+person(profile,businessId,ui)+
        button(staffLabel(ui,passed?'hire':answered===1?'continue':'interview'),'staff-select','secondary',
          'data-val="'+profile.id+'"'+(eligible?'':' disabled'))+
        (blocked?'<small>'+esc(blocked)+'</small>':'')+'</article>';
    }).join('')+'</div>'+
    button(ui.t('Business'),'cat','','data-val="Business"')+'</section>';
}

export function staffInterview(view, businessId, notice, ui) {
  const {loc,button,esc,n,cash} = ui;
  const row = view.selected;
  if (!row) return '';
  const {profile,eligible,answered,question,retry,passed,canHire,need,score} = row;
  let body = '';
  if (passed || retry) {
    const full = view.team.length >= view.slots;
    const next = full ? staffLabel(ui,'full') : !canHire ? staffLabel(ui,view.busy?'busy':'reserve',{cash:cash(need)}) : '';
    body = '<strong>'+esc(staffLabel(ui,'score',{score:n(score)}))+'</strong><p>'+
      esc(staffLabel(ui,passed?'pass':'failed'))+'</p>'+
      (passed?button(staffLabel(ui,'hire'),'staff-hire','primary','data-val="'+profile.id+'"'+(canHire?'':' disabled')):'')+
      (passed&&next?'<small>'+esc(next)+'</small>':'');
  } else {
    const round = answered === 1 ? 2 : 1;
    body = '<small>'+esc(staffLabel(ui,'question',{round:n(round)}))+'</small><strong id="staff-question" tabindex="-1">'+
      esc(loc(question.prompt))+'</strong>'+
      question.options.map((option,index)=>button(loc(option),'staff-answer','secondary',
        'data-val="'+index+'"'+(eligible?'':' disabled'))).join('');
  }
  return '<section class="category-panel staff-panel">'+
    '<article class="weather-panel">'+person(profile,businessId,ui)+'</article>'+
    (notice?'<p class="inline-note" role="status">'+esc(notice)+'</p>':'')+
    '<article class="weather-panel">'+body+'</article>'+
    button(staffLabel(ui,'back'),'staff')+'</section>';
}
