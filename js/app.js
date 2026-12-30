// Shell: router, pages and search.
import { Scene } from "./scene.js";
window.Scene = Scene; // the games use it too

const PAGES = { home: "Games", players: "Players", scores: "Leaderboard", decks: "My cards", settings: "Settings" };
const view = $("#view");
let current = "home", cleanup, focused = 0;
let art = {};

const gameOf = id => GAMES.find(g => g.id === id);
const titleOf = id => gameOf(id)?.name ?? PAGES[id];
const go = id => location.hash = "#/" + id;
const randomGame = () => go(pick(GAMES.filter(g => g.id !== current)).id);

function route() {
  const id = location.hash.slice(2);
  current = gameOf(id) || Object.hasOwn(PAGES, id) ? id : "home";
  cleanup?.(); cleanup = null;
  scrollTo(0, 0);
  view.innerHTML = `<div></div>`;
  const page = view.firstChild, game = gameOf(current);
  if (game) cleanup = gamePage(page, game);
  else {
    if (current !== "home") page.className = "plain";
    cleanup = renderers[current](page);
  }
  document.title = `${titleOf(current)} · Backseat`;
  chrome();
}

function chrome() {
  $("#links").innerHTML = Object.entries(PAGES).map(([id, name]) => `<a href="#/${id}" ${id === current ? 'aria-current="page"' : ""}>${name}</a>`).join("");
  $("#soundBtn").textContent = store.state.sound ? "Sound on" : "Sound off";
}

function gamePage(page, game) {
  const fav = () => store.state.favs.includes(game.id);
  page.innerHTML = `<div class="game-head">
      <div><h1>${game.name}</h1><p>${game.desc} For ${game.tag}.</p>
        <div class="actions"><button class="btn small" id="favBtn">${fav() ? "Remove favourite" : "Add to favourites"}</button><button class="btn small" id="restartBtn">Restart</button></div></div>
      <div class="object canvas" aria-hidden="true"></div>
    </div>
    <div class="stage"></div>
    <div class="how"><h3>How to play</h3><p>${game.how}</p></div>`;
  store.state.plays++; store.save();
  $("#favBtn", page).onclick = e => {
    const f = store.state.favs;
    fav() ? f.splice(f.indexOf(game.id), 1) : f.push(game.id);
    store.save();
    e.target.textContent = fav() ? "Remove favourite" : "Add to favourites";
  };
  $("#restartBtn", page).onclick = route;
  // The bomb and wheel bring their own live 3D, so they skip the header object.
  let object;
  if (game.id === "bomb" || game.id === "wheel") {
    $(".object", page).remove();
    $(".game-head", page).classList.add("solo");
  } else object = Scene.single($(".object", page), game.id);
  const stop = game.play($(".stage", page));
  return () => { stop?.(); object?.(); };
}

