const tr = (th, en, zh) => [th, en, zh];
const MAX_ATTEMPTS = { parcels: 6, basket: 3 };
const REWARDS = { parcels: 6, basket: 5 };

export const arcadeLabels = {
  arcade: tr('มินิเกมในย่าน', 'Neighborhood minigames', '街区小游戏'),
  arcadeIntro: tr('ลองเล่นหนึ่งเกมต่อวันเพื่อเติมกำลังใจ คะแนนมีผลกับความสุขของตัวละคร',
    'Play one game per day for a morale boost. Your score affects your character’s happiness.',
    '每天可玩一次小游戏来提振心情。得分会影响角色的幸福感。'),
  arcadeParcels: tr('จับคู่ป้ายพัสดุ', 'Match parcel labels', '配对包裹标签'),
  arcadeParcelsRule: tr('เปิดทีละสองใบ หาป้ายเหมือนกันให้ครบสามคู่ในหกรอบ',
    'Turn over two labels at a time. Find all three pairs in six rounds.',
    '每次翻两张标签，六轮内找齐三对。'),
  arcadeBasket: tr('จัดตะกร้าตลาด', 'Fill the market basket', '搭配市场购物篮'),
  arcadeBasketRule: tr('เลือกของสามอย่างให้ยอดรวมตรงกับงบที่กำหนด มีโอกาสส่งคำตอบสามครั้ง',
    'Pick three items whose total exactly matches the budget. You have three submissions.',
    '选三样商品，使总价刚好等于预算。有三次提交机会。'),
  arcadeAttempts: tr('ใช้ไป {used}/{max} ครั้ง', '{used}/{max} attempts used', '已用 {used}/{max} 次'),
  arcadeCard: tr('ป้ายที่ {number}', 'Label {number}', '标签 {number}'),
  arcadeNext: tr('พลิกต่อ', 'Keep matching', '继续配对'),
  arcadeCheck: tr('เช็กยอดตะกร้า', 'Check the basket', '核对购物篮'),
  arcadeBasketSum: tr('เป้า {target} · เลือกแล้ว {count}/3 · ยอด {total}',
    'Target {target} · {count}/3 selected · Total {total}', '目标 {target} · 已选 {count}/3 · 合计 {total}'),
  arcadeWrong: tr('ยอดยังไม่ตรง ลองสลับของในตะกร้าดู', 'The total is off. Try swapping items.', '总价还不对，试试换几样商品。'),
  arcadeWon: tr('ทำสำเร็จ · กำลังใจ +{reward}', 'Solved · Morale +{reward}', '完成 · 心情 +{reward}'),
  arcadeTried: tr('ใช้โอกาสครบแล้ว · กำลังใจ +{reward}',
    'Attempts used up · Morale +{reward}', '次数用完 · 心情 +{reward}'),
};

const parcelIcons = ['☀', '✦', '♥'];
const products = [
  [tr('ไข่ไก่', 'Eggs', '鸡蛋'), 25],
  [tr('กล้วยน้ำว้า', 'Bananas', '香蕉'), 36],
  [tr('ข่าอ่อน', 'Galangal', '嫩南姜'), 18],
  [tr('กาแฟคั่ว', 'Roasted coffee', '烘焙咖啡'), 88],
  [tr('ข้าวหอม', 'Jasmine rice', '茉莉香米'), 59],
  [tr('มะพร้าว', 'Coconut', '椰子'), 43],
];

function seededOrder(count, seed, day, salt) {
  let value = (seed ^ Math.imul(day, 0x9e3779b1) ^ salt) >>> 0;
  const ids = Array.from({length: count}, (_, index) => index);
  for (let index = count - 1; index > 0; index--) {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    const target = value % (index + 1);
    [ids[index], ids[target]] = [ids[target], ids[index]];
  }
  return ids;
}

function listPositions(values, max) {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.filter(index => Number.isInteger(index) && index >= 0 && index < 6))].slice(0, max);
}

export function restoreArcade(raw, day) {
  const wins = Number.isSafeInteger(raw?.wins) ? Math.min(day, Math.max(0, raw.wins)) : 0;
  const active = raw?.active;
  if (active?.day !== day || !Object.hasOwn(MAX_ATTEMPTS, active.mode)) return { active: null, wins };
  const mode = active.mode;
  const attempts = Number.isInteger(active.attempts) ? Math.max(0, Math.min(MAX_ATTEMPTS[mode], active.attempts)) : 0;
  const matched = listPositions(active.matched, 6);
  return {
    wins, active: {
      mode, day, attempts, matched,
      selected: listPositions(active.selected, mode === 'basket' ? 3 : 2).filter(index => !matched.includes(index)),
      outcome: ['won','tried'].includes(active.outcome) ? active.outcome : '',
      reward: Number.isInteger(active.reward) ? Math.min(REWARDS[mode],Math.max(0,active.reward)) : 0,
    },
  };
}

