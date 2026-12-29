import {deviceCondition} from './life-finance.js';
import {createStartDraft,updateStartDraft,setupStartBody,educationPathBody,educationSteps,educationSummary,startPathLabels,createInterviewPractice,applyInterviewPractice,interviewPracticeBody} from './start-path-ui.js';
import {resolveBackground,economyFor,workRegionName,provinceName,FAMILY_ODDS} from './birth-regions.js';
import {educationQuote} from './education-path.js';
import {assetUrl} from './asset.js';
import {ethicsLabels} from './work-ethics.js';
import {arcadeLabels,arcadeBoard,arcadeBody} from './minigames.js';
import {motherText} from './mother-letter.js';
import {labels} from './labels.js';
import {achievementLabels,achievementStatus} from './achievements.js';
import {achievementBody,achievementPinMarkup} from './achievement-ui.js';
import {origins, barks} from './story.js';
import {hasOccupiedSlot,load,startNew,exportSave,importSave,listSlots,calendarFor,legacyOptions,STARTING_AGE,CHARACTER_GENDERS} from './simulation.js';
import {legacyPerk} from './legacy.js';
import {HELP,TUTORIAL} from './help.js';
import {PROLOGUES,LEGACY_NOTES} from './onboarding.js';
import {careerCatalog,businessCatalog,difficulties,SHIFT_COMMUTE} from './catalogs.js';
import {GameClock,DAY_MINUTES,CLOCK_RATES,FAST_CLOCK_RATE,actionMinutes,activityProgress,nowHour} from './clock.js';
import {WeatherAudio} from './weather-audio.js';
import {SceneAudio} from './scene-audio.js';
import {World,portrait} from './world.js';
import {interviewMarkup} from './interview-ui.js';
import {promotionText} from './work-growth.js';
import {rivalLabel,rivalEntry,rivalBody} from './rival-market-ui.js';
import {promotionEntry,promotionBody,investmentText,investmentBody} from './work-growth-ui.js';
import {businessWeeklyOverhead,businessCapitalTarget,businessOrderQuote} from './business-economy.js';
import {HEALTH_NOTICES} from './life-health.js';
import {staffCandidate} from './business-staff.js';
import {staffLabel,staffEntry,staffBody,staffInterview} from './business-staff-ui.js';
import {FINANCE_OPTIONS,STUDENT_PRESETS,HOUSEHOLD_GOODS,financeFieldInput,financeSetup,financeSummary,startingLivingCosts} from './life-finance.js';
import {dailyActivity} from './daily-activities.js';
import {homeLifeBody, homeLifeLabel, petIllnessBody, currentHomeLabel} from './home-life-ui.js';
import {lifeStory} from './life-story.js';
import {castLines,districtResident} from './generation-cast.js';
import {retirementAllowance} from './life-cycle.js';
import {PLAN_UNTIL_RETIREMENT,isPlanAvailable,runMonthPlan} from './month-plan.js';
import {lifeLabels,lifeForm,setupBudgetBody,metrics,financePanel,monthlyBody,retirementMetrics,planBody,timelineBody} from './life-ui.js';

const app=document.querySelector('#app');
const modal=document.querySelector('#modal');
const nativeAndroid=navigator.userAgent.includes('BangRakDaysAndroid');
const languages=['th','en','zh'];
const dockCategories=['Work','Business','Personal','Finance'];
const clock=new GameClock();
const weatherAudio=new WeatherAudio();
const sceneAudio=new SceneAudio();
const preferredRate=Number(readPref('clockRate','1'));
const initialRate=CLOCK_RATES.includes(preferredRate)?preferredRate:1;
const jobIds=new Set(careerCatalog.map(item=>item.id));
const businessIds=new Set(businessCatalog.map(item=>item.id));
const state={
  lang:readPref('lang','th'), page:'title', origin:0, name:'', gender:'male', category:'Work', sim:null,
  music:readPref('music','on')==='on', sound:readPref('sound','on')==='on',
  reduced:readPref('reduced',matchMedia('(prefers-reduced-motion: reduce)').matches?'on':'off')==='on',
  dialogue:'', notice:'', world:null, worldMode:null, difficulty:'standard',
  saveSlot:1, speed:initialRate, resumeSpeed:initialRate, clockHeld:false, location:'home', worldTick:'', lastCheckpoint:0, importSlot:null,
  interviewId:'', interviewRank:null, interviewMessage:'', staffId:'', staffNotice:'', legacySlot:null, suggestedLegacy:null,
  skipTutorial:readPref('tutorialComplete','off')==='on', helpId:'start', tutorialIndex:0,
  lastSaveState:'', finance:financeSetup(), startDraft:createStartDraft(), startBackground:null, educationStage:0, practice:createInterviewPractice(),
  homeNotice:'', petDraft:'',
  plan:{type:'',months:12,running:false,progress:{days:0,activities:0}}, planController:null, lastWarningDay:0
};
if(!languages.includes(state.lang))state.lang='th';

function readPref(key, fallback) {
  try{return localStorage.getItem('bang-rak.pref.'+key)??fallback;}catch{return fallback;}
}
function pref(key,value){try{localStorage.setItem('bang-rak.pref.'+key,value);}catch{/* session preference still applies */}}
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const loc = entry => Array.isArray(entry)?entry[languages.indexOf(state.lang)]??entry[0]:entry??'';
const castGeneration = () => state.sim?.run.lineage?.generation??1;
const sceneLoc = entry => {
  const line=loc(Array.isArray(entry)?castLines(castGeneration(),entry):entry);
  const background=state.sim?.run.background;
  return background?.workRegion==='province'
    ?line.replace(/บางรัก|Bang Rak|挽叻/g,workRegionName(background,state.lang))
    :line;
};
const t = (key,args={}) => loc(startPathLabels[key]??ethicsLabels[key]??arcadeLabels[key]??achievementLabels[key]??lifeLabels[key]??labels[key]).replace(/\{(\w+)\}/g,(_,name)=>args[name]??'');
const n = amount => Number(amount).toLocaleString(({th:'th-TH',en:'en',zh:'zh-CN'})[state.lang]);
const cash = amount => (amount<0?'−':'')+'฿'+n(Math.abs(amount));
const paths={
  Work:'M3 7h18v13H3z M8 7V3h8v4 M3 12h18 M10 12v3h4v-3',
  Business:'M3 10l2-6h14l2 6 M4 10v10h16V10 M10 20v-6h4v6 M3 10h18',
  Personal:'M12 20 4 12c-5-5 2-11 8-5 6-6 13 0 8 5z',
  Freelance:'M4 4h16v16H4z M8 9h8 M8 13h5 M8 17h4',
  Shop:'M4 8h16l1 12H3z M8 9V6a4 4 0 0 1 8 0v3',
  Finance:'M3 6h18v14H3z M3 6l15-3 M13 12h8v4h-8z',
  cash:'M2 6h20v12H2z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  debt:'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h8',
  reserve:'M3 17l5-5 4 3 8-8 M15 7h5v5',
  settings:'M4 7h16 M4 12h16 M4 17h16 M8 5v4 M15 10v4 M9 15v4',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 7v5l3 2',
  dashboard:'M3 4h18v16H3z M7 16v-4 M12 16V8 M17 16v-6',
  more:'M4 6h16M4 12h16M4 18h16'
};
const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
const button=(label,action,style='',attrs='')=>'<button type="button" class="btn '+style+'" data-do="'+action+'" '+attrs+'>'+esc(label)+'</button>';
const lifeUi={t,esc,n,cash,button,loc};
const disabled=flag=>flag?'disabled':'';
const languageButtons=()=>'<div class="language-set" role="group" aria-label="'+esc(t('language'))+'">'+
  ['ไทย','EN','中文'].map((label,i)=>'<button type="button" data-do="lang" data-val="'+languages[i]+'" aria-pressed="'+(state.lang===languages[i])+'">'+label+'</button>').join('')+'</div>';
const mark='<div class="mark"><img src="'+assetUrl('icon-192.png')+'" alt=""><span>BANG RAK<br>DAYS</span></div>';
function header(extra='',language=false){
  return '<header class="mast">'+mark+'<div class="spacer"></div>'+extra+
    (language?languageButtons():'')+
    '<button type="button" class="quiet-button" aria-label="'+esc(t('settings'))+'" title="'+esc(t('settings'))+'" data-do="settings">'+icon('settings')+'</button></header>';
}
const chip=(key,value)=>'<div class="hud-chip '+key+'">'+icon(key)+'<small>'+esc(t(key))+'</small><strong>'+esc(value)+'</strong></div>';
const foot=()=>'<footer class="foot"><small>'+esc(t('place'))+'</small><button class="text-button" data-do="credits">'+esc(t('credits'))+'</button></footer>';
const avatarMarkup=(kind,large=false,gender='')=>'<canvas class="'+(large?'hero-avatar':'avatar')+'" data-avatar="'+kind+'" '+
  (large?'data-large="1" ':'')+(gender?'data-gender="'+esc(gender)+'" ':'')+'aria-hidden="true"></canvas>';
const playerAvatarMarkup=(large=false)=>avatarMarkup(avatarId(),large,state.sim.run.gender);
const mapMarkup=(live=false)=>'<canvas class="world" id="world" aria-label="'+esc(t('map'))+'" '+(live?'tabindex="0"':'')+'></canvas>';