const renderers = {
  home(page) {
    const ordered = [...GAMES].sort((a, b) => store.state.favs.includes(b.id) - store.state.favs.includes(a.id));
    page.innerHTML = `<section class="hero">
        <div><h1>Party games for the long ride</h1>
          <p>Eight games on one phone. Pass it round, no accounts, no signal needed.</p>
          <div class="actions"><button class="btn primary" data-action="random">Play a random game</button><a class="btn" href="#/players">Add players</a></div></div>
      </section>
      <section class="table3d" aria-label="Game turntable">
        <div class="canvas"></div>
        <div class="caption"><div aria-live="polite"><b></b><span></span></div>
          <div class="controls"><button class="btn arrow" aria-label="Previous game">‹</button><button class="btn arrow" aria-label="Next game">›</button><button class="btn primary play"></button></div>
        </div>
      </section>
      <div class="section-head"><h2>All games</h2><p class="muted">Favourites come first.</p></div>
      <div class="games">${ordered.map(g => `<a class="game" href="#/${g.id}"><div class="art">${art[g.id] ? `<img src="${art[g.id]}" alt="">` : ""}</div><div><b>${g.name}</b><span>${g.desc} ${g.tag}.</span></div></a>`).join("")}</div>`;
    const stage = $(".table3d", page), [prev, next] = stage.querySelectorAll(".arrow"), play = $(".play", stage);
    const table = Scene.turntable($(".canvas", stage), GAMES.map(g => g.id), {
      onFocus: i => {
        focused = i;
        $("b", stage).textContent = GAMES[i].name;
        $("span", stage).textContent = `${GAMES[i].desc} ${GAMES[i].tag}.`;
        play.textContent = "Play";
        play.setAttribute("aria-label", `Play ${GAMES[i].name}`);
      },
      onOpen: i => go(GAMES[i].id)
    });
    prev.onclick = () => table.turn(-1);
    next.onclick = () => table.turn(1);
    play.onclick = () => go(GAMES[focused].id);
    return table.dispose;
  },
  players(page) {
    page.innerHTML = `<h1>Players</h1><p >Shared by every game and saved on this device.</p><div class="stage"></div>`;
    roster($(".stage", page), chrome);
  },
  scores(page) {
    const rows = [...store.state.players].sort((a, b) => scoreOf(b) - scoreOf(a));
    draw(page, `<h1>Leaderboard</h1><p>Points from Imposter, Charades Rush and Pop Trivia.</p>
      <div class="stage">${rows.length ? `<table>${rows.map((n, i) => `<tr><td>${i + 1}</td><td>${esc(n)}</td><td><b>${scoreOf(n)}</b> pts</td></tr>`).join("")}</table>
      <div class="row"><button class="btn bad" data-on="clear">Reset scores</button></div>` : `<p class="muted">Add players to start keeping score.</p><div class="row"><button class="btn primary" data-on="add">Add players</button></div>`}</div>`,
      {
        clear: () => { if (confirm("Reset all scores?")) { store.state.scores = {}; store.save(); route(); } },
        add: () => go("players")
      });
  },
  decks(page) {
    const kinds = { rather: "Would You Rather (option A | option B)", never: "Never Have I Ever", likely: "Most Likely To", dares: "Dares" };
    draw(page, `<h1>My cards</h1><p >Add your own prompts, one per line.</p>
      ${Object.entries(kinds).map(([k, label]) => `<h3>${label}</h3><textarea data-kind="${k}" aria-label="${label}">${esc(store.state.custom[k].map(v => Array.isArray(v) ? v.join(" | ") : v).join("\n"))}</textarea>`).join("")}
      <div class="row"><button class="btn primary" data-on="save">Save cards</button></div>`,
      {
        save: () => {
          let skipped = 0;
          page.querySelectorAll("textarea").forEach(t => {
            let lines = t.value.split("\n").map(s => s.trim()).filter(Boolean);
            if (t.dataset.kind === "rather") {
              const pairs = lines.map(l => l.split("|").map(s => s.trim())).filter(p => p.length === 2 && p[0] && p[1]);
              skipped = lines.length - pairs.length;
              lines = pairs;
            }
            store.state.custom[t.dataset.kind] = lines;
          });
          store.save();
          toast(skipped ? `Saved. ${skipped} line(s) need the form A | B` : "Cards saved");
        }
      });
  },
  settings(page) {
    draw(page, `<h1>Settings</h1><p >Everything stays in this browser.</p>
      <div class="stage"><div class="row">
        <button class="btn" data-on="sound">Sound: ${store.state.sound ? "on" : "off"}</button>
        <button class="btn" data-on="full">Toggle full screen</button>
        <button class="btn bad" data-on="reset">Erase all data</button>
      </div></div>`,
      {
        sound: () => { toggleSound(); route(); },
        full: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(),
        reset: () => confirm("Erase players, scores, favourites and custom cards?") && store.reset()
      });
  }
};

function toggleSound() {
  store.state.sound = !store.state.sound;
  store.save(); beep(660); chrome();
}

// Command palette
const palette = $("#palette"), input = $("#paletteInput"), list = $("#paletteList");
const commands = [
  ...GAMES.map(g => ({ label: g.name, run: () => go(g.id) })),
  ...Object.entries(PAGES).map(([id, label]) => ({ label, run: () => go(id) })),
  { label: "Random game", run: randomGame },
  { label: "Toggle sound", run: toggleSound }
];
let matches = [], selected = 0;
function openPalette() { palette.hidden = false; input.value = ""; filter(); input.focus(); }
function closePalette() { palette.hidden = true; }
function filter() {
  matches = commands.filter(c => c.label.toLowerCase().includes(input.value.trim().toLowerCase()));
  selected = 0; paint();
}
function paint() {
  list.innerHTML = matches.map((c, i) => `<li class="${i === selected ? "sel" : ""}" data-i="${i}">${c.label}</li>`).join("") || `<li class="muted">Nothing found</li>`;
  $(".sel", list)?.scrollIntoView({ block: "nearest" });
}
function run(i) { const c = matches[i]; if (c) { closePalette(); c.run(); } }
input.oninput = filter;
list.onclick = e => { const li = e.target.closest("[data-i]"); if (li) run(Number(li.dataset.i)); };
palette.onclick = e => { if (e.target === palette) closePalette(); };

addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.hidden ? openPalette() : closePalette(); }
  else if (palette.hidden) return;
  else if (e.key === "Escape") closePalette();
  else if (e.key === "Enter") run(selected);
  else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (matches.length) selected = (selected + (e.key === "ArrowDown" ? 1 : matches.length - 1)) % matches.length;
    paint();
  }
});

document.addEventListener("click", e => {
  const action = e.target.closest("[data-action]")?.dataset.action;
  if (action === "palette") openPalette();
  if (action === "random") randomGame();
  if (action === "sound") toggleSound();
});

addEventListener("hashchange", route);
document.fonts.load("600 20px Grotesk").catch(() => {});
art = Scene.stills(GAMES.map(g => g.id));
route();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
