import { achievementStatus, pinnedAchievement } from './achievements.js';

const medals = { work: '✦', shop: '◆', life: '✿', money: '◎' };

export function achievementPinMarkup(run, { esc, loc }) {
  const row = pinnedAchievement(run);
  return row
    ? '<span class="pinned-medal" data-group="'+row.group+'" title="'+esc(loc(row.title))+'" role="img" aria-label="'+esc(loc(row.title))+'">'+medals[row.group]+'</span>'
    : '';
}

export function achievementBody(run, { t, esc, n, loc, button }) {
  const entries = achievementStatus(run);
  const collected = entries.filter(row => row.earned).length;
  const info = '<div class="achievement-header"><p>'+esc(t('achievementIntro'))+'</p><strong>'+
    esc(t('achievementProgress',{current:n(collected),total:n(entries.length)}))+'</strong></div>';
  return info+'<div class="achievement-list">'+entries.map(row=>{
    const title = loc(row.title);
    const percent = row.current * 100 / row.target;
    const progress = row.earned
      ? esc(t('achievementGeneration',{number:n(row.earned.generation)}))
      : !row.eligible ? esc(t('achievementNeedsLoan'))
        : n(row.current)+' / '+n(row.target);
    return '<section class="achievement-card" data-earned="'+Boolean(row.earned)+'" data-group="'+row.group+'">'+
      '<div class="achievement-heading"><span class="achievement-medal" aria-hidden="true">'+medals[row.group]+'</span>'+
      '<div><h3>'+esc(title)+'</h3><small>'+esc(t(row.earned?'achievementEarned':'achievementPending'))+'</small></div></div>'+
      '<p>'+esc(loc(row.detail))+'</p><small class="achievement-count">'+progress+'</small>'+
      (row.earned?button(t(row.pinned?'achievementPinned':'achievementPin'),'achievement-pin','secondary','data-val="'+row.id+'" aria-pressed="'+row.pinned+'"'):
        row.eligible?'<div class="meter-fill" role="meter" aria-label="'+esc(title)+'" aria-valuemin="0" aria-valuemax="'+row.target+
          '" aria-valuenow="'+row.current+'"><span style="width:'+percent+'%"></span></div>':'')+
      '</section>';
  }).join('')+'</div>';
}
