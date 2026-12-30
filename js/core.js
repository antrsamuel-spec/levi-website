// Shared helpers: storage, DOM, sound, confetti, randomness.
const DEFAULTS = { players: [], scores: {}, favs: [], sound: true, plays: 0, custom: { rather: [], never: [], likely: [], dares: [] } };

const store = (() => {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("backseat")) || {}; } catch {}
  const state = { ...structuredClone(DEFAULTS), ...saved };
  state.custom = { ...DEFAULTS.custom, ...state.custom };
  return {
    state,
    save() { try { localStorage.setItem("backseat", JSON.stringify(state)); } catch {} },
    reset() { try { localStorage.removeItem("backseat"); } catch {} location.reload(); }
  };
})();

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rand = n => Math.floor(Math.random() * n);
const pick = a => a[rand(a.length)];
const shuffle = a => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = rand(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
// Endless draw pile: no repeats until every item has been seen.
const deck = items => {
  let pile = [];
  return () => (pile.length ? pile : (pile = shuffle(items))).pop();
};

// Render HTML into an element and wire up [data-on="name"] clicks.
function draw(el, html, handlers = {}) {
  el.innerHTML = html;
  el.querySelectorAll("[data-on]").forEach(b => b.onclick = () => handlers[b.dataset.on](b.dataset.arg, b));
}

let audio;
function beep(freq = 440, ms = 90, type = "triangle") {
  if (!store.state.sound) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(.12, t);
    g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + ms / 1000);
  } catch {}
}
const chime = () => [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 160), i * 90));

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 2000);
}

function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $("#confetti"), x = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const bits = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2, y: innerHeight * .4, vx: (Math.random() - .5) * 14, vy: -Math.random() * 12 - 2,
    color: pick(["#7b4dff", "#b79cff", "#ffffff"]), size: 4 + rand(6)
  }));
  let life = 90;
  cancelAnimationFrame(confetti.frame);
  (function step() {
    x.clearRect(0, 0, c.width, c.height);
    if (!life--) return;
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.vy += .35;
      x.fillStyle = b.color; x.fillRect(b.x, b.y, b.size, b.size * .6);
    }
    confetti.frame = requestAnimationFrame(step);
  })();
}

// Players and scores are shared by every game.
function addPlayer(name) {
  name = name.trim().slice(0, 20);
  const p = store.state.players;
  if (!name || p.some(n => n.toLowerCase() === name.toLowerCase())) return false;
  p.push(name); store.save(); return true;
}
function removePlayer(name) {
  store.state.players = store.state.players.filter(n => n !== name);
  delete store.state.scores[name];
  store.save();
}
function addPoints(name, n = 1) {
  store.state.scores[name] = (store.state.scores[name] || 0) + n;
  store.save();
}
const scoreOf = name => (Object.hasOwn(store.state.scores, name) ? store.state.scores[name] : 0);

// Inline player editor, used by the Players page and by games that need a roster.
function roster(el, onChange) {
  const render = () => {
    draw(el, `
      <form class="row"><input maxlength="20" placeholder="Player name" aria-label="Player name"><button class="btn">Add</button></form>
      <div class="chips">${store.state.players.map((n, i) =>
        `<button class="chip on" data-on="remove" data-arg="${i}" title="Remove">${esc(n)} ✕</button>`).join("") || `<span class="muted">No players yet</span>`}</div>`,
      { remove: i => { removePlayer(store.state.players[i]); render(); onChange?.(); } });
    $("form", el).onsubmit = e => {
      e.preventDefault();
      const ok = addPlayer($("input", el).value);
      if (!ok) return toast("Enter a new name");
      render(); $("input", el).focus(); onChange?.();
    };
  };
  render();
}