function titlePage(){
  const saved=listSlots().some(row=>row.run);
  return '<div class="frame">'+header('',true)+'<main class="title-hero"><section class="title-copy">'+
    '<div class="eyebrow">'+esc(t('genre'))+'</div><h1>'+esc(t('title'))+'</h1><p>'+esc(t('lifeIntro'))+'</p>'+
    '<div class="title-actions">'+(saved?button(t('resume'),'resume','primary'):'')+
    button(t('new'),'new',saved?'':'primary')+button(t('help'),'help')+button(t('support'),'support')+'</div></section>'+
    '<div class="title-visual"><div class="title-world">'+mapMarkup()+'<span class="visual-caption">'+esc(t('place'))+'</span></div></div>'+
    '</main>'+foot()+'</div>';
}
function legacyPicker(){
  const sources=legacyOptions().filter(option=>option.slotId!==state.saveSlot);
  if(!sources.length)return '';
  return '<section class="onboarding-options"><h2 class="setup-origin-title">'+esc(t('legacy'))+'</h2><div class="legacy-options">'+
    '<button type="button" class="slot-card" data-do="legacy-pick" data-val="none" aria-pressed="'+(state.legacySlot===null)+'">'+
    esc(t('legacyNone'))+'</button>'+sources.map(({slotId,name,age,perk})=>
      '<button type="button" class="slot-card" data-do="legacy-pick" data-val="'+slotId+'" aria-pressed="'+(state.legacySlot===slotId)+'">'+
      '<strong>'+esc(name)+' · '+esc(t('age',{years:n(age)}))+'</strong><span>'+esc(loc(perk.title))+' · '+esc(loc(perk.description))+'</span></button>'
    ).join('')+'</div></section>';
}
function setupBudget(){
  const rate=difficulties.find(level=>level.id===state.difficulty)?.bills??1;
  const entry=careerCatalog.find(row=>row.id==='job-store');
  const market=economyFor(state.startBackground);
  return {living:startingLivingCosts(rate,state.startBackground),income:(Math.round(entry.wages[0]*market.wageRate)-Math.round(SHIFT_COMMUTE*market.commuteRate))*22};
}
function updateBackground(field){
  const draft=state.startDraft;
  const current=state.startBackground;
  state.startBackground=resolveBackground({
    provinceId:field==='provinceId'?draft.provinceId:current.provinceId,
    familyId:field==='familyId'?draft.familyId:current.familyId,
    workRegion:draft.workRegion,
  });
}
const genderLabel=gender=>t(gender==='female'?'characterFemale':'characterMale');
function genderPicker(selected,formId){
  return '<fieldset class="character-gender"><legend>'+esc(t('characterGender'))+'</legend><div>'+
    CHARACTER_GENDERS.map(gender=>'<label><input type="radio" name="gender" value="'+gender+'" form="'+formId+'" '+
      (gender===selected?'checked':'')+'><span>'+esc(genderLabel(gender))+'</span></label>').join('')+'</div></fieldset>';
}
function setupPage(){
  return '<div class="frame">'+header('',true)+'<main class="setup"><div class="setup-head"><div>'+
    '<div class="eyebrow">'+esc(t('slot',{number:state.saveSlot}))+' · '+esc(t('age',{years:n(state.startDraft.mode==='education'?15:STARTING_AGE)}))+'</div><h1>'+esc(t('setupTitle'))+'</h1></div>'+button(t('back'),'title')+'</div>'+
    setupStartBody(state.startDraft,lifeUi,state.startBackground)+button(t('startPractice'),'practice')+genderPicker(state.gender,'origin-form')+
    '<h2 class="setup-origin-title">'+esc(t('profileOrigin'))+'</h2><p class="inline-note origin-guide">'+esc(t('originGuide'))+'</p>'+
    '<div class="origin-grid">'+origins.map((origin,i)=>'<button class="origin" data-do="origin" data-val="'+i+'" aria-pressed="'+(i===state.origin)+'">'+
      avatarMarkup(i,true,state.gender)+'<div class="origin-info"><h2>'+esc(loc(origin.title))+'</h2><p>'+esc(loc(origin.description))+'</p>'+
      '<div class="origin-numbers">'+[['skill',origin.skill],['rep',origin.reputation],['energy',origin.energy],['happiness',origin.morale]]
        .map(([key,value])=>'<span>'+esc(t(key))+' '+n(value)+'</span>').join('')+'</div></div></button>').join('')+'</div>'+
    '<section class="difficulty-pick"><h2>'+esc(t('difficulty'))+'</h2><p class="inline-note">'+esc(t('lifeDifficulty'))+'</p>'+
    '<div class="difficulty-options">'+difficulties.map(level=>'<button type="button" class="difficulty-option" data-do="difficulty" data-val="'+level.id+
      '" aria-pressed="'+(level.id===state.difficulty)+'"><strong>'+esc(loc(level.title))+'</strong><small>'+esc(loc(level.description))+'</small></button>').join('')+'</div></section>'+
    (state.startDraft.mode==='basic'?lifeForm(state.finance,FINANCE_OPTIONS,lifeUi,setupBudget()):'')+legacyPicker()+
    '<div class="onboarding-options"><label for="skip-tutorial"><input id="skip-tutorial" type="checkbox" '+(state.skipTutorial?'checked':'')+'>'+
    '<span>'+esc(t('tutorialSkip'))+'</span></label></div>'+
    '<form id="origin-form" class="setup-footer"><label class="name-field" for="player-name"><span>'+esc(t('name'))+'</span>'+
    '<input id="player-name" maxlength="28" autocomplete="off" value="'+esc(state.name)+'" placeholder="'+esc(t('nameDefault'))+'"></label>'+
    '<button class="btn primary" type="submit">'+esc(t(state.startDraft.mode==='education'?'educationStart':'enter'))+'</button></form></main>'+foot()+'</div>';
}
function educationPage(){
  return '<div class="frame">'+header('',true)+'<main class="setup">'+educationPathBody(state.startDraft,state.startBackground,state.educationStage,lifeUi)+'</main>'+foot()+'</div>';
}
function avatarId(){
  const saved=state.sim.run.avatarId;
  if(['0','1','2'].includes(saved))return Number(saved);
  return Math.max(0,origins.findIndex(o=>o.id===state.sim.run.originId));
}
function meter(key,value,max){
  const percent=Math.round(Math.min(1,value/max)*100);
  return '<div class="meter"><div class="meter-head"><span>'+esc(t(key))+'</span><strong>'+n(value)+'</strong></div>'+
    '<div class="meter-fill" role="meter" aria-label="'+esc(t(key))+'" aria-valuenow="'+value+'" aria-valuemin="0" aria-valuemax="'+max+'"><span style="width:'+percent+'%"></span></div></div>';
}
function fatigueReadout(energy, compact=false){
  const fatigue=Math.min(100,Math.max(0,100-energy));
  const band=fatigue>=90?'high':fatigue>=50?'medium':'low';
  const status=t(fatigue>=90?'fatigueHigh':fatigue>=50?'fatigueMedium':'fatigueLow');
  const value=n(fatigue)+'/100';
  const label=t('fatigue')+' '+value+' · '+status;
  return '<span class="fatigue-indicator'+(compact?' compact':'')+'" data-band="'+band+'" role="meter" aria-label="'+
    esc(t('fatigue'))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+fatigue+'" aria-valuetext="'+esc(label)+'">'+
    '<span class="fatigue-number">'+esc(t('fatigue')+' '+value)+'</span>'+
    (compact?'':'<span class="fatigue-band">'+esc(status)+'</span><span class="fatigue-track" aria-hidden="true"><span style="width:'+fatigue+'%"></span></span>')+
    '</span>';
}
function profile(){
  const r=state.sim.run;
  return '<section class="profile">'+playerAvatarMarkup()+'<div><h2>'+esc(r.name)+achievementPinMarkup(r,lifeUi)+'</h2><small class="profile-age">'+
    esc(t('age',{years:n(state.sim.age)})+(r.gender?' · '+genderLabel(r.gender):''))+'</small><div class="profile-job">'+esc(state.sim.jobName(state.lang))+
    (r.businessLevel?' · '+esc(state.sim.businessName(state.lang)):'')+'</div>'+fatigueReadout(r.energy)+'</div><div class="meters">'+
    meter('energy',r.energy,100)+meter('happiness',r.morale,100)+meter('skill',r.skill,20)+meter('rep',r.reputation,20)+'</div></section>';
}
function availability(action){
  const r=state.sim.run;
  if(state.sim.saveState==='conflict')return t('saveConflict');
  if(!action.available) return action.requirements || t('unavailable');
  if(r.activity) return t('switchLater');
  return clock.canSchedule(r,actionMinutes(action.id,action.slotCost))?'':t('waitsForTime');
}
function actionCard(action){
  const tag=(delta,text)=>delta?'<span class="'+(delta>0?'gain':'loss')+'">'+(delta>0?'+':'−')+esc(text)+'</span>':'';
  const foodIcon=action.id==='gig-barista'?'coffee':action.id==='gig-catering'||action.id==='business-order'?'takeout':'';
  const duration=actionMinutes(action.id,action.slotCost);
  const reason=availability(action);
  const status=reason?(action.locked?' state-locked':' state-blocked'):'';
  return '<button class="action-card'+status+'" data-do="action" data-val="'+action.id+'" '+disabled(Boolean(reason))+
    (action.available?' data-duration="'+duration+'"':'')+'>'+
    '<div class="action-head"><strong>'+esc(action.title)+'</strong>'+
    (foodIcon?'<img class="action-icon" src="'+assetUrl('sprites/'+foodIcon+'.png')+'" alt="">':'')+'</div>'+
    '<div class="action-copy">'+esc(action.description)+'</div><div class="cost">'+
    (duration?'<span>'+esc(t('clockCost',{time:n(duration)}))+'</span>':'')+
    tag(action.energyDelta,t('energy')+' '+n(Math.abs(action.energyDelta)))+tag(action.cashDelta,cash(Math.abs(action.cashDelta)))+'</div>'+
    '<small class="locked" '+(reason?'':'hidden')+'>'+esc(reason)+'</small></button>';
}
function calendarText(calendar, key='calendar'){
  return t(key,{year:n(calendar.year),month:n(calendar.month),day:n(calendar.day)});
}
function readClock(minute){
  const value=360+minute;
  return String(Math.floor(value/60)%24).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
}
function clockStrip(r,sim){
  const slots=t('slotCount',{used:n(r.slot),total:n(sim.activitySlotLimit)});
  const pace=n(state.resumeSpeed)+'×';
  return '<div class="time-strip clock-strip play-clock"><div class="clock-main"><strong>'+esc(calendarText(sim.calendar))+'</strong>'+
    '<div class="clock-read">'+icon('clock')+'<b id="clock-time">'+readClock(r.clockMinute)+'</b></div></div>'+
    '<div class="clock-day-meter" aria-hidden="true"><span id="day-progress"></span></div>'+
    '<div class="clock-controls" role="group" aria-label="'+esc(t('clock'))+'">'+
      '<button type="button" data-do="clock-speed" data-val="0" id="clock-pause" aria-pressed="'+(state.speed===0)+'">'+
        esc(t(state.speed?'pause':'clockResume'))+'</button>'+
      '<button type="button" data-do="clock-menu" id="clock-rate" aria-haspopup="dialog" aria-label="'+
        esc(t('clockRateSelect',{rate:pace}))+'"><span>'+esc(pace)+'</span><span aria-hidden="true">▾</span></button>'+
      '<button type="button" data-do="slot-guide" class="clock-slots" title="'+esc(slots)+'" aria-label="'+esc(slots)+'">'+
        esc(n(r.slot)+'/'+n(sim.activitySlotLimit))+'</button></div>'+
    '<small id="clock-note">'+esc(sim.currentEvent?t('stoppedStory'):sim.period(state.lang))+'</small></div>';
}
function clockMenuBody(){
  return '<section class="category-panel"><p>'+esc(t('clockFastExplain'))+'</p>'+
    '<div class="clock-speed-grid">'+CLOCK_RATES.map(rate=>
      '<button type="button" class="btn'+(rate===state.resumeSpeed?' secondary':'')+
      '" data-do="clock-rate" data-val="'+rate+'" aria-pressed="'+(rate===state.resumeSpeed)+'">'+esc(n(rate)+'×')+'</button>').join('')+
    '</div><small>'+esc(t('clockFastEstimate'))+'</small></section>';
}
function slotGuideBody(){
  const sim=state.sim;
  const {limit,completed,nextAt,nextLimit}=sim.activitySlotProgress;
  return '<section class="category-panel"><article class="weather-panel"><strong>'+
    esc(t('slotCount',{used:n(sim.run.slot),total:n(limit)}))+'</strong><p>'+
    esc(nextAt===null?t('slotGuideFull'):t('slotGuideNext',{done:n(completed),need:n(nextAt),slots:n(nextLimit)}))+
    '</p></article><p>'+esc(t('slotGuideProgress'))+'</p><small>'+esc(t('slotGuideTime'))+'</small></section>';
}
function setClockSpeed(rate,{held=false}={}){
  if(rate!==0&&!CLOCK_RATES.includes(rate))return;
  state.speed=rate;
  state.clockHeld=held;
  if(rate&&rate!==state.resumeSpeed){
    state.resumeSpeed=rate;
    pref('clockRate',String(rate));
  }
  clock.resetSample();
  const pause=app.querySelector('#clock-pause');
  if(pause){
    pause.textContent=t(rate?'pause':'clockResume');
    pause.setAttribute('aria-pressed',String(rate===0));
  }
  const picker=app.querySelector('#clock-rate');
  if(picker){
    const pace=n(state.resumeSpeed)+'×';
    picker.firstElementChild.textContent=pace;
    picker.setAttribute('aria-label',t('clockRateSelect',{rate:pace}));
  }
}

