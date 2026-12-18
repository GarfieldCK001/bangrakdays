const INK = '#222638';

const CAST = {
  0: { hair: 'sweep', hairColor: '#382b32', shine: '#59404a', skin: '#db9a6c', shade: '#b66d52', shirt: '#e3b970', trim: '#fff0b5', outfit: 'apron', cloth: '#417363', legs: '#42495b' },
  1: { hair: 'bob', hairColor: '#2e2936', shine: '#493a51', skin: '#c88763', shade: '#a75e4b', shirt: '#be654c', trim: '#f2aa75', outfit: 'satchel', cloth: '#904735', legs: '#40374c' },
  2: { hair: 'crop', hairColor: '#3c2b2e', shine: '#594344', skin: '#e1a375', shade: '#bd795c', shirt: '#64849c', trim: '#a7b9b2', outfit: 'collar', cloth: '#47677e', legs: '#394356' },
  aunt: { hair: 'bun', hairColor: '#5d5455', shine: '#92817d', skin: '#ca875d', shade: '#a76249', shirt: '#ca9361', trim: '#f4d38e', outfit: 'apron', cloth: '#864d59', legs: '#504053' },
  designer: { hair: 'fringe', hairColor: '#36242e', shine: '#62404c', skin: '#d29a76', shade: '#b36e59', shirt: '#b66b89', trim: '#efb3ae', outfit: 'satchel', cloth: '#7d546d', legs: '#4a4561', glasses: true },
  coordinator: { hair: 'crop', hairColor: '#383039', shine: '#5f4f55', skin: '#ca8a62', shade: '#a9664f', shirt: '#536f74', trim: '#b6c9b3', outfit: 'collar', cloth: '#405660', legs: '#373f55', glasses: true },
  customer: { hair: 'hat', hairColor: '#654554', shine: '#9c6874', skin: '#bf825f', shade: '#985b4b', shirt: '#b883ac', trim: '#e3b6c6', outfit: 'plain', cloth: '#815b7b', legs: '#48445b' },
  coworker: { hair: 'sweep', hairColor: '#483538', shine: '#725450', skin: '#a96751', shade: '#844a42', shirt: '#799b99', trim: '#b7ccc0', outfit: 'collar', cloth: '#486970', legs: '#41485c' },
  specialist: { hair: 'bob', hairColor: '#703b40', shine: '#af6457', skin: '#e2a87f', shade: '#ad6e60', shirt: '#c58a70', trim: '#efd0a3', outfit: 'apron', cloth: '#7b5754', legs: '#494360', glasses: true },
  supervisor: { hair: 'bun', hairColor: '#443c4c', shine: '#6f6475', skin: '#ca926c', shade: '#a9614b', shirt: '#7a84a5', trim: '#d2c8c4', outfit: 'collar', cloth: '#50586e', legs: '#373c57' },
  apprentice: { hair: 'crop', hairColor: '#2d3942', shine: '#4d6267', skin: '#ab6956', shade: '#814c46', shirt: '#7e9b76', trim: '#dae2b9', outfit: 'plain', cloth: '#4a6b62', legs: '#4b495e' },
};

const PLAYER_HAIR = {
  male: ['sweep', 'sidepart', 'crop'],
  female: ['ponytail', 'bob', 'bun'],
};

// Each hair row uses the same 16-pixel grid as the body.
const HAIR = {
  sweep: [
    '....######......',
    '..##hhhhhh##....',
    '.#hhsrrhhhh##...',
    '.#hhhhhhrhhhhh#.',
    '.#hhhhh#####....',
    '.#hhh#.#........',
    '..#hh#..........',
  ],
  bob: [
    '....#######.....',
    '..##hhhhhhh#....',
    '.#hhhhhhhrhh#...',
    '.#hhrhhhhhhhhh#.',
    '.#hhhhh####.....',
    '.#hh##..........',
    '.#hh#...........',
    '.#hh#...........',
    '.#hh#...........',
    '..##............',
  ],
  crop: [
    '...##########...',
    '..#hhhrhhhhhh#..',
    '.#hhhhhhhhrhh#..',
    '.#hhhh#######...',
    '.#hhh#..........',
    '..#hh#..........',
  ],
  sidepart: [
    '....########....',
    '..##hhhhhhhh#...',
    '.#hhrrhh##h#....',
    '.#hhhh###.##....',
    '..#hhh#.........',
    '..#hh#..........',
  ],
  ponytail: [
    '.....######.....',
    '...##hhhhhh#....',
    '..#hhrrhhhhh#...',
    '.#hhhhhhhhhhh#..',
    '#hh#hhhh####....',
    '#hh##hh#........',
    '#hh#..#.........',
    '#hhh#...........',
    '.#hh#...........',
    '..##............',
  ],
  bun: [
    '.####...........',
    '#hhrh#####......',
    '#hhhhhhhhh##....',
    '.###hhrhhhhh#...',
    '..#hhhhhh####...',
    '..#hhh###.......',
    '..#hh#..........',
  ],
  fringe: [
    '....#######.....',
    '..##hhhhrhh#....',
    '.#hhhrhhhhhh#...',
    '.#hhhhhhhhhhh#..',
    '.#hh##hhh#h#....',
    '.#hh#.#hh##.....',
    '.#hh#..##.......',
    '..##............',
  ],
  hat: [
    '...#########....',
    '..#ccccccccc#...',
    '..#cccccctcc#...',
    '.#ccccccccccc##.',
    '.##############.',
    '..#hh#..........',
  ],
};

