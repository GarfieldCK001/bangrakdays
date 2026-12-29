export function interviewMarkup(view, ui) {
  const { t, esc, n, cash, button, avatar, location, back, retryDate, action, reason, duration, message, kpi } = ui;
  const metric = (value, unit) => unit === 'cash' ? cash(value) : n(value) + (unit === 'percent' ? '%' : '');
  const kind = view.id.startsWith('job-') ? 'job' : 'business';
  const passed = view.state === 'passed';
  const failed = view.state === 'failed';
  const inProgress = view.state === 'in-progress';
  const role = '<div class="interview-head">'+avatar+'<div><strong>'+esc(view.interviewer)+'</strong><small>'+esc(location)+'</small></div></div>'+(ui.offer??'');
  const backButton = button(t('interviewReturn'), back);
  const hiring = view.hiring ? '<aside class="interview-advice"><h3>'+esc(view.hiring.label)+'</h3><p>'+
    esc(view.hiring.detail)+'</p><small>'+esc(view.hiring.outcome||view.hiring.bonus)+'</small></aside>' : '';
  const qualification=view.educationBonus?'<p class="inline-note">'+esc(t('educationScoreHint',{points:n(view.educationBonus)}))+'</p>':'';
  const note = qualification+(message ? '<p class="interview-message" role="status">'+esc(message)+'</p>' : '');
  const feedback = view.feedback ? '<aside class="interview-feedback"><small>'+esc(t('interviewFeedback'))+
    '</small><p>'+esc(view.feedback)+'</p></aside>' : '';

  if(inProgress){
    const {round,total,question,choices}=view;
    const status=t('interviewNext',{round:n(round),total:n(total)});
    const progress='<div class="interview-steps" aria-hidden="true">'+Array.from({length:total},(_,i)=>
      '<span class="'+(i+1<round?'done':i+1===round?'current':'')+'"></span>').join('')+'</div>';
    const buttons='<div class="dialog-actions">'+choices.map((choice,index)=>
      '<button type="button" class="choice" data-do="interview-answer" data-val="'+index+'" '+(!view.canAnswer?'disabled':'')+
      '>'+esc(choice)+'</button>').join('')+'</div>';
    return '<section data-interview-kind="'+kind+'" data-interview-state="in-progress">'+role+'<div class="interview-round"><small>'+esc(status)+'</small>'+
      progress+'<h3 id="interview-question" tabindex="-1">'+esc(question)+'</h3></div>'+buttons+note+hiring+
      (view.blockedReason?'<p class="interview-message">'+esc(view.blockedReason)+'</p>':'')+feedback+
      '<div class="interview-actions">'+backButton+'<small class="interview-meta">'+esc(t('interviewPaused'))+'</small></div></section>';
  }

  const readiness='<section class="interview-readiness"><h3>'+esc(t('interviewReadiness'))+'</h3><div class="readiness-grid">'+
    view.requirements.map(({label,current,target,unit,met,required})=>
      '<div class="readiness-row '+(met?'':'unmet')+'"><strong>'+esc(label)+
      '</strong><small>'+esc(t('interviewBefore',{current:metric(current,unit),target:metric(target,unit)}))+
      (required?'':' · '+esc(t('interviewHelpful')))+(met?' · '+esc(t('interviewMet')):required?' · '+esc(t('interviewUnmet')):'')+'</small></div>').join('')+'</div></section>';
  const hint='<aside class="interview-advice"><h3>'+esc(t('interviewPrep'))+'</h3><p>'+esc(view.hint)+'</p></aside>';
  let main='';
  if(passed||failed){
    const score=view.score===null?'':t('interviewScore',{score:n(view.score),max:n(view.scoreMax),pass:n(view.passScore)});
    const review=view.review??[];
    main='<div class="interview-result '+(failed?'fail':'')+'"><strong>'+esc(t(passed?'interviewPass':'interviewFail'))+
      '</strong><p>'+esc(score)+'</p>'+(failed&&retryDate?'<p>'+esc(t('interviewRetryDay',{date:retryDate}))+'</p>':'')+'</div>'+
      (review.length?'<details class="interview-review"><summary>'+esc(t('interviewFeedback'))+'</summary><ol>'+
        review.map(row=>'<li><strong>'+esc(row.answer)+'</strong><br>'+esc(row.feedback)+'</li>').join('')+'</ol></details>':feedback);
  }else{
    main='<p class="interview-brief">'+esc(view.brief)+'</p><p class="interview-meta">'+esc(t('interviewGate'))+'</p>';
  }
  const reasonText = passed ? reason : view.blockedReason;
  const actualCost=passed&&action&&action.cashDelta<0?'<small class="interview-meta">'+esc(t('interviewInvestment',{money:cash(-action.cashDelta)}))+'</small>':'';
  const actualTime=passed&&action&&duration?'<small class="interview-meta">'+esc(t('interviewProcess',{time:n(duration)}))+'</small>':'';
  const proceed=passed
    ?button(t(kind==='job'?'interviewApply':'interviewLaunch'),'interview-commit','primary',reasonText?'disabled':'')
    :button(t(failed?'interviewRetry':kind==='job'?'interviewStart':'pitchStart'),'interview-start','primary',view.canStart?'':'disabled');
  return '<section data-interview-kind="'+kind+'" data-interview-state="'+esc(view.state)+'">'+role+main+hiring+readiness+kpi+hint+note+
    (reasonText?'<p class="interview-message">'+esc(reasonText)+'</p>':'')+
    '<div class="interview-actions">'+proceed+backButton+'</div><div class="interview-actions">'+actualCost+actualTime+
    (passed?'':'<small class="interview-meta">'+esc(t('interviewPaused'))+'</small>')+'</div></section>';
}