function getTab(action){
  if(action.id.startsWith('gig-'))return 'Freelance';
  if(action.id.startsWith('shop-'))return 'Shop';
  return action.category;
}
function kpiPanel(kpi, preview = false){
  if(!kpi)return '';
  const {label,rank,current,target,promotionTarget,lastGain}=kpi;
  const progress=Math.round(Math.min(1,current/target)*100);
  const title=preview?t('kpiEntry',{rank:n(rank),target:n(target)}):t('kpiMonthly');
  const figure=preview?'':'<strong class="kpi-figure">'+n(current)+' / '+n(target)+'</strong>';
  const bar=preview?'':'<div class="kpi-progress" role="progressbar" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuenow="'+
    Math.min(current,target)+'" aria-valuemax="'+target+'"><span style="width:'+progress+'%"></span></div>';
  return '<aside class="kpi-panel '+(preview?'kpi-preview':'')+'"><div class="kpi-top"><strong>'+esc(title)+'</strong>'+figure+
    '</div><div>'+esc(label)+'</div>'+bar+
    (lastGain&&!preview?'<small>'+esc(t('kpiLatest',{gain:n(lastGain)}))+'</small>':'')+
    (!preview&&rank<3?'<small>'+esc(t('kpiPromotion'))+
      (promotionTarget!==target?' · '+esc(t('kpiPromotionTarget',{target:n(promotionTarget)})):'')+'</small>':'')+'</aside>';
}
function gearLabel(id){
  return t('gear'+id[0].toUpperCase()+id.slice(1));
}
function shopBody(actions){
  const inventory=state.sim.run.gear;
  const offerButton=(action,label)=>{
    if(!action)return '';
    const reason=availability(action);
    return '<div class="shop-offer"><button type="button" class="btn'+(reason?(action.locked?' state-locked':' state-blocked'):'')+
      '" data-do="action" data-val="'+action.id+'" '+disabled(Boolean(reason))+'>'+esc(t(label))+'</button>'+
      (reason?'<small>'+esc(reason)+'</small>':'')+'</div>';
  };
  return '<p class="inline-note">'+esc(t('shopHint'))+'</p><div class="popup-actions">'+
    Object.entries(HOUSEHOLD_GOODS).map(([id,item])=>{
      const pay=actions.find(action=>action.id==='shop-'+id);
      const credit=actions.find(action=>action.id==='shop-'+id+'-credit');
      return '<article class="weather-panel shop-product"><header><strong>'+esc(gearLabel(id))+'</strong>'+
        '<b>'+esc(cash(item.price))+'</b></header>'+
        (inventory.includes(id)?'<small>'+esc(t('shopOwned'))+' · '+n(deviceCondition(state.sim.run,id))+'%</small>':
          '<p>'+esc(pay?.description)+'</p><div class="shop-offers">'+offerButton(pay,'shopCash')+
          (item.cashOnly?'':offerButton(credit,'shopCard'))+'</div>')+'</article>';
    }).join('')+actions.filter(action=>action.id==='shop-phone'||action.id.startsWith('shop-service-')).map(actionCard).join('')+'</div>';
}
function categoryBody(){
  const sim=state.sim,r=sim.run,cat=state.category;
  const actions=sim.actions(state.lang).filter(action=>getTab(action)===cat&&!jobIds.has(action.id)&&!businessIds.has(action.id));
  const dir=cat==='Work'?'jobBoard':cat==='Business'?'businessBoard':'';
  const finances=sim.finances;
  const sub=cat==='Personal'? '<div class="popup-shortcuts">'+[
    ['Shop','Shop'],['Freelance','Freelance'],['Leisure','Leisure'],['wellness','wellness'],
  ].map(([label,command])=>command==='wellness'?button(t(label),command):button(t(label),'cat','','data-val="'+command+'"')).join('')+
    button(homeLifeLabel(lifeUi,'title'),'home-life')+
    button(t('sleepOvernight'),'sleep-overnight','secondary',disabled(!clock.canSleep(sim)))+'</div>':'';
  const locked=cat==='Work'&&!sim.job?'lockedShift':cat==='Business'&&!sim.business?'lockedOrders':'';
  const arcade=cat==='Personal'?button(t('arcade'),'arcade','secondary',
    disabled(Boolean(r.activity||sim.lifecyclePaused||sim.currentEvent||sim.healthStatus.symptomsPending))):'';

  const audit=cat==='Work'&&r.ethics.auditDay?'<p class="life-warning">'+
    esc(t('ethicsAuditStatus',{day:n(r.ethics.auditDay)}))+'</p>':'';
  return '<section class="category-panel">'+sub+arcade+audit+
    (dir?'<div class="catalog-open"><button class="btn secondary" data-do="'+dir+'"><strong>'+esc(t(dir))+'</strong><small>'+esc(t(dir+'Hint'))+'</small></button></div>':'')+
    (cat==='Work'?kpiPanel(sim.careerKpi(r.jobId,state.lang))+promotionEntry(sim.promotionView(state.lang),lifeUi)+
      attendancePanel(sim)+button(t('careerHistory'),'career-history')+button(t('startPractice'),'practice'):'')+
    (cat==='Business'?staffEntry(sim.staffView(),lifeUi):'')+
    (cat==='Work'||cat==='Business'?rivalEntry(sim.rivalView(cat==='Work'?'job':'business'),lifeUi):'')+
    (cat==='Finance'?'<div class="balance-line">'+esc(t('financeLine',{saved:cash(sim.savingsPayout),value:cash(r.fundValue),debt:cash(finances.totalDebt)}))+'</div>'+
      financePanel(finances,r.lineage?.parent,sim.monthlyForecast,lifeUi)+button(t('receipts'),'receipts'):'')+
    (locked?'<button type="button" class="action-card state-locked" disabled>'+esc(t(locked))+'</button>':'')+
    (cat==='Leisure'?'<p class="inline-note">'+esc(t('leisureHint'))+'</p>':'')+
    (cat==='Shop'?shopBody(actions):actions.length?'<div class="popup-actions">'+actions.map(actionCard).join('')+'</div>':'')+'</section>';
}
function attendancePanel(sim){
  const health=sim.healthStatus;
  const missed=sim.attendanceStatus?.misses??0;
  const notice=sim.job?(missed===2?HEALTH_NOTICES.written:missed===1?HEALTH_NOTICES.warning:null):
    health.lastDismissedDay&&sim.run.day-health.lastDismissedDay<=7?HEALTH_NOTICES.dismissed:null;
  const alert=notice?'<article class="life-warning"><strong>'+esc(loc(notice.title))+'</strong><p>'+esc(loc(notice.body))+'</p></article>':'';
  if(!sim.job||!sim.attendanceStatus)return alert;
  return alert+'<article class="weather-panel"><strong>'+esc(attendanceText(sim))+'</strong><p>'+
    esc(t('attendanceLeaveLeft',{count:n(sim.attendanceStatus.leaveRemaining)}))+'</p><small>'+esc(t('attendanceRules'))+'</small></article>';
}
function attendanceText(sim){
  const attendance=sim.attendanceStatus;
  if(!sim.job||!attendance)return '';
  const key=sim.run.shiftToday?'attendanceDone':sim.healthStatus.leaveApproved?'attendanceExcused':
    attendance.required?'attendanceDue':'attendanceOff';
  return t(key,{misses:n(attendance.misses)});
}
function healthText(sim){
  const health=sim.healthStatus;
  if(health.sickDays)return t('healthSick',{days:n(health.sickDays)});
  return t(health.strained?'healthStrain':'healthGood');
}
function wellnessBody(){
  const sim=state.sim,health=sim.healthStatus;
  const actions=sim.actions(state.lang).filter(row=>['health-rest','health-clinic','health-leave'].includes(row.id));
  return '<section class="category-panel">'+
    (health.symptomsPending?'<p class="life-warning">'+esc(t('healthAlertBody'))+'</p>':'')+
    metrics([[t('wellness'),healthText(sim)],[t('healthStrainValue'),n(health.strain)+' / 10']],lifeUi)+
    (health.sickDays?'<p class="inline-note">'+esc(t('healthRecovery'))+'</p>':'')+
    '<div class="popup-actions">'+actions.map(actionCard).join('')+'</div>'+
    (health.symptomsPending?button(t('healthAcknowledge'),'health-ack'):'')+'</section>';
}
function weatherDetails(sim){
  const {weather,blackout}=sim.conditions;
  const extra=weather==='storm'?8:weather==='rain'?4:0;
  return [
    extra?t('weatherExposure',{energy:n(extra),money:cash(extra*4)}):'',
    blackout?t(sim.run.gear.includes('backup')?'weatherPowerBackup':'weatherPower'):'',
    blackout&&sim.run.gear.includes('backup')?t('backupOnline'):'',
  ].filter(Boolean).join(' · ')||t('weatherClear');
}
function dashboardBody(){
  const sim=state.sim,r=sim.run,month=r.life.monthProgress;
  const forecast=sim.monthlyForecast;
  const wellbeing=sim.healthStatus;
  return '<section class="category-panel dashboard-panel">'+profile()+
    (r.background?'<p>'+esc(provinceName(r.background.provinceId,state.lang)+' → '+workRegionName(r.background,state.lang))+
      ' · '+esc(t('startFamily')+' '+loc(FAMILY_ODDS.find(row=>row.id===r.background.familyId)?.name))+'</p>':'')+
    (r.education?educationSummary(r.education,lifeUi):'')+
    (sim.job?payBreakdown(sim.payQuote(sim.job,r.workLevel)):'')+
    (!r.gender?button(t('chooseCharacterGender'),'character-gender'):'')+
    metrics([
      [t('cash'),cash(r.cash)],[t('reserve'),cash(sim.reserve)],[t('debt'),cash(sim.debt)],
      [t('forecastTotal'),cash(forecast.total)],[t('forecastCash'),cash(forecast.afterBills)],
      [t('monthIncome'),cash(month.income)],[t('monthExpenses'),cash(month.expenses)],
      [t('shifts'),n(month.shifts)],[t('gigs'),n(month.gigs)],[t('orders'),n(month.orders)],
      ...(wellbeing?[[t('wellness'),healthText(sim)]]:[]),
      ...(sim.job&&sim.attendanceStatus?[[t('scheduleStatus'),attendanceText(sim)]]:[]),
    ],lifeUi)+kpiPanel(sim.careerKpi(r.jobId,state.lang))+
    '<article class="weather-panel"><h3>'+esc(t('weatherEffects'))+'</h3><strong>'+esc(weatherLabel(sim))+'</strong>'+
    '<p>'+esc(weatherDetails(sim))+'</p></article>'+
    (r.gear.length?'<article class="weather-panel"><h3>'+esc(t('roomContents'))+'</h3><p>'+
      esc(r.gear.map(gearLabel).join(' · '))+'</p></article>':'')+
    '<div class="popup-shortcuts">'+button(t('Finance'),'cat','','data-val="Finance"')+
    (sim.lastMonthSummary?button(t('lastMonth'),'month-report'):'')+button(t('timeline'),'timeline')+
    button(t('achievementBook'),'goals')+'</div></section>';
}
function moreBody(){
  const sim=state.sim;
  return '<div class="popup-shortcuts">'+button(t('journal'),'journal')+button(t('achievementBook'),'goals')+
    button(t('monthPlans'),'month-plan','',disabled(Boolean(sim.run.activity||sim.currentEvent||sim.lifecyclePaused||sim.finances.warningDay)))+
    button(t('help'),'help')+button(t('support'),'support')+button(t('settings'),'settings')+'</div>';
}
function sceneOptions(sim){
  const run=sim.run;
  const pending=run.activity?.id;
  const meeting=!pending&&modal.open&&modal.dataset.view==='interview'?state.interviewId:null;
  const target=pending||meeting;
  let location=state.location;
  let sceneId;
  let level;
  if(jobIds.has(target)){location='job';sceneId=target;level=run.interviews[target]?.rank??state.interviewRank??1;}
  if(businessIds.has(target)){location='business';sceneId=target;level=1;}
  const conditions=sim.conditions??{};
  return {location,sceneId,level,hour:nowHour(run),weather:conditions.weather??'clear',blackout:Boolean(conditions.blackout)};
}
function sceneLabel(sim){
  const {location,sceneId}=sceneOptions(sim);
  if(sceneId){
    const row=careerCatalog.find(item=>item.id===sceneId)??businessCatalog.find(item=>item.id===sceneId);
    if(row)return loc(row.place??row.title)+' · '+t('level',{level:1});
  }
  if(location==='job'&&sim.run.jobId)return sim.jobName(state.lang)+' · '+t('level',{level:sim.run.workLevel});
  if(location==='business'&&sim.run.businessId)return sim.businessName(state.lang)+' · '+t('level',{level:sim.run.businessLevel});
  if(location==='room')return currentHomeLabel(sim.run,lifeUi);
  if(location==='hospital')return t(location);
  return t('district');
}
function weatherLabel(sim){
  const {weather,blackout}=sceneOptions(sim);
  return t(weather)+(blackout?' · '+t('blackout'):'');
}
function sceneButtons(){
  const r=state.sim.run;
  const scenes=[['home','atHome',true],['room','room',true],['job','atWork',Boolean(r.jobId)],
    ['business','atBusiness',Boolean(r.businessId)],['hospital','hospital',true]];
  return '<nav class="play-scenes location-buttons" aria-label="'+esc(t('places'))+'">'+scenes.map(([id,label,access])=>{
    const reasons=!access?t('lockedScene'):r.activity?t('switchLater'):'';
    const mode=!access?' state-locked':r.activity?' state-blocked':'';
    return '<button type="button" class="'+mode+'" data-do="location" data-val="'+id+'" aria-pressed="'+(state.location===id)+
      '" '+disabled(Boolean(reasons))+(reasons?' title="'+esc(reasons)+'"':'')+'>'+
      esc(id==='room'?currentHomeLabel(r,lifeUi):t(label))+'</button>';
  }).join('')+'</nav>';
}
function playPage(){
  const sim=state.sim,r=sim.run;
  const finances=sim.finances;
  const alert=finances.warningDay?t('defaultWarning',{day:n(finances.defaultDay)}):state.notice;
  const activity=r.activity;
  const choices=sim.actions(state.lang);
  const shift=choices.find(row=>row.id==='work-shift');
  const order=choices.find(row=>row.id==='business-order');
  const selected=state.location==='business'&&order?.available ? order : shift?.available ? shift : order;
  const action=selected&&!availability(selected)?selected:null;
  const active=activity&&choices.find(row=>row.id===activity.id);
  const turn=activity?'<div class="play-running"><strong>'+esc(active?.title??t('activityInProgress'))+'</strong><small>'+
    esc(t('activityFinishes',{time:readClock(activity.until)}))+'</small><div class="activity-progress"><span id="activity-progress"></span></div></div>'
    :action?button(action.title,'action','primary','data-val="'+action.id+'" data-quick-duration="'+actionMinutes(action.id,action.slotCost)+'"')
    :sim.currentEvent?button(t('storyOpen'),'story','primary')
    :sim.healthStatus.sickDays?button(t('wellness'),'wellness','primary')
    :!r.jobId&&!r.businessId?button(t('jobBoard'),'jobBoard','primary')
    :button(t('Personal'),'cat','secondary','data-val="Personal"');
  const dock=(label,command,value)=>'<button type="button" class="dock-button" data-do="'+command+'" '+(value?'data-val="'+value+'"':'')+
    '>'+icon(value??label)+'<span>'+esc(t(label))+'</span></button>';
  return '<div class="frame game-frame play-shell">'+
    '<header class="play-hud">'+clockStrip(r,sim)+'<div class="play-money">'+chip('cash',cash(r.cash))+
    (finances.totalDebt?chip('debt',cash(finances.totalDebt)):'')+'</div>'+
    '<button type="button" class="play-settings quiet-button" data-do="settings" aria-label="'+esc(t('settings'))+'">'+icon('settings')+'</button></header>'+
    '<main class="play-world map-card"><div class="map-viewport">'+mapMarkup(true)+'<div class="map-tags"><div class="map-tag"><span></span>'+
    '<b id="scene-title">'+esc(sceneLabel(sim))+'</b></div><button type="button" class="map-weather" id="weather-label" data-do="weather">'+
    esc(weatherLabel(sim))+'</button></div><div class="bubble" aria-live="polite" id="speech" '+(state.dialogue?'':'hidden')+'>'+state.dialogue+'</div>'+
    '<div class="save-alert" id="save-alert" role="status">'+saveAlertBody()+'</div>'+
    (alert?'<div class="play-notice" role="status" title="'+esc(alert)+'">'+esc(alert)+'</div>':'')+
    '<div class="map-hint"><small>'+esc(t('tap'))+'</small></div></div></main>'+sceneButtons()+
    '<div class="play-quick"><button class="play-player" data-do="dashboard">'+playerAvatarMarkup()+
    '<span><strong>'+esc(r.name)+achievementPinMarkup(r,lifeUi)+'</strong><span class="play-vitals">'+fatigueReadout(r.energy,true)+
    '</span></span></button><div class="play-turn">'+turn+'</div></div>'+
    '<nav class="play-dock" aria-label="'+esc(t('more'))+'">'+dockCategories.map(cat=>dock(cat,'cat',cat)).join('')+
    dock('dashboard','dashboard')+dock('more','more')+'</nav></div>';
}
function archivePage(){
  const sim=state.sim,ending=sim.ending,perk=legacyPerk(ending.id);
  return '<div class="frame">'+header('',true)+'<main class="archive-summary"><small>'+
    esc(t('archived'))+' · '+esc(sim.run.name)+' · '+esc(t('age',{years:n(sim.age)}))+'</small>'+
    '<h1>'+esc(loc(ending.title))+'</h1><p>'+esc(loc(ending.body))+'</p><p>'+
    esc(t('legacyPerk',{perk:loc(perk.title)}))+' · '+esc(loc(perk.description))+'</p><div class="archive-actions">'+
    button(t('legacyStart'),'new','primary')+button(t('journal'),'journal')+button(t('achievementBook'),'goals')+button(t('help'),'help')+button(t('home'),'title')+
    '</div></main>'+foot()+'</div>';
}
function lifeEndPage(){
  const sim=state.sim,r=sim.run, result=r.retirement;
  const loss=sim.lifeStage==='game-over';
  const jailed=result.reason==='fraud';
  const successor=sim.lifeStage==='succession-ready';
  const title=jailed?'ethicsOver':loss?'bankruptcyTitle':successor?'successorTitle':'retiredTitle';
  const ending=sim.ending;
  const allowance=retirementAllowance(result);
  return '<div class="frame">'+header('',true)+'<main class="archive-summary life-finale"><small>'+
    esc(t('generation',{number:n(r.lineage.generation)}))+' · '+esc(r.name)+'</small><h1>'+esc(t(title))+'</h1>'+
    '<p>'+esc(t('finishAge',{age:n(result.age)}))+'</p>'+
    (jailed?'<figure class="jail-panel"><div class="jail-cell">'+playerAvatarMarkup(true)+'</div>'+
      '<figcaption>'+esc(t('ethicsPrison'))+'</figcaption></figure><p>'+esc(t('ethicsJail'))+'</p>':
      loss?'<p>'+esc(t('bankruptcySummary'))+'</p>':ending?'<h2>'+esc(loc(ending.title))+'</h2><p>'+esc(loc(ending.body))+'</p>':'')+
    (successor?'<article class="opening-legacy"><h2>'+esc(loc(lifeStory.epilogue))+'</h2><p>'+esc(sceneLoc(lifeStory.epilogueBody))+'</p></article>':'')+
    retirementMetrics(result,lifeUi)+(!loss?'<p><strong>'+esc(t('familyAllowance'))+'</strong> '+
    esc(t('familyRemaining',{amount:cash(allowance),count:n(allowance?12:0)}))+'</p>':'')+
    (successor?'<p>'+esc(t('successorPrompt'))+'</p><form id="successor-form" class="life-plan-form"><label><span>'+esc(t('successorName'))+
      '</span><input name="successor" maxlength="28" required></label>'+genderPicker(r.gender||'male','successor-form')+
      '<button class="btn primary" type="submit">'+esc(t('successorConfirm'))+'</button></form>':'')+
    '<div class="archive-actions">'+(!loss&&!successor?button(t('epilogue'),'life-epilogue','primary'):'')+
    button(t('journal'),'journal')+button(t('timeline'),'timeline')+button(t('achievementBook'),'goals')+button(t(loss?'recoveryFromLoss':'home'),'title')+'</div>'+
    '</main>'+foot()+'</div>';
}
function lifeTimelineBody(){
  const family=state.sim?.run.lineage;
  const ancestors=family?.ancestors??[];
  return timelineBody(lifeUi,state.sim?.run.education?.startAge)+(ancestors.length?'<h3>'+esc(t('ancestors'))+'</h3><div class="life-history">'+ancestors.map(row=>
    '<div><span>'+esc(row.name)+'</span><strong>'+esc(t('scoreTitle'))+' '+n(row.score)+'/100</strong></div>').join('')+'</div>':'');
}
function careerHistoryBody(){
  const sim=state.sim;
  const history=sim.careerHistory?.()??[];
  return (sim.job?'<p><strong>'+esc(t('currentEmployment'))+'</strong> '+esc(loc(sim.job.place))+' · '+esc(sim.jobName(state.lang))+'</p>':'')+
    (history.length?'<div class="life-history">'+history.map(row=>{
      const career=careerCatalog.find(item=>item.id===row.jobId);
      return '<article><strong>'+esc(loc(career?.place))+'</strong><span>'+esc(loc(career?.titles[row.rank-1]))+' · '+
        esc(row.kpiPercent===null?t('careerUnreviewed'):t('careerPerformance',{percent:n(row.kpiPercent),months:n(row.reviewedMonths)}))+'</span></article>';
    }).join('')+'</div>':!sim.job?'<p>'+esc(t('empty'))+'</p>':'');
}
function drawAvatars(parent){
  parent.querySelectorAll('canvas[data-avatar]').forEach(c=>{
    let kind=c.dataset.avatar;
    if(/^\d$/.test(kind))kind=Number(kind);
    portrait(c,kind,c.hasAttribute('data-large'),castGeneration(),c.dataset.gender);
  });
}
function render(){
  const lang=state.lang;
  document.body.classList.toggle('playing-game',state.page==='play');
  document.documentElement.classList.toggle('playing-game',state.page==='play');
  document.documentElement.lang=lang==='zh'?'zh-CN':lang;
  document.title=t('title');
  const oldScroll=app.querySelector('.tab-items')?.scrollTop??0;
  const focused=document.activeElement?.dataset;
  const canReattach=state.world&&state.worldMode===state.page;
  if(state.world&&!canReattach){state.world.destroy();state.world=null;}
  app.innerHTML=({title:titlePage,setup:setupPage,education:educationPage,play:playPage,archive:archivePage,lifeEnd:lifeEndPage})[state.page]();
  const canvas=app.querySelector('#world');
  if(canvas){
    if(canReattach){
      state.world.canvas.setAttribute('aria-label',t('map'));
      canvas.replaceWith(state.world.canvas);
    }else{
      state.world=new World(canvas,{title:state.page!=='play',reduced:state.reduced,onTalk:talk});
      state.worldMode=state.page;
    }
    state.world.reduced=state.reduced;
    state.worldTick='';
    setWorld();
  }
  drawAvatars(app);
  if(state.keepScroll&&app.querySelector('.tab-items'))app.querySelector('.tab-items').scrollTop=oldScroll;
  if(focused?.do&&focused.val&&state.keepScroll){
    const target=Array.from(app.querySelectorAll('[data-do][data-val]')).find(e=>e.dataset.do===focused.do&&e.dataset.val===focused.val);
    target?.focus({preventScroll:true});
  }
  state.keepScroll=false;
  updateClockView();
  syncMusic();
  updateAchievementFeedback();
}
function setWorld(){
  if(!state.world)return;
  const sim=state.sim;
  if(!sim){state.world.set(null,0);return;}
  const options=sceneOptions(sim);
  const staffIds=sim.run.staffing.team.map(row=>row.id).join(',');
  const signature=[options.location,options.sceneId,options.level,Math.floor(options.hour*5),options.weather,options.blackout,sim.run.gear.join(','),staffIds,castGeneration()].join('|');
  if(signature===state.worldTick)return;
  state.worldTick=signature;
  state.world.set(sim.run,avatarId(),options);
}
function enterCurrent(){
  const r=state.sim.run;
  const stage=state.sim.lifeStage;
  state.page=stage==='archived'?'archive':['retired','succession-ready','game-over'].includes(stage)?'lifeEnd':'play';
  state.lastWarningDay=financeSummary(r).warningDay;
  state.category='Work';
  state.tutorialIndex=Number.isInteger(r.tutorialStep)?Math.min(Math.max(0,r.tutorialStep),TUTORIAL.length-1):0;
  state.lastSaveState=state.sim.saveState;
  const pending=r.activity;
  state.notice=pending?t('resumeActivity'):'';
  state.dialogue='';
  state.speed=state.resumeSpeed>=FAST_CLOCK_RATE?0:state.resumeSpeed;
  state.clockHeld=false;
  state.location=r.location;
  if(pending)state.location=actionLocation(pending.id);
  clock.resetSample();
  render();
  if(state.page!=='play')return;
  if(pending)state.world.action(pending.id,true,0,{duration:8500});
  if(!r.prologueSeen)show('prologue');
  else if(!presentLifeDecision()&&!r.tutorialSeen)show('tutorial');
}
function presentLifeDecision(){
  const sim=state.sim;
  if(!sim||state.page!=='play')return false;
  if(sim.lifeStage==='game-over'){close();enterCurrent();return true;}
  if(sim.pendingCourt){show('court');return true;}
  if(sim.pendingMotherLetter){show('mother-letter');return true;}
  if(sim.monthSummary){show('month-report');return true;}
  if(sim.relationshipDue){show('relationship');return true;}
  if(sim.lifeStage==='retirement-ready'){show('retire-ready');return true;}
  const event=sim.currentEvent;
  if(event){
    if(event.location&&event.location!==state.location){state.location=event.location;render();}
    show('story');return true;
  }
  if(sim.pendingWorkEthics){show('work-ethics');return true;}
  if(sim.pendingPetIllness){
    state.location='room';
    render();
    show('pet-illness');
    return true;
  }
  if(sim.healthStatus.symptomsPending){
    state.location='hospital';
    render();
    show('wellness');
    return true;
  }
  return false;
}
function actionLocation(id){
  if(id==='work-shift'||jobIds.has(id))return 'job';
  if(id.startsWith('business-'))return 'business';
  if(id==='health-clinic')return 'hospital';
  if(['rest','learn','health-rest'].includes(id))return 'room';
  return dailyActivity(id)?.location??'home';
}
function updateClockView(){
  if(state.page!=='play')return;
  const sim=state.sim,r=sim.run;
  const setText=(selector,value)=>{
    const node=app.querySelector(selector);
    if(node&&node.textContent!==value)node.textContent=value;
  };
  const paint=(selector,percent)=>{
    const node=app.querySelector(selector);
    if(node)node.style.width=percent+'%';
  };
  setText('#clock-time',readClock(r.clockMinute));
  setText('#weather-label',weatherLabel(sim));
  setText('#scene-title',sceneLabel(sim));
  paint('#day-progress',r.clockMinute/DAY_MINUTES*100);
  const quick=app.querySelector('[data-quick-duration]');
  if(quick){
    const blocked=!clock.canSchedule(r,Number(quick.dataset.quickDuration));
    quick.disabled=blocked;
    quick.classList.toggle('state-blocked',blocked);
    quick.title=blocked?t('waitsForTime'):'';
  }
  if(r.activity){
    paint('#activity-progress',activityProgress(r)*100);
  }
  for(const node of app.querySelectorAll('.action-card[data-duration]')){
    const duration=Number(node.dataset.duration);
    const locked=sim.saveState==='conflict'||!clock.canSchedule(r,duration);
    if(node.disabled===locked)continue;
    node.disabled=locked;
    const reason=node.querySelector('.locked');
    reason.hidden=!locked;
    reason.textContent=locked?t(sim.saveState==='conflict'?'saveConflict':r.activity?'switchLater':'waitsForTime'):'';
  }
  setWorld();
  syncMusic();
}
function saveAlertBody(){
  const status=state.sim?.saveState;
  if(status==='conflict')return '<strong>'+esc(t('saveConflict'))+'</strong><p>'+esc(t('saveConflictNote'))+'</p><div class="inline-buttons">'+
    button(t('saveReload'),'reload-save')+button(t('exportCurrent'),'export-run')+'</div>';
  if(status==='temporary')return '<p>'+esc(t('saveTemporary'))+'</p>'+button(t('exportCurrent'),'export-run');
  return '';
}
function refreshSaveAlert(){
  const status=state.sim?.saveState;
  if(status===state.lastSaveState)return;
  state.lastSaveState=status;
  const node=app.querySelector('#save-alert');
  if(node)node.innerHTML=saveAlertBody();
  if(state.page==='play')updateClockView();
}
function updateTime(){
  const now=performance.now();
  const sim=state.sim;
  const playing=state.page==='play';
  if(playing&&now-state.lastCheckpoint>=4000){
    state.lastCheckpoint=now;
    if(!modal.open&&document.visibilityState==='visible')sim.checkpoint();
    else sim.checkSave();
    refreshSaveAlert();
  }
  const active=playing&&!sim.lifecyclePaused&&sim.run.prologueSeen&&sim.saveState!=='conflict'&&!modal.open&&document.visibilityState==='visible';
  const beforeRank=sim?.run.workLevel;
  const changes=clock.sample(now,playing?sim:null,active?state.speed:0,state.lang);
  if(!playing)return;
  if(!changes.length){if(active&&state.speed)updateClockView();return;}
  applyClockChanges(changes,beforeRank);
}
function applyClockChanges(changes,beforeRank,dayLocation='home'){
  const sim=state.sim;
  state.keepScroll=true;
  if(state.speed>=FAST_CLOCK_RATE&&changes.some(change=>change.kind==='activity'))setClockSpeed(0,{held:true});
  for(const change of changes){
    if(change.kind==='activity'){
      state.notice=change.result.message;
    }else if(change.kind==='day'){
      state.notice=change.result.message;
      state.dialogue='';
      state.location=dayLocation;
      sim.run.location=dayLocation;
      sim.checkpoint();
    }else if(change.result.message){
      state.notice=change.result.message;
    }
  }
  if(sim.currentEvent)state.location=sim.currentEvent.location??'home';
  const warningDay=financeSummary(sim.run).warningDay;
  if(warningDay&&state.lastWarningDay!==warningDay){
    setClockSpeed(0);
    state.category='Finance';
    sound('warning');
  }
  state.lastWarningDay=warningDay;
  render();
  const delivery=changes.find(change=>change.kind==='activity'&&change.id.startsWith('gig-')&&change.result.ok);
  if(delivery&&!modal.open&&!sim.currentEvent&&!sim.lifecyclePaused){
    state.freelanceResult=delivery.result.message;show('freelance-done');
  }
  for(const change of changes){
    if(change.kind==='activity'){
      state.world.respond(null,change.cashDelta);
      const promoted=change.id==='work-shift'&&sim.run.workLevel>beforeRank||change.id==='business-upgrade';
      const hired=jobIds.has(change.id);
      sound(!change.result.ok?'warning':promoted?'promotion':hired?'hire':'success');
    }else if(change.kind==='day'){
      state.world.next();
      sound(change.result.monthRolled?'month':'day');
    }
  }
  if(presentLifeDecision())return;
  if(changes.some(change=>change.result.healthDistress==='attendance')){
    setClockSpeed(0);
    state.category='Work';
    show('category');
  }else if(changes.some(change=>change.result.staffDistress)){
    setClockSpeed(0);
    state.staffNotice=staffLabel(lifeUi,'renewalPaused');
    show('staff');
  }
}
addEventListener('storage',event=>{
  if(state.sim&&(event.key===null||event.key.startsWith('bang-rak-life-pixel-run'))){
    state.sim.checkSave();
    refreshSaveAlert();
  }
});
const effectFiles={success:.22,click:.38,warning:.30,day:.40};
const effects={};
function sound(name){
  if(!state.sound||document.visibilityState==='hidden'||sceneAudio.play(name))return;
  const file=Object.hasOwn(effectFiles,name)?name:'success';
  const audio=effects[file]??new Audio(assetUrl('sfx/'+file+'.wav'));
  effects[file]=audio;
  audio.volume=effectFiles[file];
  audio.currentTime=0;
  audio.play().catch(()=>{});
}
function syncMusic(retryMedia=false){
  const visible=document.visibilityState!=='hidden';
  const scene=state.page==='play'&&state.sim?sceneOptions(state.sim):null;
  sceneAudio.sync(scene?.location??'title',{
    music:state.music,
    sound:state.sound,
    visible,
    blackout:scene?.blackout,
  },retryMedia);
  if(scene&&visible&&state.sound)weatherAudio.update(scene.weather,scene.blackout,true,scene.location!=='home');
  else weatherAudio.update('clear',false,false);
}
document.addEventListener('visibilitychange',()=>{
  clock.resetSample();
  if(document.visibilityState==='hidden')state.sim?.checkpoint();
  syncMusic(true);
});
addEventListener('pagehide',()=>state.sim?.checkpoint());
function startSound(){
  if(state.sound||state.music)sceneAudio.unlock();
  if(state.sound)weatherAudio.start(sceneAudio.context);
  syncMusic(true);
}
document.addEventListener('click',startSound,{capture:true});
document.addEventListener('keydown',startSound,{capture:true});

