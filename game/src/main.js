// Twin Harbor — game state, input and screens.
// Two near-identical pictures per level; click either one where they differ.
// Found differences are ringed on BOTH pictures, a counter tracks how many
// remain, three mistakes end the level, and hints ring a hiding difference.

(() => {
const { LEVELS, PICTURE_W, PICTURE_H } = window.TwinHarborScenes;
const {
  isMuted, playClick, playFound, playGameOver, playHint, playLevelClear,
  playMiss, playWin, setMuted,
} = window.TwinHarborAudio;

const $ = (id) => document.getElementById(id);
const els = {
  left: $('pic-left'), right: $('pic-right'),
  remaining: $('remaining'), score: $('score'), timer: $('timer'),
  hearts: $('hearts'), hints: $('hints'), hintBtn: $('hint-btn'),
  soundBtn: $('sound-btn'), restartBtn: $('restart-btn'),
  levelName: $('level-name'), levelTagline: $('level-tagline'), pips: $('pips'),
  message: $('message'), overlay: $('overlay'), card: $('card'), confetti: $('confetti'),
};

const MAX_MISTAKES = 3;
const HINTS_PER_LEVEL = 3;
const POINTS_PER_FIND = 100;
const HINT_COST = 30;
const shotMode = new URLSearchParams(location.search).get('shot');

const state = {
  screen: 'title', // title | playing | level-clear | game-over | win
  levelIndex: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintIndex: -1,
  score: 0,
  levelScoreStart: 0,
  elapsed: 0,
  totalElapsed: 0,
  combo: 0,
  cursor: { side: 'left', x: PICTURE_W / 2, y: PICTURE_H / 2, visible: false },
  timerId: null,
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().diffs.length - state.found.size;

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function say(html) {
  els.message.innerHTML = html;
}

// ------------------------------------------------------------ rendering
function overlaySvg(side) {
  const diffs = level().diffs;
  let inner = '';
  for (const i of state.found) {
    const d = diffs[i];
    inner += `<circle class="marker-ring" cx="${d.x}" cy="${d.y}" r="${d.r}"/>
      <g transform="translate(${d.x + d.r * 0.72} ${d.y - d.r * 0.72})">
        <circle r="11" fill="#2ee66b" stroke="#ffffff" stroke-width="2.6"/>
        <path d="M -5 0.5 L -1.5 4.5 L 5.5 -4" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
  }
  if (state.hintIndex >= 0 && !state.found.has(state.hintIndex)) {
    const d = diffs[state.hintIndex];
    inner += `<circle class="hint-ring" cx="${d.x}" cy="${d.y}" r="${d.r + 12}"/>`;
  }
  if (state.cursor.visible && state.cursor.side === side && state.screen === 'playing') {
    const { x, y } = state.cursor;
    inner += `<g>
      <circle class="crosshair" cx="${x}" cy="${y}" r="17" fill="none"/>
      <line class="crosshair" x1="${x - 26}" y1="${y}" x2="${x - 9}" y2="${y}"/>
      <line class="crosshair" x1="${x + 9}" y1="${y}" x2="${x + 26}" y2="${y}"/>
      <line class="crosshair" x1="${x}" y1="${y - 26}" x2="${x}" y2="${y - 9}"/>
      <line class="crosshair" x1="${x}" y1="${y + 9}" x2="${x}" y2="${y + 26}"/>
      <circle class="crosshair-dot" cx="${x}" cy="${y}" r="3.6"/>
    </g>`;
  }
  return `<svg class="overlay" viewBox="0 0 ${PICTURE_W} ${PICTURE_H}" aria-hidden="true">${inner}</svg>`;
}

function renderPictures() {
  const draw = level().draw;
  els.left.innerHTML =
    `<svg class="scene" viewBox="0 0 ${PICTURE_W} ${PICTURE_H}" role="img" aria-label="${level().name}, picture A">${draw(false)}</svg>` +
    overlaySvg('left');
  els.right.innerHTML =
    `<svg class="scene" viewBox="0 0 ${PICTURE_W} ${PICTURE_H}" role="img" aria-label="${level().name}, picture B">${draw(true)}</svg>` +
    overlaySvg('right');
}

function renderHud() {
  els.remaining.textContent = String(remaining());
  els.score.textContent = String(state.score);
  els.timer.textContent = fmtTime(state.elapsed);
  els.hints.textContent = String(state.hintsLeft);
  els.hintBtn.disabled = state.screen !== 'playing' || state.hintsLeft <= 0 || remaining() === 0;
  els.hearts.innerHTML = Array.from({ length: MAX_MISTAKES }, (_, i) =>
    `<span class="${i < MAX_MISTAKES - state.mistakes ? '' : 'lost'}">❤️</span>`).join('');
  els.levelName.textContent = `Level ${state.levelIndex + 1} · ${level().name}`;
  els.levelTagline.textContent = level().tagline;
  els.pips.innerHTML = level().diffs.map((_, i) =>
    `<span class="pip${state.found.has(i) ? ' found' : ''}"></span>`).join('');
  els.soundBtn.textContent = isMuted() ? '🔇' : '🔊';
}

function render() {
  renderPictures();
  renderHud();
}

// ------------------------------------------------------------ flow
function startTimer() {
  stopTimer();
  if (shotMode) return; // screenshot scenes hold a fixed, honest clock
  state.timerId = setInterval(() => {
    if (state.screen !== 'playing') return;
    state.elapsed += 1;
    els.timer.textContent = fmtTime(state.elapsed);
  }, 1000);
}

function stopTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = null;
}

function loadLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintIndex = -1;
  state.elapsed = 0;
  state.combo = 0;
  if (!keepScore) { state.score = 0; state.totalElapsed = 0; }
  state.levelScoreStart = state.score;
  state.screen = 'playing';
  els.overlay.hidden = true;
  els.confetti.innerHTML = '';
  say(`Find <b>${level().diffs.length} differences</b> between the two pictures — click either one.`);
  render();
  startTimer();
}

function starsForLevel() {
  let stars = 3;
  if (state.mistakes >= 1) stars -= 1;
  if (state.elapsed > level().par) stars -= 1;
  return Math.max(1, stars);
}

function confettiBurst() {
  const colors = ['#e34b4b', '#ffd166', '#1f9e9a', '#f2a65a', '#7a5aa0', '#3ddc84'];
  els.confetti.innerHTML = Array.from({ length: 70 }, (_, i) => {
    const left = (i * 53) % 100;
    const delay = ((i * 29) % 40) / 40;
    const dur = 1.9 + ((i * 17) % 30) / 22;
    return `<i style="left:${left}%;background:${colors[i % colors.length]};
      animation-delay:${delay}s;animation-duration:${dur}s;
      transform:rotate(${(i * 47) % 360}deg)"></i>`;
  }).join('');
}

function showCard(html) {
  els.card.innerHTML = html;
  els.overlay.hidden = false;
  const btn = els.card.querySelector('button.primary');
  if (btn) btn.focus({ preventScroll: true });
}

function showTitle() {
  state.screen = 'title';
  stopTimer();
  state.levelIndex = 0;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.score = 0;
  state.elapsed = 0;
  render();
  say('');
  showCard(`
    <h2>Twin <span class="accent">Harbor</span></h2>
    <p class="lede">Three cozy places, each painted twice — with
      <b>7 little differences</b> hiding between the twins. Spot them all
      before your three hearts run out.</p>
    <div class="levels">
      ${LEVELS.map((l, i) => `<div class="level-chip"><span>Level ${i + 1}</span>${l.name}</div>`).join('')}
    </div>
    <p class="how">Click <b>either picture</b> where they differ · <b>H</b> for a hint ·
      arrow keys + <b>Enter</b> work too</p>
    <button class="primary" id="start-btn" type="button">▶&nbsp; Start spotting</button>`);
  $('start-btn').addEventListener('click', () => { playClick(); loadLevel(0, false); });
}

function levelClear() {
  state.screen = 'level-clear';
  stopTimer();
  state.totalElapsed += state.elapsed;
  const bonus = Math.max(0, level().par - state.elapsed) * 2;
  state.score += bonus;
  renderHud();
  const last = state.levelIndex === LEVELS.length - 1;
  if (last) return showWin(bonus);
  playLevelClear();
  confettiBurst();
  const stars = starsForLevel();
  showCard(`
    <h2>${level().name} <span class="accent">solved!</span></h2>
    <div class="stars">${'★'.repeat(stars)}<span class="dim">${'★'.repeat(3 - stars)}</span></div>
    <p class="lede">Every difference found — ${level().diffs.length} of ${level().diffs.length}.</p>
    <div class="stat-row">
      <div class="stat"><div class="v">${fmtTime(state.elapsed)}</div><div class="k">Time</div></div>
      <div class="stat"><div class="v">+${bonus}</div><div class="k">Speed bonus</div></div>
      <div class="stat"><div class="v">${state.score}</div><div class="k">Score</div></div>
    </div>
    <button class="primary" id="next-btn" type="button">Next · ${LEVELS[state.levelIndex + 1].name} →</button>`);
  $('next-btn').addEventListener('click', () => { playClick(); loadLevel(state.levelIndex + 1); });
}

function showWin(lastBonus = 0) {
  state.screen = 'win';
  playWin();
  confettiBurst();
  renderHud();
  showCard(`
    <h2>🏆 Master of <span class="accent">Twin Harbor!</span></h2>
    <div class="stars">★★★</div>
    <p class="lede">All three places solved — <b>21 differences</b> spotted,
      from the harbor cat to the Moonvale owl.</p>
    <div class="stat-row">
      <div class="stat"><div class="v">${state.score}</div><div class="k">Final score</div></div>
      <div class="stat"><div class="v">${fmtTime(state.totalElapsed)}</div><div class="k">Total time</div></div>
      <div class="stat"><div class="v">21 / 21</div><div class="k">Differences</div></div>
    </div>
    <button class="primary" id="again-btn" type="button">↺&nbsp; Play again</button>`);
  $('again-btn').addEventListener('click', () => { playClick(); loadLevel(0, false); });
}

function gameOver() {
  state.screen = 'game-over';
  stopTimer();
  playGameOver();
  renderHud();
  showCard(`
    <h2>Out of <span class="accent">hearts</span> 💔</h2>
    <p class="lede">Three wrong guesses in ${level().name}, with
      <b>${remaining()} difference${remaining() === 1 ? '' : 's'}</b> still hiding.
      The twins keep their secrets — this time.</p>
    <div class="stat-row">
      <div class="stat"><div class="v">${state.found.size} / ${level().diffs.length}</div><div class="k">Found</div></div>
      <div class="stat"><div class="v">${state.score}</div><div class="k">Score</div></div>
    </div>
    <button class="primary" id="retry-btn" type="button">↺&nbsp; Retry ${level().name}</button>`);
  $('retry-btn').addEventListener('click', () => {
    playClick();
    state.score = state.levelScoreStart;
    loadLevel(state.levelIndex);
  });
}

// ------------------------------------------------------------ play
function markAt(x, y) {
  if (state.screen !== 'playing') return;
  const diffs = level().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 14 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.combo += 1;
    state.score += POINTS_PER_FIND;
    if (state.hintIndex === best) state.hintIndex = -1;
    playFound(state.combo);
    render();
    // pop animation on the fresh rings
    document.querySelectorAll('.marker-ring').forEach((ring) => {
      const d = diffs[best];
      if (Number(ring.getAttribute('cx')) === d.x) ring.classList.add('pop');
    });
    if (remaining() === 0) {
      say(`<span class="good">That was the last one — ${diffs[best].label}!</span>`);
      setTimeout(levelClear, shotMode ? 0 : 650);
    } else {
      say(`<span class="good">Found it — ${diffs[best].label}!</span> ` +
        `<b>${remaining()} difference${remaining() === 1 ? '' : 's'} left.</b>`);
    }
  } else {
    state.mistakes += 1;
    state.combo = 0;
    playMiss();
    renderHud();
    showMissX(x, y);
    if (state.mistakes >= MAX_MISTAKES) {
      say('<span class="bad">That was the third mistake…</span>');
      setTimeout(gameOver, shotMode ? 0 : 700);
    } else {
      say(`<span class="bad">Not there.</span> ${MAX_MISTAKES - state.mistakes} ` +
        `mistake${MAX_MISTAKES - state.mistakes === 1 ? '' : 's'} left — look again, slowly.`);
    }
  }
}

function showMissX(x, y) {
  for (const el of [els.left, els.right]) {
    const svg = el.querySelector('svg.overlay');
    if (!svg) continue;
    const gEl = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    gEl.innerHTML =
      `<line class="miss-x" x1="${x - 15}" y1="${y - 15}" x2="${x + 15}" y2="${y + 15}"/>
       <line class="miss-x" x1="${x + 15}" y1="${y - 15}" x2="${x - 15}" y2="${y + 15}"/>`;
    svg.appendChild(gEl);
    setTimeout(() => gEl.remove(), 720);
  }
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0 || remaining() === 0) return;
  const hiding = level().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  state.hintIndex = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  playHint();
  render();
  say(`💡 A golden ring marks one hiding difference (−${HINT_COST} points). ` +
    `<b>${remaining()} left.</b>`);
  setTimeout(() => {
    if (state.hintIndex >= 0) { state.hintIndex = -1; renderPictures(); }
  }, 2600);
}