export function arcadeBoard(run) {
  const active = run.arcade?.active;
  if (active?.day !== run.day) return null;
  const { mode } = active;
  const seed = run.marketSeed;
  if (mode === 'parcels') {
    return { mode, ...active, max: MAX_ATTEMPTS[mode],
      symbols: seededOrder(6,seed,run.day,329).map(key => parcelIcons[key % parcelIcons.length]) };
  }
  const stock = seededOrder(6,seed,run.day,713).map(id => products[id]);
  const target = seededOrder(6,seed,run.day,251).slice(0,3).reduce((sum,id) => sum + stock[id][1], 0);
  const total = active.selected.reduce((sum,id) => sum + stock[id][1],0);
  return { mode, ...active, max: MAX_ATTEMPTS[mode], stock, target, total };
}

function settle(run, active, won) {
  const reward = Math.min(100-run.morale, won ? REWARDS[active.mode] : 1);
  active.outcome = won ? 'won' : 'tried';
  active.reward = reward;
  if (won) run.arcade.wins++;
  run.morale += reward;
  return { ok: true, outcome: active.outcome, reward };
}

export function changeArcade(run, command, value) {
  const board = arcadeBoard(run);
  if (command === 'start' && !board && Object.hasOwn(MAX_ATTEMPTS,value)) {
    run.arcade.active = { mode:value, day:run.day, selected:[], matched:[], attempts:0, outcome:'' };
    return { ok:true };
  }
  if (!board || board.outcome) return { ok:false };
  const active = run.arcade.active;
  if (board.mode === 'basket') {
    if (command === 'check' && active.selected.length === 3) {
      active.attempts++;
      if (board.total === board.target || active.attempts >= board.max) return settle(run,active,board.total === board.target);
      return { ok:true };
    }
    if (command !== 'select' || !Number.isInteger(value) || value < 0 || value >= 6) return { ok:false };
    if (active.selected.includes(value)) active.selected = active.selected.filter(index => index !== value);
    else if (active.selected.length < 3) active.selected.push(value);
    else return { ok:false };
    return { ok:true };
  }
  if (command === 'next' && active.selected.length === 2) {
    active.selected = [];
    if (active.attempts >= board.max) return settle(run,active,false);
    return { ok:true };
  }
  if (command !== 'select' || !Number.isInteger(value) || value < 0 || value >= 6 ||
    active.selected.length >= 2 || active.selected.includes(value) || active.matched.includes(value)) return { ok:false };
  active.selected.push(value);
  if (active.selected.length === 2) {
    active.attempts++;
    const [first,second] = active.selected;
    if (board.symbols[first] === board.symbols[second]) {
      active.matched.push(first,second);
      active.selected = [];
      if (active.matched.length === 6) return settle(run,active,true);
      if (active.attempts >= board.max) return settle(run,active,false);
    }
  }
  return { ok:true };
}

export function arcadeBody(board, ui) {
  const {t,esc,button,cash,n,loc} = ui;
  if (!board) return '<div class="category-panel"><p>'+esc(t('arcadeIntro'))+'</p>'+
    [['parcels','arcadeParcels'],['basket','arcadeBasket']].map(([kind,label])=>
      '<article class="weather-panel"><p>'+esc(t(label+'Rule'))+'</p>'+
      button(t(label),'arcade-start','secondary','data-val="'+kind+'"')+'</article>').join('')+'</div>';
  const label=board.mode==='parcels'?'arcadeParcels':'arcadeBasket';
  const outcome=board.outcome?'<p class="weather-panel" role="status">'+
    esc(t(board.outcome==='won'?'arcadeWon':'arcadeTried',{reward:n(board.reward)}))+'</p>':'';
  const attempts='<p>'+esc(t('arcadeAttempts',{used:n(board.attempts),max:n(board.max)}))+'</p>';
  const picks=(values, make)=>'<div class="arcade-grid">'+values.map(make).join('')+'</div>';
  const tile=(number,label,selected,blocked)=>'<button type="button" class="btn arcade-tile" data-do="arcade-select" data-val="'+number+
    '" aria-pressed="'+selected+'" '+(blocked?'disabled ':'')+'>'+esc(label)+'</button>';
  const content=board.mode==='parcels'?picks(board.symbols,(symbol,index)=>{
    const shown=board.selected.includes(index)||board.matched.includes(index);
    return tile(index,shown?symbol:t('arcadeCard',{number:n(index+1)}),shown,
      board.outcome||shown||board.selected.length===2);
  })+(board.selected.length===2&&!board.outcome?button(t('arcadeNext'),'arcade-next','primary'):''):
    '<p>'+esc(t('arcadeBasketSum',{target:cash(board.target),count:n(board.selected.length),total:cash(board.total)}))+'</p>'+
    picks(board.stock,([name,price],index)=>{
      const selected=board.selected.includes(index);
      return tile(index,loc(name)+' · '+cash(price),selected,board.outcome||(!selected&&board.selected.length===3));
    })+(!board.outcome?button(t('arcadeCheck'),'arcade-check','primary',board.selected.length===3?'':'disabled'):'');
  const feedback=board.mode==='basket'&&board.attempts&&board.total!==board.target&&!board.outcome
    ?'<p class="inline-note">'+esc(t('arcadeWrong'))+'</p>':'';
  return '<section class="category-panel"><h3>'+esc(t(label))+'</h3><p>'+esc(t(label+'Rule'))+'</p>'+attempts+content+feedback+outcome+'</section>';
}