let clearSpeech;
const talkIndices={};
function talk(kind){
  const event=state.sim?.currentEvent;
  if(event?.npc===kind){show('story');return;}
  const candidate=kind.startsWith('staff-')?staffCandidate(kind.slice(6)):null;
  const lines=candidate?[candidate.reply]:barks[kind];
  if(!lines)return;
  const index=talkIndices[kind]??0;
  talkIndices[kind]=index+1;
  const resident=districtResident(castGeneration(),kind);
  state.dialogue='<strong>'+esc(loc(candidate?.name??resident?.name) || t(kind))+'</strong> '+esc(sceneLoc(lines[index%lines.length]));
  const speech=app.querySelector('#speech');
  if(speech){speech.innerHTML=state.dialogue;speech.hidden=false;}
  clearTimeout(clearSpeech);
  clearSpeech=setTimeout(()=>{
    state.dialogue='';
    const bubble=app.querySelector('#speech');
    if(bubble)bubble.hidden=true;
  },5200);
}
function settingsBody(){
  const keyToggle=(key,checked)=>'<label class="setting">'+esc(t(key))+' <input type="checkbox" data-setting="'+key+'" '+(checked?'checked':'')+'></label>';
  return '<div class="setting"><span>'+esc(t('language'))+'</span>'+languageButtons()+'</div>'+
    keyToggle('music',state.music)+keyToggle('sound',state.sound)+keyToggle('motion',state.reduced)+
    '<p class="inline-note">'+esc(t('saved'))+'</p><div class="inline-buttons">'+button(t('export'),'export','',disabled(!listSlots().some(slot=>slot.run)))+
    button(t('import'),'import')+(state.page!=='title'?button(t('home'),'title'):'')+
    (nativeAndroid?button(t('privacy'),'privacy'):'')+'</div>'+
    '<input hidden type="file" id="save-import" accept=".json,application/json">';
}
function storyBody(){
  const event=state.sim?.currentEvent;
  if(!event)return '';
  const statKeys=[['cash','cash'],['energy','energy'],['morale','morale'],['skill','skill'],['reputation','rep']];
  return '<article class="npc-lead">'+avatarMarkup(event.npc)+'<div><strong>'+esc(sceneLoc(event.speaker))+'</strong><p>'+esc(sceneLoc(event.body))+'</p></div></article>'+
    '<div class="dialog-actions">'+event.choices.map((choice,i)=>{
      const need=state.sim.choiceRequirement(i,state.lang);
      const bonus=statKeys.filter(([key])=>choice[key]).map(([key,label])=>{
        const value=choice[key];
        return t(label)+' '+(value<0?'−':'+')+(key==='cash'?cash(Math.abs(value)):n(Math.abs(value)));
      }).join(' · ');
      return '<button type="button" class="choice" data-do="choice" data-val="'+i+'" '+disabled(Boolean(need))+'><strong>'+esc(sceneLoc(choice.title))+'</strong>'+
        (event.growth?'':'<small>'+esc(sceneLoc(choice.detail))+'</small>')+(bonus?'<small>'+esc(bonus)+'</small>':'')+
        (need?'<small class="locked">'+esc(need)+'</small>':'')+'</button>';
    }).join('')+'</div>';
}
function journalBody(){
  const entries=state.sim?.journal(state.lang).slice().reverse()??[];
  return entries.length?entries.map(row=>'<article class="log-entry"><time>'+esc(calendarText(calendarFor(row.day),'dateJournal'))+'</time><strong>'+esc(row.title)+
    '</strong><p>'+esc(row.body)+'</p></article>').join(''):'<p>'+esc(t('empty'))+'</p>';
}
const displayedAchievements=new WeakMap();
let achievementToastTimeout;
function updateAchievementFeedback(){
  const sim=state.sim;
  if(!sim||!['play','archive','lifeEnd'].includes(state.page)){
    document.getElementById('achievement-toast')?.remove();
    return;
  }
  const current=Object.keys(sim.run.achievements.earned);
  const previous=displayedAchievements.get(sim);
  displayedAchievements.set(sim,new Set(current));
  if(!previous)return;
  const recent=current.filter(id=>!previous.has(id));
  if(!recent.length)return;
  const entry=achievementStatus(sim.run).find(row=>row.id===recent[0]);
  let toast=document.getElementById('achievement-toast');
  if(!toast){
    toast=document.createElement('div');
    toast.id='achievement-toast';
    toast.setAttribute('role','status');
    document.body.append(toast);
  }
  toast.textContent=t('achievementUnlocked',{name:loc(entry.title)})+
    (recent.length>1?' · '+t('achievementMore',{count:n(recent.length-1)}):'');
  clearTimeout(achievementToastTimeout);
  achievementToastTimeout=setTimeout(()=>toast.remove(),4000);
  queueMicrotask(()=>sound('achievement'));
}
const creditSources=[
  ['Interface Sounds · Kenney','https://kenney.nl/assets/interface-sounds'],
  ['Forget Me Not · Kistol','https://opengameart.org/content/forget-me-not'],
  ['Street Ambience, Bangkok · marc.om','https://freesound.org/people/marc.om/sounds/804846/'],
  ['Pixel Raven · tbbk','https://opengameart.org/content/pixel-raven'],
  ['Urban Landscape · Luis Zuno (Ansimuz)','https://opengameart.org/content/urban-landscape'],
  ['32px Food Items · Airos / OpenClipArt','https://opengameart.org/content/32px-food-items'],
  ['Prompt · Cadson Demak','https://fonts.google.com/specimen/Prompt/about'],
  ['Silkscreen · Jason Kottke','https://fonts.google.com/specimen/Silkscreen/about']
];
function creditsBody(){
  return '<p>'+esc(t('assetCredits'))+'</p><p>'+esc(t('audioCredits'))+'</p><p>'+esc(t('fonts'))+'</p><h3>'+esc(t('creditLinks'))+'</h3>'+
    '<ul class="credits-links">'+creditSources.map(([label,url])=>'<li><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+esc(label)+'</a></li>').join('')+'</ul>';
}
function slotsBody(view){
  const command={saveNew:'slot-new',saveLoad:'slot-load',saveExport:'slot-export',saveImport:'slot-import'}[view];
  const mustExist=view==='saveLoad'||view==='saveExport';
  return '<div class="slot-list">'+listSlots().map(({id,run,occupied,archived})=>{
    const date=run?calendarFor(run.day,run.education?.startAge):null;
    const difficulty=run&&difficulties.find(level=>level.id===run.difficultyId);
    return '<button class="slot-card" type="button" data-do="'+command+'" data-val="'+id+'" '+disabled(mustExist&&!run)+'><div class="slot-meta"><span>'+
      esc(t('slot',{number:id}))+'</span>'+(state.sim&&state.saveSlot===id?'<span>'+esc(t('activeSlot'))+'</span>':'')+'</div>'+
      '<strong>'+esc(run?.name??t(occupied?'corruptSlot':'emptySlot'))+'</strong>'+(run?'<span>'+esc(calendarText(date))+
      ' · '+esc(t('age',{years:n(date.age)}))+' · '+cash(run.cash)+(archived?' · '+esc(t('archived')):'')+(difficulty?' · '+esc(loc(difficulty.title)):'')+'</span>':'')+'</button>';
  }).join('')+'</div>';
}
function degreePremium(pay){
  return pay.percent?t(pay.related?'roleRelated':'roleOther',{percent:n(pay.percent)}):'';
}
function payBreakdown(pay){
  return '<div class="role-pay"><strong>'+esc(t('roleMonth',{money:cash(pay.monthlyGross)}))+
    '</strong><small>'+esc(t('rolePay',{gross:cash(pay.gross),cost:cash(pay.commute),net:cash(pay.net)}))+'</small>'+
    (pay.percent?'<small>'+esc(degreePremium(pay))+'</small>':'')+'</div>';
}
function rankPanel(view,row){
  const pay=view.pay;
  if(!pay)return '';
  const level=rank=>t('level',{level:n(rank)})+' · '+loc(row.titles[rank-1]);
  if(view.state==='in-progress')return '<p class="inline-note">'+esc(level(view.rank))+'</p>';
  const selector=view.canSelectRank?'<div class="role-options" role="group" aria-label="'+esc(t('roleChoices'))+'">'+
    [1,2].map(rank=>{
      const quote=state.sim.payQuote(row,rank);
      return '<button type="button" class="btn '+(rank===view.rank?'primary':'secondary')+
        '" data-do="interview-rank" data-val="'+rank+'" aria-pressed="'+(rank===view.rank)+'" '+
        disabled(rank===2&&!pay.seniorEligible)+'><small>'+esc(t('level',{level:n(rank)}))+
        '</small><strong>'+esc(loc(row.titles[rank-1]))+'</strong><small>'+esc(t('salaryNet',{money:cash(quote.net)}))+
        '</small></button>';
    }).join('')+'</div>':'<strong>'+esc(level(view.rank))+'</strong>';
  const lock=view.canSelectRank&&!pay.seniorEligible?'<small class="role-lock">'+
    esc(t(pay.requiredShifts?'roleNeeds':'roleSkill',{skill:n(pay.requiredSkill),shifts:n(pay.requiredShifts),currentSkill:n(state.sim.run.skill),done:n(state.sim.run.shifts)}))+'</small>':'';
  return selector+lock+payBreakdown(pay)+(view.canSelectRank?'<small>'+esc(t('rolePass',{
    score:n(view.nextPassScore),max:n(view.scoreMax)}))+'</small>':'');
}
function catalogBody(view){
  const isJob=view==='jobBoard',sim=state.sim;
  const current=isJob?sim.run.jobId:sim.run.businessId;
  const level=isJob?sim.run.workLevel:sim.run.businessLevel;
  return '<p class="inline-note">'+esc(t(view+'Hint'))+'</p><div class="dialog-actions catalog-list">'+(isJob?careerCatalog:businessCatalog).map(row=>{
    if(row.id===current)return '<div class="catalog-current"><strong>'+esc(loc(row.place??row.title))+'</strong><small>'+esc(t(isJob?'currentJob':'currentBusiness'))+
      ' · '+esc(t('level',{level}))+'</small><small>'+esc(loc(row.titles[level-1]))+'</small>'+(isJob?'<small>'+esc(t('salaryNet',{money:cash(sim.payQuote(row,level).net)}))+'</small>':'')+'</div>';
    const interview=sim.interviewView(row.id,state.lang);
    const kpi=isJob?sim.careerKpi(row.id,state.lang):null;
    const status=interview?.state;
    const label=status==='in-progress'?'interviewResume':status==='passed'?'interviewPass':status==='failed'?'interviewFail':'interviewOpen';
    return '<button type="button" class="catalog-card" data-do="interview" data-val="'+row.id+'"><strong>'+esc(loc(row.place??row.title))+
      '</strong>'+(isJob?'<span class="catalog-role">'+esc(t('level',{level:n(interview.rank)}))+' · '+esc(interview.title)+'</span>'+
      '<span class="catalog-salary">'+esc(t('salaryNet',{money:cash(interview.pay.net)}))+'</span>'+
      (interview.pay.percent?'<small>'+esc(degreePremium(interview.pay))+'</small>':''):
      '<span class="catalog-role">'+esc(t('interviewInvestment',{money:cash(row.cost)}))+' · '+
      esc(t('operatingFloat',{money:cash(businessCapitalTarget(row.cost,row,1,sim.difficulty.bills))}))+'</span>'+
      '<span>'+esc(t('overheadWeekly',{money:cash(businessWeeklyOverhead(row,1,sim.difficulty.bills))}))+' · '+
      esc(t('startupMargin',{money:cash(businessOrderQuote(row,{level:1,reputation:sim.run.reputation}).net)}))+'</span>')+
      (kpi?'<span class="catalog-kpi">'+esc(t('kpiList',{label:kpi.label}))+'</span>':'')+
      '<span class="catalog-state '+(status==='failed'?'waiting':'')+'">'+esc(t(label))+'</span></button>';
  }).join('')+'</div>';
}
function interviewPanel(view){
  const isJob=jobIds.has(view.id);
  const collection=isJob?careerCatalog:businessCatalog;
  const row=collection.find(item=>item.id===view.id);
  const portraits=['supervisor','coworker','specialist','apprentice'];
  const avatar=avatarMarkup(view.id==='business-agency'?'designer':portraits[collection.indexOf(row)%portraits.length]);
  const action=state.sim.actions(state.lang).find(item=>item.id===view.id);
  const day=view.retryAt;
  const retry=day>state.sim.calendar.totalDay;
  const retryDate=retry?calendarText(calendarFor(day)):'';
  return interviewMarkup(view,{
    t,esc,n,cash,button,avatar, location:loc(row.place??row.title), back:isJob?'jobBoard':'businessBoard',
    retryDate, action, reason:action?availability(action):view.blockedReason||t('unavailable'),
    duration:action?actionMinutes(action.id,action.slotCost):0, message:state.interviewMessage,
    offer:isJob?rankPanel(view,row):'',
    kpi:isJob?kpiPanel(state.sim.careerKpi(view.id,state.lang,true,view.rank),true):''
  });
}
function recapBody(){
  const sim=state.sim,ending=sim?.ending;
  if(!ending)return '';
  return '<h3>'+esc(loc(ending.title))+'</h3><p class="recap-copy">'+esc(loc(ending.body))+'</p>'+
    '<p>'+esc(t('age',{years:n(sim.age)}))+' · '+esc(t('reserve'))+' '+cash(sim.reserve)+'</p>'+
    '<div class="archive-actions">'+button(t('continueLife'),'recap-continue','primary')+button(t('home'),'title')+
    button(t('archive'),'archive-ask','',sim.run.activity?'disabled':'')+'</div>'+
    (sim.run.activity?'<p class="inline-note">'+esc(t('archiveBusy'))+'</p>':'');
}
function prologueBody(){
  const r=state.sim.run,scene=PROLOGUES[r.originId];
  const legacy=r.legacy&&sceneLoc(LEGACY_NOTES[r.legacy.endingId]).replace('{name}',r.legacy.sourceName);
  const parent=r.lineage?.parent;
  return '<section class="opening-text"><div class="interview-head">'+playerAvatarMarkup()+'<div><strong>'+esc(r.name)+
    '</strong><small>'+esc(t('age',{years:n(state.sim.age)}))+'</small></div></div>'+
    '<h3>'+esc(loc(parent?lifeStory.successor:scene.title))+'</h3><p>'+
    esc(parent?loc(lifeStory.successorBody).replace('{parent}',()=>parent.name):sceneLoc(scene.body)
      .replace('{funds}',cash(r.cash)).replace('{rent}',cash(state.sim.finances.monthlyRent)))+'</p>'+
    (legacy?'<p class="opening-legacy">'+esc(legacy)+'</p>':'')+
    (parent?'<p class="opening-legacy">'+esc(parent.name)+' · '+esc(t('familyRemaining',{amount:cash(parent.allowance),count:n(parent.remainingPayments)}))+'</p>':'')+
    '<div class="guided-actions">'+button(t('beginStory',{neighbor:loc(districtResident(castGeneration(),'aunt').name)}),'begin-story','primary')+button(t('home'),'title')+'</div></section>';
}
function helpBody(){
  const current=HELP.find(topic=>topic.id===state.helpId)??HELP[0];
  return '<div class="help-tabs" role="group" aria-label="'+esc(t('helpTopics'))+'">'+HELP.map(topic=>
    '<button type="button" data-do="help-topic" data-val="'+esc(topic.id)+'" aria-pressed="'+(topic.id===current.id)+'">'+
    esc(loc(topic.title))+'</button>').join('')+'</div>'+
    current.sections.map(section=>'<section class="help-section"><h3>'+esc(loc(section.title))+'</h3><p>'+
      esc(loc(section.body))+'</p></section>').join('')+
    (state.page==='play'?'<div class="guided-actions">'+button(t('tutorialReplay'),'replay-tutorial')+'</div>':'');
}
function tutorialBody(){
  const step=TUTORIAL[state.tutorialIndex];
  const final=state.tutorialIndex===TUTORIAL.length-1;
  return '<section class="guided-panel"><div class="guided-status">'+esc(t('tutorialStep',{step:n(state.tutorialIndex+1),total:n(TUTORIAL.length)}))+
    '</div><div class="guided-progress" aria-hidden="true"><span style="width:'+((state.tutorialIndex+1)/TUTORIAL.length*100)+'%"></span></div>'+
    '<h3>'+esc(loc(step.title))+'</h3><p>'+esc(loc(step.body))+'</p>'+
    '<div class="guided-actions">'+
    (state.tutorialIndex?button(t('tutorialBack'),'tutorial-prev'):'')+
    button(t(final?'tutorialDone':'tutorialNext'),final?'tutorial-done':'tutorial-next','primary')+
    (final?'':button(t('tutorialSkip'),'tutorial-done'))+'</div></section>';
}
function changeTutorialStep(index){
  state.tutorialIndex=Math.max(0,Math.min(TUTORIAL.length-1,index));
  if(!state.sim.run.tutorialSeen&&!state.sim.run.finished){
    state.sim.run.tutorialStep=state.tutorialIndex;
    state.sim.checkpoint();
  }
  show('tutorial');
}
function finishTutorial(){
  if(state.sim.completeTutorial()){
    pref('tutorialComplete','on');
    close();
  }else show('save-health');
}
function supportBody(){
  const qr=esc(assetUrl('support-qr.jpg'));
  return '<section class="support-panel"><p>'+esc(t('supportIntro'))+'</p>'+
    '<img class="support-qr" src="'+qr+'" alt="'+esc(t('supportQr'))+'" width="885" height="1200">'+
    '<p>'+esc(t('supportSteps'))+'</p>'+
    '<a class="btn secondary" href="'+qr+'" download="Bang-Rak-Days-PromptPay.jpg">'+esc(t('supportSave'))+'</a></section>';
}
function show(view){
  let title=t(view),body='';
  if(view==='freelance-done'){
    title=t('freelanceDone');
    body='<div class="freelance-delivery" aria-hidden="true">'+icon('Freelance')+'</div><p>'+esc(state.freelanceResult)+'</p>';
  }
  if(view==='receipts'){
    const life=state.sim.run.life;
    const rows=[life.monthProgress,...life.monthHistory.slice(-11).reverse()];
    body=rows.map((row,index)=>'<details '+(index===0?'open':'')+'><summary>'+esc(index===0?t('monthIncome'):t('yearMonth',{year:n(row.year),month:n(row.month)})||loc(['ปี ','Year ','第 '])+n(row.year)+' · '+n(row.month))+'</summary>'+
      metrics([
        [loc(['เงินเดือนรวม','Gross pay','工资总额']),cash(row.payroll)],
        [loc(['ค่าเดินทางไปทำงาน','Commute costs','通勤费']),cash(row.commute)],
        [loc(['รายรับธุรกิจ','Business receipts','营业收入']),cash(row.businessReceipts)],
        [loc(['ต้นทุนธุรกิจ','Business expenses','营业成本']),cash(row.businessCosts)],
        [loc(['รายรับฟรีแลนซ์','Freelance receipts','自由职业收入']),cash(row.freelanceReceipts)],
        [loc(['ต้นทุนฟรีแลนซ์','Freelance expenses','自由职业成本']),cash(row.freelanceCosts)],
        [t('monthIncome'),cash(row.income)],[t('monthExpenses'),cash(row.expenses)],
      ])+'</details>').join('');
  }
  if(view==='settings')body=settingsBody();
  if(view==='privacy'){
    body='<iframe class="privacy-frame" title="'+esc(title)+'" src="./privacy.html#'+state.lang+'"></iframe>'+
      '<div class="inline-buttons">'+button(t('back'),'settings')+'</div>';
  }
  if(view==='help')body=helpBody()+button(t('startPractice'),'practice');
  if(view==='practice'){title=t('startPracticeTitle');body=interviewPracticeBody(state.practice,lifeUi);}
  if(view==='support')body=supportBody();
  if(view==='category'){title=t(state.category);body=categoryBody();}
  if(view==='sleep-overnight'){
    const sim=state.sim;
    if(!clock.canSleep(sim))return;
    const health=sim.healthStatus;
    const shiftPending=health.onDutyToday&&!sim.run.shiftToday&&!health.leaveApproved;
    title=t('sleepOvernight');
    body='<p>'+esc(t('sleepOvernightBody'))+'</p>'+
      (shiftPending?'<p class="life-warning">'+esc(t('sleepOvernightAttendance'))+'</p>':'')+
      '<div class="dialog-actions">'+button(title,'sleep-overnight-confirm')+
      button(t('cancel'),'close','secondary')+'</div>';
  }
  if(view==='promotion'){
    title=loc(promotionText.title);
    body=promotionBody(state.sim?.promotionView(state.lang),state.promotionNotice,lifeUi);
  }
  if(view==='business-investment'){
    title=loc(investmentText.title);
    body=investmentBody(state.sim?.businessInvestment(state.lang),lifeUi);
  }
  if(view==='rival-market'){
    title=rivalLabel(lifeUi,state.rivalKind==='job'?'employer':'venture');
    body=rivalBody(state.sim?.rivalView(state.rivalKind),state.rivalNotice,lifeUi);
  }
  if(view==='dashboard')body=dashboardBody();
  if(view==='character-gender'){
    if(!state.sim||state.sim.run.gender)return;
    title=t('chooseCharacterGender');
    body='<form id="character-gender-form">'+genderPicker('male','character-gender-form')+
      '<button class="btn primary" type="submit">'+esc(t('saveCharacterGender'))+'</button></form>';
  }
  if(view==='more')body=moreBody();
  if(view==='clock-menu'){title=t('clockRateTitle');body=clockMenuBody();}
  if(view==='slot-guide'){title=t('slotGuideTitle');body=slotGuideBody();}
  if(view==='home-life'||view==='pet-illness'){
    const sim=state.sim;
    if(!sim)return;
    if(view==='pet-illness'&&!sim.pendingPetIllness)return;
    const house=sim.homeView();
    const date=day=>t('dateJournal',calendarFor(day));
    title=view==='home-life'?homeLifeLabel(lifeUi,'title'):homeLifeLabel(lifeUi,'illnessTitle',{name:house.state.pet.name});
    body=view==='home-life'?homeLifeBody(house,date,state.homeNotice,lifeUi,state.petDraft):petIllnessBody(house,lifeUi);
  }
  if(view==='wellness'){
    title=t(state.sim.healthStatus.symptomsPending?'healthAlertTitle':'wellness');
    body=wellnessBody();
  }
  if(view==='weather'){
    title=t('weatherEffects');
    body='<article class="weather-panel"><strong>'+esc(weatherLabel(state.sim))+'</strong><p>'+esc(weatherDetails(state.sim))+'</p></article>';
  }
  if(view==='staff'||view==='staff-interview'){
    const sim=state.sim;
    if(!sim)return;
    const team=sim.staffView(state.staffId);
    const dateLabel=day=>{const date=calendarFor(day);return t('dateJournal',{year:n(date.year),month:n(date.month),day:n(date.day)});};
    title=view==='staff-interview'&&team.selected
      ?staffLabel(lifeUi,'interviewTitle',{name:loc(team.selected.profile.name)}):staffLabel(lifeUi,'title');
    body=view==='staff-interview'
      ?staffInterview(team,sim.run.businessId,state.staffNotice,lifeUi)
      :staffBody(team,sim.run.businessId,dateLabel,state.staffNotice,lifeUi);
  }
  if(view==='work-ethics'){
    if(!state.sim.pendingWorkEthics)return;
    title=t('ethicsOfferTitle');
    body='<article class="guided-panel"><p>'+esc(t('ethicsOffer'))+'</p><div class="guided-actions">'+
      button(t('ethicsDecline'),'ethics-answer','primary','data-val="refuse"')+
      button(t('ethicsTake'),'ethics-answer','','data-val="take"')+'</div></article>';
  }
  if(view==='court'){
    if(!state.sim.pendingCourt)return;
    title=t('ethicsCourt');
    body='<article class="guided-panel"><p>'+esc(t('ethicsCourtBody'))+'</p>'+
      button(t('ethicsVerdict'),'court-ack','primary')+'</article>';
  }
  if(view==='arcade')body=arcadeBody(arcadeBoard(state.sim.run),lifeUi);
  if(view==='mother-letter'){
    const offer=state.sim.pendingMotherLetter;
    if(!offer)return;
    title=loc(motherText.title);
    const words=(entry,values={})=>loc(entry).replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
    body='<article class="guided-panel family-letter"><strong>'+esc(loc(motherText[offer.cause]))+'</strong>'+
      '<p>'+esc(loc(motherText.body))+'</p><small>'+esc(loc(motherText.note))+'</small>'+
      '<div class="weather-panel"><strong>'+esc(words(motherText.offer,{money:cash(offer.aid)}))+'</strong>'+
      '<span>'+esc(words(motherText.applied,{paid:cash(offer.paid),cash:cash(offer.pocket)}))+'</span></div>'+
      button(loc(motherText.accept),'mother-accept','primary')+'</article>';
  }
  if(view==='tutorial')body=tutorialBody();
  if(view==='prologue'){title=t('opening');body=prologueBody();}
  if(view==='save-health'){title=t('saveConflict');body=saveAlertBody();}
  if(view==='archive-confirm'){
    title=t('archiveConfirm');
    body='<p>'+esc(t('archiveExplain'))+'</p><div class="archive-actions">'+
      button(t('archive'),'archive-life','primary')+button(t('cancel'),'recap')+'</div>';
  }
  if(view==='credits')body=creditsBody();
  if(view==='story'){title=sceneLoc(state.sim?.currentEvent?.title);body=storyBody();if(!body)return;}
  if(view==='journal')body=journalBody();
  if(view==='goals'){
    title=t('achievementBook');
    body=achievementBody(state.sim.run,lifeUi);
  }
  if(view==='recap'){title=t('viewRecap');body=recapBody();if(!body)return;}
  if(view==='month-report'){
    title=t('monthReport');
    body=monthlyBody(state.sim.lastMonthSummary,state.sim.monthHistory,Boolean(state.sim.monthSummary),financeSummary(state.sim.run),lifeUi);
  }
  if(view==='month-plan'){title=t('monthPlans');body=planBody(state.sim,state.plan,lifeUi);}
  if(view==='timeline'){title=t('timeline');body=lifeTimelineBody();}
  if(view==='career-history'){title=t('careerHistory');body=careerHistoryBody();}
  if(view==='relationship'){
    title=loc(lifeStory.at39);
    body='<p>'+esc(sceneLoc(lifeStory.at39Body))+'</p><div class="guided-actions">'+
      button(loc(lifeStory.planTogether),'choose-relationship','primary','data-val="yes"')+
      button(loc(lifeStory.askNeighbors),'choose-relationship','','data-val="other"')+'</div>';
  }
  if(view==='retire-ready'){
    title=t('retireTitle');body='<p>'+esc(t('retireBody'))+'</p>'+button(t('retireNow'),'life-retire','primary');
  }
  if(view==='resign-confirm'){
    title=t('resignTitle');body='<p>'+esc(t('resignExplain'))+'</p><div class="guided-actions">'+
      button(t('resignTitle'),'confirm-resign','primary')+button(t('cancel'),'close')+'</div>';
  }
  if(view==='jobBoard'||view==='businessBoard')body=catalogBody(view);
  if(view==='interview'){
    const meeting=state.sim?.interviewView(state.interviewId,state.lang,state.interviewRank);
    if(!meeting)return;
    state.interviewRank=meeting.rank;
    title=t(jobIds.has(meeting.id)?'jobInterview':'businessInterview');
    body=interviewPanel(meeting);
  }
  if(['saveNew','saveLoad','saveImport','saveExport'].includes(view))body=slotsBody(view);
  if(view==='business-confirm'){
    title=t('closeBusiness');
    body='<p>'+esc(t('closeBusinessNote'))+'</p>'+
      (state.sim.run.staffing.team.length?'<p class="inline-note">'+esc(staffLabel(lifeUi,'closeNote'))+'</p>':'')+
      '<div class="inline-buttons">'+button(t('closeBusiness'),'confirm-business-close','primary')+button(t('cancel'),'close')+'</div>';
  }
  if(view==='confirm'){title=t('restartAsk');body='<p>'+esc(t('slotReplace',{number:state.saveSlot}))+'</p><div class="inline-buttons">'+button(t('enter'),'start','primary')+button(t('cancel'),'close')+'</div>';}
  if(view==='import-confirm'){title=t('importAgain');body='<p>'+esc(t('slotReplace',{number:state.importSlot}))+'</p><div class="inline-buttons">'+button(t('import'),'apply-import','primary')+button(t('cancel'),'close')+'</div>';}
  if(view==='import-error'){title=t('import');body='<p>'+esc(t('importError'))+'</p>';}
  const label=view==='story'?t('later'):t('close');
  modal.dataset.view=view;
  modal.setAttribute('aria-labelledby','dialog-title');
  const mandatory=['prologue','relationship','retire-ready','mother-letter','work-ethics','court','pet-illness'].includes(view)||(view==='month-report'&&state.sim.monthSummary)||
    (view==='wellness'&&state.sim.healthStatus.symptomsPending)||(view==='month-plan'&&state.plan.running);
  const closeButton=mandatory?'':'<button data-do="close" type="button" class="quiet-button" aria-label="'+esc(label)+'">×</button>';
  modal.innerHTML='<header class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2>'+closeButton+
    '</header><div class="dialog-body">'+body+'</div>';
  drawAvatars(modal);
  modal.scrollTop=0;
  clock.resetSample();
  if(!modal.open)modal.showModal();
  if(view==='interview')modal.querySelector('#interview-question')?.focus({preventScroll:true});
  if(view==='staff-interview')modal.querySelector('#staff-question')?.focus({preventScroll:true});
  if(state.page==='play')updateClockView();
}
function close(){if(modal.open)modal.close();clock.resetSample();}
modal.addEventListener('cancel',event=>{
  if(['prologue','relationship','retire-ready','mother-letter','work-ethics','court','pet-illness'].includes(modal.dataset.view)||(modal.dataset.view==='month-report'&&state.sim?.monthSummary)||
    (modal.dataset.view==='wellness'&&state.sim?.healthStatus.symptomsPending)||state.plan.running)event.preventDefault();
});
modal.addEventListener('close',()=>{
  clock.resetSample();
  if(state.page==='play')updateClockView();
});
function saveFile(slotId){
  if(slotId===state.saveSlot)state.sim?.checkpoint();
  downloadSave(exportSave(slotId),'bang-rak-days-slot-'+slotId+'.json');
}
function downloadSave(raw,filename){
  if(!raw)return;
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1200);
}
let importText=null;
modal.addEventListener('change',async e=>{
  if(e.target.dataset.practiceField){state.practice=applyInterviewPractice(state.practice,'practice-select',e.target.value);show('practice');return;}
  const toggle=e.target.dataset.setting;
  if(toggle){
    const key=toggle==='motion'?'reduced':toggle;
    state[key]=e.target.checked;
    pref(key,state[key]?'on':'off');
    if(toggle==='music'||toggle==='sound')startSound();
    if(toggle==='motion'&&state.world)state.world.reduced=state.reduced;
  }
  if(e.target.id==='save-import'&&e.target.files.length){
    const file=e.target.files[0];
    if(file.size>1_000_000){show('import-error');return;}
    try{importText=await file.text();show('saveImport');}
    catch{show('import-error');}
  }
});
function updateDebtField(input, commit=false){
  const key=input.dataset.lifeField;
  const update=financeFieldInput(key,input.value,state.finance[key]);
  if(!update)return;
  state.finance=financeSetup({...state.finance,[key]:update.value});
  if(commit||update.overMax)input.value=String(update.value);
  const adjustment=app.querySelector('#setup-adjustment');
  if(update.adjusted)adjustment.textContent=t('debtAdjusted',{field:t(key),value:n(update.value)});
  else if(!commit)adjustment.textContent='';
  app.querySelector('#setup-installment').textContent=cash(state.finance.studentPayment);
  app.querySelector('#setup-first').textContent=t('studentFirst',{money:cash(state.finance.studentFirstPayment)});
  app.querySelector('#setup-default-note').textContent=t('defaultExplanation',{days:n(state.finance.defaultGraceDays)});
  app.querySelector('#setup-budget').innerHTML=setupBudgetBody(state.finance,setupBudget(),lifeUi);
}
app.addEventListener('input',e=>{
  if(e.target.id==='player-name')state.name=e.target.value;
  if(e.target.dataset.lifeField)updateDebtField(e.target);
});
app.addEventListener('focusout',e=>{
  if(e.target.dataset.lifeField&&e.target.isConnected)updateDebtField(e.target,true);
});
app.addEventListener('change',e=>{
  const field=e.target.dataset.startField;
  if(field){
    state.startDraft=updateStartDraft(state.startDraft,field,e.target.type==='checkbox'?e.target.checked:e.target.value);
    if(['provinceId','workRegion','familyId'].includes(field))updateBackground(field);
    render();
    if(e.target.id)document.getElementById(e.target.id)?.focus({preventScroll:true});
    return;
  }

  if(e.target.id==='skip-tutorial')state.skipTutorial=e.target.checked;
  if(e.target.name==='gender'&&e.target.form?.id==='origin-form'){
    state.gender=e.target.value;
    const previews=app.querySelector('.origin-grid');
    previews.querySelectorAll('canvas[data-avatar]').forEach(canvas=>canvas.dataset.gender=state.gender);
    drawAvatars(previews);
  }
});
app.addEventListener('submit',e=>{
  if(e.target.id==='successor-form'){
    e.preventDefault();
    const fields=new FormData(e.target);
    const result=state.sim.succeed(fields.get('successor'),state.lang,fields.get('gender'));
    if(result?.ok){close();enterCurrent();}
    else if(state.sim.saveState==='conflict')show('save-health');
    return;
  }
  if(e.target.id!=='origin-form')return;
  e.preventDefault();sound('click');
  const gender=new FormData(e.target).get('gender');
  if(CHARACTER_GENDERS.includes(gender))state.gender=gender;
  app.querySelectorAll('[data-life-field]').forEach(input=>updateDebtField(input,true));
  if(state.startDraft.mode==='education'){state.page='education';state.educationStage=0;render();window.scrollTo(0,0);return;}
  if(hasOccupiedSlot(state.saveSlot))show('confirm');else begin();
});
function begin(){
  const origin=origins[state.origin];
  state.sim=startNew(state.name.trim()||t('nameDefault'),origin.id,String(state.origin),state.difficulty,state.saveSlot,{
    legacySlot:state.legacySlot, skipTutorial:state.skipTutorial, finance:state.finance, ...state.finance, gender:state.gender, background:state.startBackground,
    education:state.startDraft.mode==='education'?educationQuote({...state.startDraft,familyId:state.startBackground.familyId}):null,
  });
  close();enterCurrent();
}
modal.addEventListener('submit',async e=>{
  if(e.target.id!=='month-plan-form')return;
  e.preventDefault();
  const values=new FormData(e.target),sim=state.sim;
  const duration=values.get('months');
  state.plan={type:values.get('plan'),months:duration===PLAN_UNTIL_RETIREMENT?duration:Number(duration),running:true,progress:{days:0,activities:0}};
  state.planController=new AbortController();
  show('month-plan');
  const result=await runMonthPlan(sim,{plan:state.plan.type,months:state.plan.months,lang:state.lang,signal:state.planController.signal,
    onProgress(progress){
      state.plan.progress={days:n(progress.completedDays),activities:n(progress.paidActivities)};
      const status=modal.querySelector('#plan-progress');
      if(status)status.textContent=t('planProgress',state.plan.progress);
    },
  });
  state.plan.running=false;
  state.planController=null;
  close();
  state.location=sim.run.location;
  enterCurrent();
  setClockSpeed(0);
  const reasons={unavailable:'planBlocked','card-due':'planCardDue','student-due':'planStudentDue',health:'planHealthStop',promotion:'planPromotionStop'};
  state.notice=reasons[result.reason]?t(reasons[result.reason]):
    t('planProgress',{days:n(result.completedDays),activities:n(result.paidActivities)});
  if(result.reason==='card-due'||result.reason==='student-due')state.category='Finance';
  if(result.reason==='promotion')state.category='Work';
  render();
  if(result.reason==='conflict')show('save-health');
  else if(!modal.open&&result.reason==='health')show('dashboard');
  else if(!modal.open&&result.reason==='promotion')show('category');
  else if(!modal.open&&result.reason==='staff'){
    state.staffNotice=staffLabel(lifeUi,'renewalPaused');
    show('staff');
  }
  else if(!modal.open&&(result.reason==='card-due'||result.reason==='student-due'))show('category');
});
function applyImportedSave(){
  if(state.saveSlot!==state.importSlot)state.sim?.checkpoint();
  const imported=importSave(importText,state.importSlot);
  importText=null;
  if(!imported){show('import-error');return;}
  state.saveSlot=state.importSlot;
  state.sim=imported;
  close();
  enterCurrent();
}
function chooseAction(id,confirmed=false){
  const sim=state.sim;
  const action=sim.actions(state.lang).find(row=>row.id===id);
  if(!action||availability(action))return;
  if(id==='business-close'&&!confirmed){show('business-confirm');return;}
  if(id==='business-upgrade'&&!confirmed){show('business-investment');return;}
  if(id==='job-resign'&&!confirmed){show('resign-confirm');return;}
  const before=sim.run.cash;
  const result=clock.schedule(sim,action,state.lang);
  if(!result)return;
  if(modal.open)close();
  state.keepScroll=true;
  if(result.scheduled){
    if(state.clockHeld)setClockSpeed(state.resumeSpeed);
    state.location=actionLocation(id);
    state.dialogue='';
    render();
    state.world.action(id,true,0,{duration:8500});
  }else{
    state.notice=result.message;
    if(['business-close','job-resign'].includes(id)&&result.ok)state.location='home';
    if(id.startsWith('shop-')&&!id.startsWith('shop-comfort')&&result.ok){
      state.location=sim.run.location='room';
      sim.checkpoint();
    }
    render();
    state.world.respond(null,sim.run.cash-before);
    sound(result.ok?'success':'warning');
  }
}
function completeHomeAction(command,id='',name=''){
  const sim=state.sim;
  const result=sim.homeAction(command,id,name,state.lang);
  if(sim.saveState==='conflict'){show('save-health');return;}
  state.homeNotice=result.message;
  if(!result.ok){
    sound('warning');
    if(sim.pendingPetIllness)state.notice=result.message;
    show(sim.pendingPetIllness?'pet-illness':'home-life');
    return;
  }
  state.petDraft='';
  state.notice=result.message;
  sound('success');
  if(['move','adopt','monitor','treat'].includes(command)){
    close();
    state.location='room';
    render();
    presentLifeDecision();
  }else{
    render();
    show('home-life');
  }
}