const WALK = [
  { front: 1, back: -1, arm: -1, bob: 0 },
  { front: 0, back: 0, arm: 0, bob: 1 },
  { front: -1, back: 1, arm: 1, bob: 0 },
  { front: 0, back: 0, arm: 0, bob: 1 },
];
const STAND = { front: 0, back: 0, arm: 0, bob: 0 };

function rectangle(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function drawHair(ctx, cast, y) {
  const colors = { '#': INK, h: cast.hairColor, r: cast.shine, s: cast.shine, c: cast.cloth, t: cast.trim };
  HAIR[cast.hair].forEach((row, dy) => {
    let start = 0;
    while (start < row.length) {
      let end = start + 1;
      while (row[end] === row[start]) end += 1;
      const color = colors[row[start]];
      if (color) rectangle(ctx, color, start, y + dy, end - start, 1);
      start = end;
    }
  });
}

function drawLeg(ctx, x, step, color, sole) {
  const lift = step < 0 ? 1 : 0;
  rectangle(ctx, INK, x, 18, 4, 5 - lift);
  rectangle(ctx, color, x + 1, 19, 2, 3 - lift);
  rectangle(ctx, INK, x + step, 22 - lift, 5, 2);
  rectangle(ctx, sole, x + step + 1, 22 - lift, 3, 1);
}

function drawHead(ctx, cast, y, mood, blink) {
  rectangle(ctx, INK, 3, y + 3, 10, 8);
  rectangle(ctx, INK, 4, y + 10, 8, 2);
  rectangle(ctx, cast.shade, 4, y + 5, 8, 5);
  rectangle(ctx, cast.skin, 5, y + 4, 7, 6);
  rectangle(ctx, cast.skin, 7, y + 10, 4, 1);
  rectangle(ctx, cast.skin, 3, y + 7, 2, 2);
  rectangle(ctx, cast.shade, 4, y + 8, 1, 1);
  rectangle(ctx, cast.skin, 7, y + 12, 3, 1);
  drawHair(ctx, cast, y);

  if (cast.glasses) {
    rectangle(ctx, INK, 7, y + 6, 6, 1);
    rectangle(ctx, INK, 7, y + 7, 1, 2);
    rectangle(ctx, INK, 12, y + 7, 1, 2);
    rectangle(ctx, '#c4a891', 8, y + 8, 4, 1);
  }

  if (mood === 'worried') {
    rectangle(ctx, INK, 8, y + 6, 1, 2);
    rectangle(ctx, INK, 11, y + 6, 1, 2);
    rectangle(ctx, cast.shade, 9, y + 10, 2, 1);
  } else if (mood === 'happy') {
    rectangle(ctx, INK, 8, y + 7, 3, 1);
    rectangle(ctx, '#9c514a', 9, y + 9, 2, 1);
    rectangle(ctx, '#e48872', 6, y + 8, 2, 1);
  } else if (mood === 'tired' || blink) {
    rectangle(ctx, INK, 8, y + 8, 3, 1);
    if (mood === 'tired') rectangle(ctx, cast.shade, 9, y + 10, 2, 1);
  } else {
    rectangle(ctx, INK, 8, y + 7, 1, 2);
    rectangle(ctx, INK, 11, y + 7, 1, 2);
    rectangle(ctx, cast.shade, 10, y + 9, 1, 1);
  }
}

function drawBody(ctx, cast, y) {
  rectangle(ctx, INK, 4, y + 13, 9, 7);
  rectangle(ctx, cast.cloth, 5, y + 14, 7, 5);
  rectangle(ctx, cast.shirt, 5, y + 14, 6, 4);
  rectangle(ctx, cast.trim, 6, y + 14, 2, 1);

  if (cast.outfit === 'apron') {
    rectangle(ctx, cast.cloth, 7, y + 15, 1, 2);
    rectangle(ctx, cast.cloth, 9, y + 15, 1, 2);
    rectangle(ctx, cast.cloth, 6, y + 17, 6, 2);
    rectangle(ctx, cast.trim, 8, y + 17, 2, 1);
  } else if (cast.outfit === 'satchel') {
    rectangle(ctx, cast.cloth, 9, y + 14, 1, 2);
    rectangle(ctx, cast.cloth, 8, y + 16, 1, 2);
    rectangle(ctx, cast.cloth, 6, y + 17, 2, 2);
    rectangle(ctx, cast.trim, 6, y + 17, 1, 1);
  } else if (cast.outfit === 'collar') {
    rectangle(ctx, cast.trim, 10, y + 14, 1, 2);
    rectangle(ctx, cast.cloth, 8, y + 15, 1, 4);
  }
}

function drawArms(ctx, cast, y, pose, mood, tick) {
  const lifted = mood === 'happy' || mood === 'work' || mood === 'focused';
  const handY = mood === 'happy' ? y + 12 : y + 15 + tick % 2;
  rectangle(ctx, INK, 2, y + 14 + pose.arm, 3, 6);
  rectangle(ctx, cast.shirt, 3, y + 14 + pose.arm, 2, 3);
  rectangle(ctx, cast.shade, 3, y + 17 + pose.arm, 1, 2);
  if (lifted) {
    rectangle(ctx, INK, 12, y + 14, 3, 3);
    rectangle(ctx, cast.shirt, 12, y + 15, 2, 1);
    rectangle(ctx, INK, 13, Math.min(handY, y + 15), 2, Math.abs(handY - y - 15) + 2);
    rectangle(ctx, cast.skin, 14, handY, 1, 1);
  } else {
    rectangle(ctx, INK, 12, y + 14 - pose.arm, 3, 6);
    rectangle(ctx, cast.shirt, 12, y + 14 - pose.arm, 2, 3);
    rectangle(ctx, cast.skin, 13, y + 17 - pose.arm, 1, 2);
  }
}

function drawSeatedLegs(ctx, cast) {
  rectangle(ctx, INK, 4, 21, 9, 2);
  rectangle(ctx, cast.legs, 5, 21, 6, 1);
  rectangle(ctx, INK, 8, 22, 6, 2);
  rectangle(ctx, cast.cloth, 9, 22, 4, 1);
}

function drawHeldTool(ctx, color, y, tick) {
  rectangle(ctx, INK, 12, y + 16 + tick % 2, 4, 3);
  rectangle(ctx, color, 13, y + 16 + tick % 2, 2, 2);
}

/** Draw a 16 by 24 pixel character, with (x, y) centred at ground level. */
export function drawPerson(ctx, x, y, kind, {
  frame = 0, facing = 1, moving = false, mood = 'idle', seated = false, uniform, tool, gender,
} = {}) {
  const base = CAST[kind] ?? CAST.customer;
  const hair = PLAYER_HAIR[gender]?.[kind];
  const appearance = hair ? { ...base, hair } : base;
  const cast = uniform ? { ...appearance, ...uniform } : appearance;
  const tick = Math.max(0, Math.floor(frame));
  const pose = moving ? WALK[tick % WALK.length] : STAND;
  const seatedOffset = seated && !moving ? 2 : 0;
  const bodyY = pose.bob + seatedOffset;
  const headY = bodyY + (mood === 'tired' ? 1 : 0);
  const blink = !moving && tick % 28 === 19;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(facing < 0 ? -1 : 1, 1);
  ctx.translate(-8, -24);
  if (seatedOffset) {
    drawSeatedLegs(ctx, cast);
  } else {
    drawLeg(ctx, 4, pose.back, cast.legs, '#62575c');
    drawLeg(ctx, 8, pose.front, cast.legs, cast.cloth);
  }
  drawBody(ctx, cast, bodyY);
  drawArms(ctx, cast, bodyY, pose, mood, tick);
  if (tool && !moving) drawHeldTool(ctx, tool, bodyY, tick);
  drawHead(ctx, cast, headY, mood, blink);
  ctx.restore();
}
