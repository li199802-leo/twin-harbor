// Twin Harbor — the three hand-drawn SVG scenes and their differences.
// A classic script (not a module) so game/index.html plays straight from
// file:// with no server and no network.
// Each scene is drawn twice: once plain (left picture) and once with `alt`
// true (right picture), where every difference flips one small detail.
// Coordinates live in a 560 x 420 picture space; markers use the same space.

(() => {
const PICTURE_W = 560;
const PICTURE_H = 420;

const r = (x, y, w, h, fill, rx = 0, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const c = (x, y, rad, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" ${extra}/>`;
const e = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, stroke, w = 3, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<polygon points="${pts}" fill="${fill}" ${extra}/>`;
const text = (x, y, s, size, fill, weight = 700, anchor = 'middle', family = 'Georgia,serif') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" font-family="${family}" letter-spacing="1">${s}</text>`;
const g = (inner, extra = '') => `<g ${extra}>${inner}</g>`;

function cloud(x, y, s, fill, opacity = 0.92) {
  return g(
    e(x, y, 34 * s, 15 * s, fill) + e(x - 24 * s, y + 5 * s, 22 * s, 11 * s, fill) +
    e(x + 26 * s, y + 5 * s, 24 * s, 12 * s, fill) + e(x + 2 * s, y - 9 * s, 22 * s, 13 * s, fill),
    `opacity="${opacity}"`,
  );
}

function gull(x, y, s, stroke = '#33566b') {
  return p(`M ${x - 13 * s} ${y} Q ${x - 5 * s} ${y - 8 * s} ${x} ${y} Q ${x + 5 * s} ${y - 8 * s} ${x + 13 * s} ${y}`,
    'none', `stroke="${stroke}" stroke-width="${2.4 * s}" stroke-linecap="round" fill="none"`);
}

function pine(x, y, s, dark = '#1e4d3f', light = '#2c6b52') {
  return g(
    r(x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#5a3d28') +
    poly(`${x - 20 * s},${y - 8 * s} ${x + 20 * s},${y - 8 * s} ${x},${y - 42 * s}`, dark) +
    poly(`${x - 15 * s},${y - 30 * s} ${x + 15 * s},${y - 30 * s} ${x},${y - 60 * s}`, light) +
    poly(`${x - 10 * s},${y - 50 * s} ${x + 10 * s},${y - 50 * s} ${x},${y - 74 * s}`, dark),
  );
}

function cat(x, y, s, body = '#e8873a', belly = '#f7c489') {
  return g(
    p(`M ${x + 12 * s} ${y - 4 * s} Q ${x + 30 * s} ${y - 16 * s} ${x + 24 * s} ${y - 34 * s}`,
      'none', `stroke="${body}" stroke-width="${6 * s}" stroke-linecap="round" fill="none"`) +
    e(x, y - 12 * s, 17 * s, 14 * s, body) + e(x - 2 * s, y - 8 * s, 10 * s, 9 * s, belly) +
    c(x - 13 * s, y - 30 * s, 11 * s, body) +
    poly(`${x - 22 * s},${y - 36 * s} ${x - 19 * s},${y - 48 * s} ${x - 12 * s},${y - 39 * s}`, body) +
    poly(`${x - 9 * s},${y - 40 * s} ${x - 4 * s},${y - 50 * s} ${x - 2 * s},${y - 38 * s}`, body) +
    c(x - 17 * s, y - 31 * s, 1.7 * s, '#263238') + c(x - 9 * s, y - 31 * s, 1.7 * s, '#263238') +
    p(`M ${x - 15 * s} ${y - 25 * s} Q ${x - 13 * s} ${y - 23 * s} ${x - 11 * s} ${y - 25 * s}`, 'none',
      `stroke="#263238" stroke-width="${1.4 * s}" fill="none" stroke-linecap="round"`),
  );
}

function lampPost(x, y, s, glow = '#ffd98a', lit = true) {
  return g(
    (lit ? c(x, y - 62 * s, 26 * s, glow, 'opacity="0.28"') : '') +
    r(x - 2.5 * s, y - 58 * s, 5 * s, 58 * s, '#2c3e46') +
    poly(`${x - 11 * s},${y - 66 * s} ${x + 11 * s},${y - 66 * s} ${x},${y - 80 * s}`, '#2c3e46') +
    r(x - 8 * s, y - 66 * s, 16 * s, 17 * s, lit ? glow : '#8fa3ad', 3 * s) +
    r(x - 9 * s, y - 4 * s, 18 * s, 5 * s, '#2c3e46', 2 * s),
  );
}

function bunting(x1, y1, x2, y2, sag, colors) {
  const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
  let flags = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    flags += poly(`${bx - 9},${by} ${bx + 9},${by + 2} ${bx},${by + 19}`, colors[i % colors.length]);
  }
  return p(`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`, 'none',
    'stroke="#4a3b2c" stroke-width="2.4" fill="none"') + flags;
}

function house(x, y, w, h, wall, roof, litWindow = true, door = '#7a4a2b') {
  const win = (wx, wy, lit) =>
    r(wx, wy, 20, 24, lit ? '#ffd98a' : '#33566b', 3) +
    line(wx + 10, wy, wx + 10, wy + 24, '#5a3d28', 2.4) + line(wx, wy + 12, wx + 20, wy + 12, '#5a3d28', 2.4) +
    r(wx - 2, wy - 3, 24, 5, roof, 2);
  return g(
    r(x, y, w, h, wall, 4) +
    poly(`${x - 10},${y + 4} ${x + w + 10},${y + 4} ${x + w / 2},${y - h * 0.52}`, roof) +
    r(x + w / 2 - 4, y - h * 0.52 - 14, 9, 20, '#8a5a3b', 2) +
    win(x + 12, y + 22, litWindow) + win(x + w - 32, y + 22, true) +
    r(x + w / 2 - 13, y + h - 46, 26, 46, door, 10) + c(x + w / 2 + 7, y + h - 24, 2.6, '#ffd98a') +
    r(x + 8, y + h - 8, w - 16, 6, 'rgba(0,0,0,0.12)', 3),
  );
}

// ------------------------------------------------------------------ level 1
function harborScene(alt) {
  const flag = alt ? '#1f9e9a' : '#e34b4b';
  const sailStripe = alt ? '' : p('M 168 196 L 214 262 L 172 262 Z', '#e34b4b', 'opacity="0.88"');
  const cottageWindow = !alt;
  let s = '';
  s += `<defs><linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7ec3e8"/><stop offset="0.55" stop-color="#cdeef2"/>
    <stop offset="1" stop-color="#ffe3b3"/></linearGradient>
    <linearGradient id="sea1" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3fa7b8"/><stop offset="1" stop-color="#1d6f8e"/></linearGradient></defs>`;
  s += r(0, 0, 560, 420, 'url(#sky1)');
  // sun with rays
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    rays += line(92 + Math.cos(a) * 40, 84 + Math.sin(a) * 40, 92 + Math.cos(a) * 52, 84 + Math.sin(a) * 52, '#ffb84d', 5);
  }
  s += rays + c(92, 84, 34, '#ffd166') + c(92, 84, 27, '#ffe29a');
  s += cloud(215, 62, 0.9, '#ffffff') + cloud(360, 44, 0.7, '#ffffff', 0.85) + cloud(478, 96, 0.62, '#fff6e8', 0.8);
  s += gull(252, 108, 1) + gull(398, 128, 0.8);
  if (alt) s += gull(306, 72, 1.05);
  // distant hills + headland
  s += p('M0 252 Q90 196 190 238 T400 226 T560 240 V420 H0 Z', '#7fb08a', 'opacity="0.65"');
  s += p('M0 272 Q120 228 250 262 T560 258 V420 H0 Z', '#5d9973', 'opacity="0.8"');
  // sea
  s += r(0, 286, 560, 134, 'url(#sea1)');
  for (let i = 0; i < 26; i++) {
    const x = 18 + ((i * 83) % 520), y = 300 + ((i * 37) % 104);
    s += p(`M ${x} ${y} q 10 -6 20 0 q 10 6 20 0`, 'none',
      'stroke="#bfeaf2" stroke-width="2.6" fill="none" opacity="0.55" stroke-linecap="round"');
  }
  s += e(92, 330, 46, 7, '#ffd166', 'opacity="0.35"') + e(92, 356, 34, 6, '#ffd166', 'opacity="0.28"') +
       e(92, 382, 24, 5, '#ffd166', 'opacity="0.22"');
  // lighthouse on rocks (right)
  s += poly('428,318 478,268 540,282 560,318 560,344 428,344', '#6b7c86') +
       poly('452,318 492,282 528,300 540,318', '#8496a1');
  s += poly('476,276 484,150 508,150 516,276', '#f6f1e7') +
       poly('479,240 513,240 515,268 477,268', '#e34b4b') +
       poly('482,196 510,196 511,220 481,220', '#e34b4b') +
       poly('485,156 507,156 508,176 484,176', '#e34b4b') +
       r(480, 128, 32, 24, '#33566b', 4) + r(486, 133, 20, 14, '#ffe29a', 3) +
       poly('474,130 518,130 496,106', '#c0392b') +
       line(496, 106, 496, 78, '#4a3b2c', 3.4) +
       poly(`496,78 496,96 524,87`, flag) +
       r(489, 248, 14, 28, '#33566b', 6);
  // cottages (left shore)
  s += p('M0 300 Q70 282 150 296 L150 340 L0 340 Z', '#e8d9b0');
  s += house(18, 222, 86, 76, '#fdf3dd', '#c96f4a', cottageWindow, '#2c7a7b');
  s += house(112, 240, 66, 60, '#fbe3e0', '#7a5aa0', true, '#7a4a2b');
  // big sailboat (centre)
  s += g(
    line(168, 186, 168, 292, '#5a3d28', 5) +
    poly('174,192 174,266 226,266', '#fffaf0') + sailStripe +
    poly('162,204 162,266 122,266', '#ffe9c9') +
    poly('104,278 238,278 216,306 128,306', '#b5533c') +
    r(104, 272, 134, 10, '#8a3b28', 4) +
    c(146, 290, 6, '#fdf3dd') + c(176, 290, 6, '#fdf3dd') + c(206, 290, 6, '#fdf3dd') +
    e(172, 318, 66, 7, '#ffffff', 'opacity="0.3"'),
  );
  // little rowboat
  s += g(
    poly('300,330 368,330 352,350 314,350', '#2c7a7b') + r(298, 324, 72, 9, '#1f5c5d', 4) +
    line(334, 324, 366, 306, '#8a5a3b', 4) + e(334, 358, 42, 6, '#ffffff', 'opacity="0.28"'),
  );
  // jumping fish
  s += g(p('M 262 366 Q 282 338 306 362 Q 284 354 262 366 Z', '#f2a65a') +
         poly('262,366 248,354 250,374', '#e8873a') + c(296, 357, 2.6, '#263238') +
         e(282, 374, 24, 5, '#ffffff', 'opacity="0.4"'));
  // buoy (missing in alt)
  if (!alt) {
    s += g(poly('418,338 442,338 436,368 424,368', '#e34b4b') +
           r(416, 348, 28, 9, '#fdf3dd', 3) + c(430, 332, 7, '#ffd166') +
           e(430, 376, 22, 5, '#ffffff', 'opacity="0.35"'));
  } else {
    s += e(430, 376, 22, 5, '#ffffff', 'opacity="0.18"');
  }
  // dock (foreground)
  s += r(0, 384, 560, 36, '#8a5a3b');
  for (let x = 8; x < 560; x += 46) s += line(x, 386, x, 418, '#6f4527', 3);
  s += r(0, 380, 560, 8, '#a9713f');
  for (const x of [40, 210, 392, 528]) s += r(x, 356, 12, 30, '#6f4527', 3);
  // pier sign
  s += g(r(330, 322, 10, 62, '#6f4527') + r(298, 288, 76, 38, '#fdf3dd', 7) +
         r(298, 288, 76, 38, 'none', 7, 'stroke="#8a5a3b" stroke-width="4" fill="none"') +
         text(336, 314, alt ? 'PIER 6' : 'PIER 9', 21, '#33566b'));
  // barrels + crates + rope
  s += g(r(452, 348, 30, 38, '#a9713f', 7) + line(452, 360, 482, 360, '#6f4527', 4) + line(452, 374, 482, 374, '#6f4527', 4) +
         r(486, 356, 34, 30, '#c98d54', 3) + line(486, 356, 520, 386, '#8a5a3b', 3) + line(520, 356, 486, 386, '#8a5a3b', 3) +
         e(70, 392, 30, 9, 'none', 'stroke="#d9b380" stroke-width="5" fill="none"') +
         e(70, 392, 19, 6, 'none', 'stroke="#c49a5e" stroke-width="4" fill="none"'));
  s += lampPost(196, 388, 0.82, '#ffd98a', false);
  s += bunting(46, 330, 196, 318, 26, ['#e34b4b', '#ffd166', '#2c7a7b', '#f2a65a']);
  if (!alt) s += cat(252, 392, 0.95);
  else s += e(252, 390, 26, 6, 'rgba(0,0,0,0.15)');
  return s;
}

// ------------------------------------------------------------------ level 2
function marketScene(alt) {
  const awning = alt ? '#1f9e9a' : '#e34b4b';
  let s = '';
  s += `<defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fd0f0"/><stop offset="0.6" stop-color="#d8f2ee"/>
    <stop offset="1" stop-color="#fff0d0"/></linearGradient></defs>`;
  s += r(0, 0, 560, 420, 'url(#sky2)');
  s += c(496, 58, 26, '#ffd166') + c(496, 58, 20, '#ffe29a');
  s += cloud(96, 52, 0.8, '#ffffff') + cloud(392, 40, 0.62, '#ffffff', 0.85);
  s += gull(196, 74, 0.85, '#4a6b7c');
  // clock tower (centre back)
  const hourA = alt ? 2.85 : 5.24, minA = alt ? 5.24 : 1.05;
  s += g(
    r(248, 92, 64, 210, '#f3e2c2', 5) + poly('240,96 320,96 280,44', '#7a5aa0') +
    c(280, 38, 7, '#ffd166') + r(266, 196, 28, 44, '#8a5a3b', 12) +
    c(280, 132, 27, '#fffaf0') + c(280, 132, 27, 'none', 'stroke="#8a5a3b" stroke-width="5" fill="none"') +
    line(280, 132, 280 + Math.cos(hourA) * 14, 132 + Math.sin(hourA) * 14, '#33566b', 5) +
    line(280, 132, 280 + Math.cos(minA) * 20, 132 + Math.sin(minA) * 20, '#33566b', 3.6) +
    c(280, 132, 3.6, '#e34b4b') +
    r(264, 240, 32, 24, '#ffd98a', 4) + line(280, 240, 280, 264, '#8a5a3b', 3),
  );
  // left buildings
  s += g(r(0, 118, 128, 196, '#fbe3e0') + poly('-6,122 134,122 64,74', '#c96f4a') +
         r(18, 146, 30, 38, '#33566b', 4) + r(76, 146, 30, 38, '#ffd98a', 4) +
         line(33, 146, 33, 184, '#fbe3e0', 3) + line(91, 146, 91, 184, '#fbe3e0', 3) +
         r(14, 196, 100, 12, '#c96f4a', 4));
  s += g(r(118, 152, 104, 162, '#fdf3dd') + poly('112,156 228,156 170,112', '#2c7a7b') +
         r(138, 178, 26, 34, '#ffd98a', 4) + r(182, 178, 26, 34, '#33566b', 4));
  // right buildings
  s += g(r(430, 108, 130, 206, '#e3f0e8') + poly('424,112 566,112 495,62', '#8a5aa0') +
         r(452, 138, 30, 38, '#ffd98a', 4) + r(506, 138, 30, 38, '#33566b', 4) +
         r(446, 188, 100, 12, '#8a5aa0', 4));
  s += g(r(338, 156, 102, 158, '#fdeeda') + poly('332,160 446,160 389,118', '#e8873a') +
         r(356, 182, 26, 34, '#33566b', 4) + r(398, 182, 26, 34, '#ffd98a', 4));
  // cat in right window (missing in alt)
  if (!alt) s += cat(521, 218, 0.62, '#5b6b7a', '#aebfc9');
  s += r(506, 212, 30, 7, '#8a5aa0', 3);
  // street
  s += p('M0 314 L560 314 L560 420 L0 420 Z', '#d9c39a');
  for (let i = 0; i < 14; i++) {
    const x = 16 + ((i * 97) % 520), y = 336 + ((i * 29) % 70);
    s += e(x, y, 26, 7, '#c9ae7e', 'opacity="0.7"');
  }
  s += p('M196 314 L364 314 L430 420 L130 420 Z', '#e8d5ae');
  // bunting across the lane
  s += bunting(20, 150, 248, 118, 34, ['#e34b4b', '#ffd166', '#1f9e9a', '#f2a65a', '#7a5aa0']);
  s += bunting(312, 118, 544, 142, 34, ['#1f9e9a', '#f2a65a', '#e34b4b', '#ffd166', '#7a5aa0']);
  // hanging lanterns (extra one in alt)
  const lantern = (x, y, col) => g(line(x, y - 26, x, y - 12, '#4a3b2c', 2.4) +
    e(x, y, 13, 16, col) + line(x - 13, y, x + 13, y, 'rgba(0,0,0,0.18)', 2.4) +
    r(x - 5, y - 17, 10, 5, '#8a5a3b', 2) + line(x, y + 16, x, y + 26, '#e34b4b', 3));
  s += lantern(150, 138, '#ffb84d') + lantern(408, 132, '#ff8fa3');
  s += lantern(462, 122, alt ? '#7fd1c8' : '#ffb84d');
  // bakery stall (left foreground) with striped awning
  let stripes = '';
  for (let i = 0; i < 6; i++) {
    stripes += poly(`${34 + i * 30},216 ${64 + i * 30},216 ${70 + i * 30},248 ${28 + i * 30},248`,
      i % 2 ? '#fffaf0' : awning);
  }
  s += g(r(40, 248, 8, 96, '#6f4527') + r(196, 248, 8, 96, '#6f4527') + stripes +
         r(30, 312, 184, 16, '#8a5a3b', 4) + r(38, 328, 168, 52, '#a9713f', 4) +
         text(122, 362, 'BAKERY', 20, '#fff3d6'));
  // bread on the counter
  for (let i = 0; i < 4; i++) {
    s += e(66 + i * 40, 304, 16, 10, '#e8a856') + line(58 + i * 40, 298, 66 + i * 40, 306, '#c47f35', 2.6);
  }
  s += g(c(196, 300, 11, '#f2a65a') + c(196, 300, 6, '#ffd98a'));
  // flower stall (right foreground)
  s += g(r(356, 252, 8, 92, '#6f4527') + r(512, 252, 8, 92, '#6f4527'));
  let stripes2 = '';
  for (let i = 0; i < 6; i++) {
    stripes2 += poly(`${348 + i * 30},220 ${378 + i * 30},220 ${384 + i * 30},252 ${342 + i * 30},252`,
      i % 2 ? '#fffaf0' : '#7a5aa0');
  }
  s += stripes2 + r(344, 316, 188, 16, '#8a5a3b', 4) + r(352, 332, 172, 48, '#96703f', 4) +
       text(438, 364, 'FLOWERS', 19, '#fff3d6');
  const flowerCol = alt ? '#9b6dd6' : '#ff7fa5';
  for (let i = 0; i < 5; i++) {
    const x = 376 + i * 34;
    s += poly(`${x - 11},316 ${x + 11},316 ${x + 7},292 ${x - 7},292`, '#b5533c') +
         c(x - 7, 284, 8, flowerCol) + c(x + 7, 284, 8, flowerCol) + c(x, 274, 9, flowerCol) +
         c(x, 282, 4, '#ffd166');
  }
  // open/closed sign on flower stall post
  s += g(r(352, 258, 58, 26, alt ? '#33566b' : '#fdf3dd', 6) +
         text(381, 276, alt ? 'CLOSED' : 'OPEN', 13, alt ? '#ffd98a' : '#2c7a7b', 800, 'middle', 'Verdana,sans-serif'));
  // crates (3 vs 2)
  const crate = (x, y) => g(r(x, y, 40, 34, '#c98d54', 3) +
    line(x, y, x + 40, y + 34, '#8a5a3b', 3) + line(x + 40, y, x, y + 34, '#8a5a3b', 3));
  s += crate(486, 366) + crate(486, 332);
  if (!alt) s += crate(486, 298);
  s += g(c(506, 292, 9, '#e34b4b') + c(492, 296, 8, '#f2a65a') + c(520, 296, 8, '#ffd166'));
  // bicycle leaning centre-left
  s += g(
    c(252, 378, 21, 'none', 'stroke="#33566b" stroke-width="4" fill="none"') +
    c(312, 378, 21, 'none', 'stroke="#33566b" stroke-width="4" fill="none"') +
    line(252, 378, 280, 342, '#e34b4b', 4.4) + line(280, 342, 312, 378, '#e34b4b', 4.4) +
    line(252, 378, 292, 378, '#e34b4b', 4.4) + line(280, 342, 292, 378, '#c0392b', 4) +
    line(312, 378, 306, 340, '#33566b', 4) + line(296, 338, 316, 338, '#33566b', 4.4) +
    r(268, 334, 24, 7, '#5a3d28', 3) +
    r(316, 346, 26, 20, '#c98d54', 3) + c(329, 344, 7, '#ff7fa5') + c(320, 348, 6, '#ffd166'));
  s += lampPost(232, 356, 0.9, '#ffd98a', false);
  s += pine(24, 330, 0.72) + pine(540, 322, 0.6);
  return s;
}

// ------------------------------------------------------------------ level 3
function stationScene(alt) {
  let s = '';
  s += `<defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#16263f"/><stop offset="0.6" stop-color="#274264"/>
    <stop offset="1" stop-color="#3d5a7a"/></linearGradient></defs>`;
  s += r(0, 0, 560, 420, 'url(#sky3)');
  // stars (deterministic scatter)
  for (let i = 0; i < 60; i++) {
    const x = 12 + ((i * 137) % 536), y = 10 + ((i * 61) % 150);
    s += c(x, y, i % 5 === 0 ? 2.2 : 1.3, '#eaf4ff', `opacity="${0.45 + (i % 4) * 0.14}"`);
  }
  // moon: full vs crescent
  s += c(86, 76, 44, '#f7ead0', 'opacity="0.18"') + c(86, 76, 30, '#f7ead0');
  if (alt) s += c(102, 66, 26, '#1c3050');
  else s += c(76, 66, 6, '#e8d9b8') + c(96, 86, 4.4, '#e8d9b8') + c(84, 92, 3.2, '#e8d9b8');
  // one big sparkle star (missing in alt)
  if (!alt) {
    s += g(poly('216,34 222,52 240,58 222,64 216,82 210,64 192,58 210,52', '#ffe9a8') +
           c(216, 58, 4, '#fff6d8'));
  }
  s += cloud(330, 58, 0.8, '#2c4a6e', 0.85) + cloud(472, 92, 0.66, '#2c4a6e', 0.8);
  // mountains + pines
  s += p('M0 236 L90 150 L170 222 L260 138 L350 226 L440 156 L560 232 V420 H0 Z', '#223c58');
  s += poly('246,156 260,138 276,158 266,152 258,162 250,150', '#eaf4ff') +
       poly('78,166 90,150 104,168 94,160 86,170', '#eaf4ff');
  s += pine(30, 268, 1.05, '#14332a', '#1e4d3f') + pine(66, 280, 0.8, '#14332a', '#1e4d3f') +
       pine(528, 272, 0.95, '#14332a', '#1e4d3f') + pine(494, 284, 0.7, '#14332a', '#1e4d3f');
  // station building (centre-left)
  const hourA = alt ? 0.52 : 3.67, minA = alt ? 3.67 : 0.52;
  s += g(
    r(118, 196, 208, 118, '#f0dfC4'.toLowerCase(), 5) +
    poly('104,200 340,200 300,156 144,156', '#8a4a3b') +
    r(196, 128, 52, 34, '#f0dfc4', 4) + poly('190,130 254,130 222,104', '#8a4a3b') +
    c(222, 146, 15, '#fffaf0') + c(222, 146, 15, 'none', 'stroke="#8a5a3b" stroke-width="4" fill="none"') +
    line(222, 146, 222 + Math.cos(hourA) * 8, 146 + Math.sin(hourA) * 8, '#33566b', 4) +
    line(222, 146, 222 + Math.cos(minA) * 11, 146 + Math.sin(minA) * 11, '#33566b', 3) +
    r(150, 172, 144, 24, '#33566b', 6) + text(222, 189, 'MOONVALE', 17, '#ffd98a') +
    r(140, 222, 36, 44, '#ffd98a', 4) + line(158, 222, 158, 266, '#8a5a3b', 3) +
    r(268, 222, 36, 44, '#ffd98a', 4) + line(286, 222, 286, 266, '#8a5a3b', 3) +
    r(202, 230, 40, 84, '#5a3d28', 16) + c(234, 274, 3, '#ffd166') +
    r(196, 218, 52, 14, '#33566b', 5));
  // poster on station wall
  s += g(r(132, 276, 34, 42, '#fdf3dd', 3) + c(149, 290, 8, '#f2a65a') +
         poly('136,314 149,298 162,314', '#2c7a7b') + line(139, 306, 159, 306, '#8a5a3b', 2.4));
  // platform
  s += r(0, 314, 560, 106, '#4a4238') + r(0, 314, 560, 12, '#6b5f4e');
  for (let x = 10; x < 560; x += 42) s += r(x, 332, 26, 5, '#ffd98a', 2, 'opacity="0.75"');
  // tracks (foreground)
  s += r(0, 384, 560, 36, '#38302a');
  for (let x = 6; x < 560; x += 34) s += r(x, 388, 20, 28, '#54463a', 3);
  s += line(0, 394, 560, 394, '#aebfc9', 4) + line(0, 410, 560, 410, '#aebfc9', 4);
  // train (right)
  s += g(
    r(352, 216, 196, 92, '#2c6e7b', 14) + r(352, 216, 196, 26, '#1f525c', 12) +
    r(344, 296, 212, 16, '#263238', 6) +
    poly('548,232 548,308 524,308 524,232', '#35808f'));
  for (let i = 0; i < 4; i++) {
    const lit = !(alt && i === 2);
    s += r(368 + i * 44, 252, 32, 34, lit ? '#ffd98a' : '#22384a', 6) +
         (lit && i === 1 ? c(368 + i * 44 + 16, 272, 7, '#8a5a3b') + e(368 + i * 44 + 16, 284, 9, 6, '#c96f4a') : '');
  }
  s += g(c(386, 322, 15, '#263238') + c(386, 322, 6, '#aebfc9') +
         c(478, 322, 15, '#263238') + c(478, 322, 6, '#aebfc9') +
         c(536, 262, 8, '#ffe9a8') + c(536, 262, 15, '#ffe9a8', 'opacity="0.3"') +
         text(450, 236, 'NIGHT OWL LINE', 13, '#cfe8ec', 800, 'middle', 'Verdana,sans-serif'));
  // signal (red vs green)
  s += g(r(508, 196, 7, 118, '#263238') + r(496, 152, 30, 52, '#263238', 8) +
         c(511, 166, 9, alt ? '#5a2b2b' : '#ff5a4e') +
         c(511, 166, 15, '#ff5a4e', alt ? 'opacity="0"' : 'opacity="0.3"') +
         c(511, 190, 9, alt ? '#3ddc84' : '#274a38') +
         c(511, 190, 15, '#3ddc84', alt ? 'opacity="0.3"' : 'opacity="0"'));
  // owl on a post (missing in alt)
  s += g(r(88, 196, 8, 118, '#5a3d28') + r(66, 186, 52, 14, '#8a5a3b', 5) +
         text(92, 197, 'PLATFORM 2', 10, '#fff3d6', 800, 'middle', 'Verdana,sans-serif'));
  if (!alt) {
    s += g(e(92, 162, 15, 19, '#8a6a4a') + e(92, 168, 10, 12, '#e8d9b8') +
           c(86, 152, 6.4, '#fffaf0') + c(98, 152, 6.4, '#fffaf0') +
           c(86, 152, 3, '#263238') + c(98, 152, 3, '#263238') +
           poly('88,158 96,158 92,164', '#f2a65a') +
           poly('79,142 84,132 88,144', '#8a6a4a') + poly('105,142 100,132 96,144', '#8a6a4a') +
           line(86, 180, 86, 187, '#f2a65a', 3) + line(98, 180, 98, 187, '#f2a65a', 3));
  }
  // lamps, bench, suitcases
  s += lampPost(120, 356, 1.0) + lampPost(330, 356, 1.0);
  s += g(r(226, 338, 92, 10, '#8a5a3b', 4) + r(226, 322, 92, 8, '#a9713f', 4) +
         r(234, 348, 8, 22, '#5a3d28') + r(302, 348, 8, 22, '#5a3d28'));
  const caseCol = alt ? '#3a6ea8' : '#c0392b';
  s += g(r(150, 344, 52, 38, caseCol, 7) + line(150, 356, 202, 356, 'rgba(0,0,0,0.25)', 4) +
         p('M 166 344 Q 176 330 186 344', 'none', 'stroke="#5a3d28" stroke-width="5" fill="none"') +
         r(168, 362, 16, 11, '#ffd98a', 2) +
         r(206, 356, 38, 28, '#2c7a7b', 6) + line(206, 366, 244, 366, 'rgba(0,0,0,0.25)', 3.4));
  s += cat(292, 376, 0.8, '#3d4a57', '#7d8f9e');
  return s;
}

const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor Dawn',
    tagline: 'Gulls, sails and one very smug cat.',
    par: 90,
    draw: harborScene,
    diffs: [
      { x: 508, y: 87, r: 30, label: 'the lighthouse flag changed colour' },
      { x: 306, y: 72, r: 30, label: 'an extra seagull appeared' },
      { x: 192, y: 232, r: 36, label: 'the sail lost its red stripe' },
      { x: 40, y: 256, r: 30, label: 'a cottage window went dark' },
      { x: 430, y: 350, r: 30, label: 'the buoy vanished' },
      { x: 252, y: 366, r: 34, label: 'the dock cat wandered off' },
      { x: 336, y: 307, r: 36, label: 'the pier number changed' },
    ],
  },
  {
    id: 'market',
    name: 'Market Lane',
    tagline: 'Fresh bread, bright flowers, sneaky details.',
    par: 105,
    draw: marketScene,
    diffs: [
      { x: 122, y: 232, r: 44, label: 'the bakery awning changed colour' },
      { x: 462, y: 122, r: 30, label: 'a lantern changed colour' },
      { x: 280, y: 132, r: 34, label: 'the clock shows a different time' },
      { x: 521, y: 198, r: 30, label: 'the window cat slipped away' },
      { x: 444, y: 292, r: 44, label: 'the flowers changed colour' },
      { x: 381, y: 271, r: 34, label: 'the sign flipped to CLOSED' },
      { x: 506, y: 315, r: 32, label: 'a crate went missing' },
    ],
  },
  {
    id: 'station',
    name: 'Moonvale Station',
    tagline: 'The last train, one owl, and a changing moon.',
    par: 120,
    draw: stationScene,
    diffs: [
      { x: 86, y: 76, r: 38, label: 'the moon became a crescent' },
      { x: 216, y: 58, r: 30, label: 'the brightest star faded' },
      { x: 472, y: 269, r: 30, label: 'a train window went dark' },
      { x: 511, y: 178, r: 34, label: 'the signal turned green' },
      { x: 222, y: 146, r: 28, label: 'the station clock changed' },
      { x: 176, y: 363, r: 36, label: 'the suitcase changed colour' },
      { x: 92, y: 160, r: 32, label: 'the owl flew away' },
    ],
  },
];

window.TwinHarborScenes = { LEVELS, PICTURE_W, PICTURE_H };
})();