modal.addEventListener('submit',e=>{
  if(e.target.id==='character-gender-form'){
    e.preventDefault();
    if(state.sim?.chooseGender(new FormData(e.target).get('gender'))){
      render();
      show('dashboard');
    }else if(state.sim?.saveState==='conflict')show('save-health');
    return;
  }
  if(!['pet-adopt-form','pet-rename-form'].includes(e.target.id))return;
  e.preventDefault();
  const form=new FormData(e.target);
  const command=e.target.id==='pet-adopt-form'?'adopt':'rename';
  const name=form.get('petName');
  if(command==='adopt')state.petDraft=name;
  completeHomeAction(command,form.get('kind'),name);
});

function handleClick(e){
  const control=e.target.closest('[data-do]');
  if(!control||control.disabled)return;
  const {do:command,val}=control.dataset;
  if(state.plan.running&&command!=='plan-stop')return;
  sound('click');
  syncMusic();
  const sim=state.sim;
  if(sim?.saveState==='conflict'&&['action','interview-start','interview-answer','interview-commit','choice','begin-story','archive-life','month-ack','choose-relationship','life-retire','life-epilogue','confirm-resign','achievement-pin'].includes(command)){
    show('save-health');return;
  }
  if(command==='practice'||['practice-start','practice-answer','practice-reset'].includes(command)){
    state.practice=command==='practice'?createInterviewPractice():applyInterviewPractice(state.practice,command,val);
    show('practice');
  }else if(command==='start-roll'&&state.startDraft.provinceId==='random'){
    updateBackground('provinceId');render();
  }else if(command==='family-roll'&&state.startDraft.familyId==='random'){
    updateBackground('familyId');render();
  }else if(command==='education-back'||command==='education-continue'){
    if(state.page!=='education')return;
    if(command==='education-back'&&state.educationStage===0)state.page='setup';
    else state.educationStage=Math.min(educationSteps(state.startDraft).length-1,state.educationStage+(command==='education-back'?-1:1));
    render();window.scrollTo(0,0);
  }else if(command==='education-finish'){
    if(state.page!=='education'||state.educationStage!==educationSteps(state.startDraft).length-1)return;
    if(hasOccupiedSlot(state.saveSlot))show('confirm');else begin();
  }else if(command==='lang'){
    state.lang=val;pref('lang',val);state.dialogue='';state.notice='';
    const dialog=modal.open?modal.dataset.view:null;
    render();if(dialog)show(dialog);
  }else if(command==='title'){
    sim?.checkpoint();close();state.sim=null;state.page='title';render();
  }else if(command==='new'){
    state.suggestedLegacy=sim?.lifeStage==='archived'?sim.saveSlot:null;
    show('saveNew');
  }
  else if(command==='resume'){show('saveLoad');}
  else if(command==='slot-new'){
    state.saveSlot=Number(val);state.page='setup';state.origin=0;state.name='';state.gender='male';state.difficulty='standard';
    state.skipTutorial=readPref('tutorialComplete','off')==='on';
    state.finance=financeSetup();state.startDraft=createStartDraft();state.startBackground=resolveBackground(state.startDraft);
    state.legacySlot=state.suggestedLegacy===state.saveSlot?null:state.suggestedLegacy;
    close();render();
  }else if(command==='slot-load'){
    const saved=load(Number(val));
    if(saved){
      state.sim=saved;
      state.saveSlot=Number(val);
      close();enterCurrent();
    }
  }else if(command==='legacy-pick'){
    state.legacySlot=val==='none'?null:Number(val);render();
  }else if(command==='begin-story'){
    if(!sim.completePrologue()){show('save-health');return;}
    close();
    if(!presentLifeDecision()&&!sim.run.tutorialSeen)show('tutorial');
  }else if(command==='help-topic'){state.helpId=val;show('help');}
  else if(command==='replay-tutorial'){changeTutorialStep(0);}
  else if(command==='tutorial-prev'){changeTutorialStep(state.tutorialIndex-1);}
  else if(command==='tutorial-next'){changeTutorialStep(state.tutorialIndex+1);}
  else if(command==='tutorial-done'){finishTutorial();}
  else if(command==='month-ack'){
    if(sim.acknowledgeMonth()){close();render();presentLifeDecision();}
  }else if(command==='choose-relationship'){
    const result=sim.chooseRelationship(val==='yes',state.lang);
    if(result?.ok){close();state.notice=result.message;render();presentLifeDecision();}
  }else if(command==='life-retire'){
    const result=sim.retire(state.lang);
    if(result?.ok){close();enterCurrent();}
  }else if(command==='life-epilogue'){
    const result=sim.advanceEpilogue(state.lang);
    if(result?.ok)enterCurrent();
  }else if(command==='plan-stop'){state.planController?.abort();}
  else if(command==='health-ack'){if(sim.acknowledgeSymptoms())show('wellness');}
  else if(command==='month-plan'){
    if(sim.run.activity||sim.currentEvent||sim.lifecyclePaused||financeSummary(sim.run).warningDay)return;
    if(!isPlanAvailable(state.plan.type,sim))state.plan.type=sim.job?'job':sim.business?'business':'freelance';
    show('month-plan');
  }
  else if(command==='recap-continue'){close();if(sim.currentEvent)show('story');}
  else if(command==='archive-ask'){show('archive-confirm');}
  else if(command==='archive-life'){
    const result=sim.archiveLife(state.lang);
    if(result.ok){close();enterCurrent();}
    else if(sim.saveState==='conflict')show('save-health');
    else {state.notice=result.message;close();render();}
  }else if(command==='reload-save'){
    const latest=load(state.saveSlot);
    if(latest){state.sim=latest;close();enterCurrent();}
    else{close();state.sim=null;state.page='title';render();}
  }else if(command==='export-run'){
    downloadSave(JSON.stringify(sim.run,null,2),'bang-rak-window-progress.json');
  }else if(command==='origin'){state.origin=Number(val);render();}
  else if(command==='difficulty'){state.difficulty=val;render();}
  else if(command==='debt-preset'){
    const preset=STUDENT_PRESETS.find(row=>row.id===val);
    if(preset){state.finance=financeSetup({...state.finance,...preset});render();}
  }
  else if(command==='start'){begin();}
  else if(command==='cat'){state.category=val;show('category');}
  else if(command==='location'){
    state.location=val;
    sim.run.location=val;sim.checkpoint();render();
  }
  else if(command==='clock-speed'){
    setClockSpeed(state.speed?0:state.resumeSpeed);
    sim.checkpoint();refreshSaveAlert();
  }else if(command==='clock-menu'||command==='slot-guide'){
    show(command);
  }else if(command==='clock-rate'){
    close();
    setClockSpeed(Number(val));
    sim.checkpoint();refreshSaveAlert();
  }else if(command==='interview'){
    state.interviewId=val;
    state.interviewRank=null;
    state.interviewMessage='';
    show('interview');
  }else if(command==='interview-rank'){
    state.interviewRank=Number(val);
    state.interviewMessage='';
    show('interview');
  }else if(command==='interview-start'||command==='interview-answer'){
    const started=command==='interview-start';
    const result=started?sim.startInterview(state.interviewId,state.lang,state.interviewRank):sim.answerInterview(state.interviewId,Number(val),state.lang);
    state.interviewMessage=result.ok?'':result.message;
    if(!result.ok||result.view?.state==='failed')sound('warning');
    if(result.view?.state==='passed')sound('success');
    show('interview');
  }else if(command==='home-life'){
    state.homeNotice='';state.petDraft='';show('home-life');
  }else if(command==='housing-move'||command==='housing-car'){
    completeHomeAction(command==='housing-car'?'car':'move',val);
  }else if(command==='pet-care'){
    completeHomeAction(val);
  }else if(command==='pet-illness'){
    show('pet-illness');
  }else if(command==='staff'){
    state.staffId='';state.staffNotice='';show('staff');
  }else if(command==='staff-select'){
    state.staffId=val;state.staffNotice='';show('staff-interview');
  }else if(['staff-answer','staff-hire','staff-renew'].includes(command)){
    const answer=command==='staff-answer';
    const result=sim.staffAction(command.slice(6),answer?state.staffId:val,answer?Number(val):null,state.lang);
    state.staffNotice=result.message;
    if(!result.ok)sound('warning');
    else if(command==='staff-hire')sound('hire');
    else if(result.passed)sound('success');
    if(sim.saveState==='conflict'){show('save-health');return;}
    if(!answer)render();
    show(answer||!result.ok&&command==='staff-hire'?'staff-interview':'staff');
  }else if(command==='interview-commit'){
    chooseAction(state.interviewId);
  }else if(command==='action'){chooseAction(val);}
  else if(command==='sleep-overnight'){show('sleep-overnight');}
  else if(command==='sleep-overnight-confirm'){
    if(state.page!=='play'||!modal.open||modal.dataset.view!=='sleep-overnight')return;
    const beforeRank=sim.run.workLevel;
    const changes=clock.sleepUntilTomorrow(sim,state.lang);
    if(sim.saveState==='conflict'){show('save-health');return;}
    close();
    if(changes.length){
      setClockSpeed(0,{held:Boolean(state.speed||state.clockHeld)});
      applyClockChanges(changes,beforeRank,'room');
    }else presentLifeDecision();
  }
  else if(command==='achievement-pin'){
    const scroll=modal.scrollTop;
    if(!sim?.pinAchievement(val)){sound('warning');return;}
    render();
    show('goals');
    modal.scrollTop=scroll;
    modal.querySelector('[data-do="achievement-pin"][data-val="'+val+'"]')?.focus({preventScroll:true});
  }
  else if(command==='arcade'){show('arcade');}
  else if(command.startsWith('arcade-')){
    const mode=command.slice(7);
    const result=sim.arcadeAction(mode,mode==='select'?Number(val):val);
    if(!result.ok){if(sim.saveState==='conflict')show('save-health');return;}
    if(result.outcome){render();sound(result.outcome==='won'?'achievement':'success');}
    show('arcade');
  }
  else if(command==='ethics-answer'){
    const result=sim.answerWorkEthics(val,state.lang);
    if(!result.ok){if(sim.saveState==='conflict')show('save-health');return;}
    close();
    state.notice=result.message;
    render();
    presentLifeDecision();
  }
  else if(command==='court-ack'){
    const result=sim.closeCourtCase(state.lang);
    if(result.ok){close();enterCurrent();sound('warning');}
    else if(sim.saveState==='conflict')show('save-health');
  }
  else if(command==='mother-accept'){
    const result=sim.receiveMotherLetter(state.lang);
    if(!result.ok){if(sim.saveState==='conflict')show('save-health');return;}
    close();
    state.notice=result.message;
    render();
    sound('success');
    presentLifeDecision();
  }
  else if(command==='confirm-business-close'){chooseAction('business-close',true);}
  else if(command==='confirm-business-investment'){chooseAction('business-upgrade',true);}
  else if(command==='rival-market'){
    state.rivalKind=val;state.rivalNotice='';show('rival-market');
  }else if(command==='rival-answer'){
    const result=sim.respondToRival(state.rivalKind,val,state.lang);
    if(sim.saveState==='conflict'){show('save-health');return;}
    state.rivalNotice=result.message;
    render();
    sound(result.ok&&result.outcome!=='caught'?'success':'warning');
    show('rival-market');
  }
  else if(command==='promotion'){
    state.promotionNotice='';show('promotion');
  }else if(command==='promotion-answer'){
    const result=sim.answerPromotion(Number(val),state.lang);
    if(sim.saveState==='conflict'){show('save-health');return;}
    state.promotionNotice=result.message;
    if(!result.ok||result.passed===false)sound('warning');
    if(result.passed){
      close();
      state.location='job';
      state.notice=result.message;
      render();
      sound('promotion');
      presentLifeDecision();
      return;
    }
    show('promotion');
  }
  else if(command==='confirm-resign'){chooseAction('job-resign',true);}
  else if(command==='choice'){
    const speaker=sim.currentEvent?.npc,balance=sim.run.cash;
    const result=sim.chooseStory(Number(val),state.lang);
    if(!result.ok){sound('warning');return;}
    close();state.notice=result.message;state.dialogue='';render();state.world.respond(speaker,sim.run.cash-balance);sound('success');
    if(!presentLifeDecision()&&!sim.run.tutorialSeen)show('tutorial');
  }else if(command==='talk'){state.world.greet(val);}
  else if(command==='export'){show('saveExport');}
  else if(command==='slot-export'){saveFile(Number(val));}
  else if(command==='import'){modal.querySelector('#save-import')?.click();}
  else if(command==='slot-import'){
    state.importSlot=Number(val);
    if(hasOccupiedSlot(state.importSlot))show('import-confirm');else applyImportedSave();
  }else if(command==='apply-import'){applyImportedSave();}
  else if(command==='close'){close();}
  else if(['settings','privacy','story','credits','goals','journal','jobBoard','businessBoard','recap','help','timeline','career-history','month-report','support','dashboard','character-gender','more','weather','wellness'].includes(command)){show(command);}
}
app.addEventListener('click',handleClick);
modal.addEventListener('click',handleClick);
render();
setInterval(updateTime,160);
if('serviceWorker' in navigator&&window.isSecureContext&&location.protocol.startsWith('http')&&!nativeAndroid){
  addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