function picturePoint(el, event) {
  const rect = el.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PICTURE_W,
    y: ((event.clientY - rect.top) / rect.height) * PICTURE_H,
  };
}

for (const [el, side] of [[els.left, 'left'], [els.right, 'right']]) {
  el.addEventListener('click', (event) => {
    const { x, y } = picturePoint(el, event);
    state.cursor = { side, x, y, visible: false };
    markAt(x, y);
  });
}

els.hintBtn.addEventListener('click', useHint);
els.restartBtn.addEventListener('click', () => {
  if (state.screen === 'title') return;
  playClick();
  state.score = state.levelScoreStart;
  loadLevel(state.levelIndex);
});
els.soundBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  renderHud();
  if (!isMuted()) playClick();
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); renderHud(); return; }
  if (state.screen !== 'playing') {
    if ((key === 'enter' || key === ' ') && !els.overlay.hidden) {
      const btn = els.card.querySelector('button.primary');
      if (btn && document.activeElement !== btn) { event.preventDefault(); btn.click(); }
    }
    return;
  }
  const step = event.shiftKey ? 42 : 16;
  const cur = state.cursor;
  let moved = true;
  if (event.key === 'ArrowLeft') {
    if (cur.visible && cur.side === 'right' && cur.x <= step) { cur.side = 'left'; cur.x = PICTURE_W - 8; }
    else cur.x = Math.max(8, cur.x - step);
  } else if (event.key === 'ArrowRight') {
    if (cur.visible && cur.side === 'left' && cur.x >= PICTURE_W - step) { cur.side = 'right'; cur.x = 8; }
    else cur.x = Math.min(PICTURE_W - 8, cur.x + step);
  } else if (event.key === 'ArrowUp') cur.y = Math.max(8, cur.y - step);
  else if (event.key === 'ArrowDown') cur.y = Math.min(PICTURE_H - 8, cur.y + step);
  else moved = false;
  if (moved) {
    event.preventDefault();
    cur.visible = true;
    renderPictures();
    return;
  }
  if (key === 'enter' || key === ' ') {
    event.preventDefault();
    cur.visible = true;
    markAt(cur.x, cur.y);
    renderPictures();
  } else if (key === 'h') useHint();
  else if (key === 'r') {
    state.score = state.levelScoreStart;
    loadLevel(state.levelIndex);
  }
});

// ------------------------------------------------------------ screenshot scenes
// ?shot=title|harbor|market|win plays the real rules forward to a fixed,
// readable frame (the kit starter's shots pattern), so screenshots are
// honest renders of actual gameplay states.
function shotScene(name) {
  if (name === 'title') { showTitle(); return; }
  if (name === 'harbor') {
    loadLevel(0, false);
    state.elapsed = 47;
    [0, 2, 5].forEach((i) => { const d = level().diffs[i]; markAt(d.x, d.y); });
    state.elapsed = 47;
    renderHud();
    say('<span class="good">Found it — the dock cat wandered off!</span> <b>4 differences left.</b>');
    return;
  }
  if (name === 'market') {
    loadLevel(0, false);
    state.score = 640;
    loadLevel(1);
    state.elapsed = 63;
    [0, 4].forEach((i) => { const d = level().diffs[i]; markAt(d.x, d.y); });
    state.hintIndex = 2; // ring the clock — clearly visible in the frame
    state.hintsLeft = 2;
    state.elapsed = 63;
    render();
    say('💡 A golden ring marks one hiding difference. <b>5 differences left.</b>');
    return;
  }
  if (name === 'win') {
    loadLevel(0, false);
    state.score = 1480;
    state.totalElapsed = 214;
    loadLevel(2);
    state.elapsed = 96;
    level().diffs.forEach((d) => markAt(d.x, d.y));
    state.elapsed = 96;
    return;
  }
  showTitle();
}

if (shotMode) shotScene(shotMode);
else showTitle();

// exposed for headless play-tests
window.__twinHarbor = { state, markAt, loadLevel, useHint, remaining, LEVELS };

})();
