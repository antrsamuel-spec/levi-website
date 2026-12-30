// Each game gets an element to draw into and may return a cleanup function.

// Games that need a roster show the player editor until there are enough people.
function needPlayers(el, min, start) {
  el.innerHTML = `<p class="muted">Add at least ${min} players</p><div></div>
    <div class="row"><button class="btn primary">Start</button></div>`;
  const go = $(".btn.primary", el);
  const check = () => go.disabled = store.state.players.length < min;
  roster(el.children[1], check);
  go.onclick = () => start([...store.state.players]);
  check();
}

// Simple "show a prompt, tap for the next one" games.
function promptGame(el, { key, lead, items, extra }) {
  const next = deck([...items, ...(store.state.custom[key] || [])]);
  const show = () => {
    draw(el, `<div class="card3d"><p class="muted">${lead}</p><div class="big">${esc(next())}</div>
      ${extra ? `<p class="muted">${extra}</p>` : ""}</div>
      <div class="row"><button class="btn primary" data-on="next">Next card</button></div>`,
      { next: () => { beep(520); show(); } });
  };
  show();
}

const GAMES = [
  {
    id: "rather", name: "Would You Rather", tag: "1+ players",
    desc: "Pick a side, then argue about it.",
    how: "Read both options out loud. Everyone votes by tapping, then reveal the split.",
    play(el) {
      const next = deck([...DATA.rather, ...store.state.custom.rather]);
      const round = () => {
        const q = next();
        const votes = [0, 0];
        let shown = false;
        draw(el, `<p class="muted">Would you rather</p>
          <div class="row">${q.map((o, i) => `<button class="btn choice" data-on="vote" data-arg="${i}"><i class="fill"></i><span>${esc(o)}<small>0 votes</small></span></button>`).join("")}</div>
          <div class="row"><button class="btn" data-on="reveal">Show split</button><button class="btn primary" data-on="next">Next question</button></div>`,
          {
            vote: i => {
              votes[i]++; beep(400 + i * 200);
              el.querySelectorAll("small")[i].textContent = `${votes[i]} vote${votes[i] > 1 ? "s" : ""}`;
              if (shown) bars();
            },
            reveal: () => { if (!votes[0] && !votes[1]) return toast("No votes yet"); shown = true; bars(); },
            next: round
          });
        const bars = () => el.querySelectorAll(".fill").forEach((f, i) => f.style.height = `${100 * votes[i] / (votes[0] + votes[1])}%`);
      };
      round();
    }
  },
  {
    id: "imposter", name: "Imposter", tag: "3+ players",
    desc: "Everyone knows the word. Except one of you.",
    how: "Pass the phone round. Each player peeks at their card. Take turns saying one clue, then vote out the imposter. A caught imposter can still win by guessing the word.",
    play(el) {
      const setup = () => needPlayers(el, 3, players => {
        const cats = Object.keys(DATA.imposter);
        draw(el, `<p class="muted">Choose a category</p><div class="row">${["Surprise me", ...cats].map(c => `<button class="btn" data-on="go" data-arg="${c}">${c}</button>`).join("")}</div>`,
          { go: c => deal(players, cats.includes(c) ? c : pick(cats)) });
      });
      const deal = (players, cat) => {
        const word = pick(DATA.imposter[cat]), spy = rand(players.length);
        let i = 0;
        const hand = () => draw(el, `<div class="card3d"><p class="muted">Pass the phone to</p><div class="big">${esc(players[i])}</div></div>
          <div class="row"><button class="btn primary" data-on="peek">Show my card</button></div>`, { peek });
        const peek = () => {
          beep(600);
          draw(el, `<div class="card3d"><p class="muted">Category: ${cat}</p><div class="big">${i === spy ? "You are the imposter" : esc(word)}</div></div>
            <div class="row"><button class="btn primary" data-on="hide">Hide and pass</button></div>`,
            { hide: () => ++i < players.length ? hand() : talk() });
        };
        const talk = () => draw(el, `<div class="big">${esc(pick(players))} starts</div><p class="muted">One clue each. Then point at your suspect together.</p>
          <div class="row">${players.map((p, n) => `<button class="btn" data-on="vote" data-arg="${n}">${esc(p)}</button>`).join("")}</div>`,
          { vote: n => result(Number(n) === spy) });
        const result = caught => {
          chime();
          draw(el, `<div class="big">${esc(players[spy])} was the imposter</div>
            <p class="muted">The word was <b>${esc(word)}</b></p>
            <div class="row">${caught
              ? `<button class="btn good" data-on="guessed">Imposter guessed the word</button><button class="btn" data-on="missed">Imposter missed it</button>`
              : `<button class="btn primary" data-on="escaped">Imposter escapes: +2</button>`}</div>`,
            {
              guessed: () => end(() => addPoints(players[spy], 1)),
              missed: () => end(() => players.forEach((p, n) => n !== spy && addPoints(p))),
              escaped: () => end(() => addPoints(players[spy], 2))
            });
        };
        const end = score => {
          score(); confetti(); toast("Scores updated");
          draw(el, `<div class="big">Round over</div><div class="row"><button class="btn primary" data-on="again">Play again</button></div>`, { again: setup });
        };
        hand();
      };
      setup();
    }
  },
  {
    id: "charades", name: "Charades Rush", tag: "2+ players",
    desc: "Act it out before the clock runs down.",
    how: "The actor holds the phone and acts without talking. Tap Got it or Skip. You have 60 seconds.",
    play(el) {
      let timer;
      const menu = () => draw(el, `<p class="muted">Pick a pack</p><div class="row">${Object.keys(DATA.charades).map(k => `<button class="btn" data-on="go" data-arg="${k}">${k}</button>`).join("")}</div>`, { go });
      const go = pack => {
        const next = deck(DATA.charades[pack]);
        let left = 60, got = 0, word = next();
        const card = () => draw(el, `<div class="huge" id="clock">${left}</div><p class="muted">Score ${got}</p><div class="card3d"><div class="big">${esc(word)}</div></div>
          <div class="row"><button class="btn good" data-on="yes">Got it</button><button class="btn bad" data-on="skip">Skip</button></div>`,
          {
            yes: () => { got++; beep(780); word = next(); card(); },
            skip: () => { beep(220); word = next(); card(); }
          });
        card();
        clearInterval(timer);
        timer = setInterval(() => {
          $("#clock", el).textContent = --left;
          if (left <= 5 && left > 0) beep(900, 60);
          if (left <= 0) { clearInterval(timer); finish(got); }
        }, 1000);
      };
      const finish = got => {
        chime(); confetti();
        const players = store.state.players;
        draw(el, `<p class="muted">Time!</p><div class="huge">${got}</div>
          ${players.length && got ? `<p class="muted">Who was acting? Give them the points.</p><div class="row">${players.map((p, i) => `<button class="btn" data-on="award" data-arg="${i}">${esc(p)}</button>`).join("")}</div>` : ""}
          <div class="row"><button class="btn primary" data-on="again">Play again</button></div>`,
          { award: i => { addPoints(players[i], got); toast("Points saved"); menu(); }, again: menu });
      };
      menu();
      return () => clearInterval(timer);
    }
  },
  {
    id: "bomb", name: "Word Bomb", tag: "2+ players",
    desc: "Name one, pass it on, don't be holding it.",
    how: "A category appears and a hidden fuse starts. Say something that fits and pass the phone. Whoever holds it at the bang loses. No repeats.",
    play(el) {
      let fuse, tick;
      const stop = () => { clearTimeout(fuse); clearInterval(tick); };
      const next = deck(DATA.categories);
      el.innerHTML = `<div class="bomb3d canvas"></div><div></div>`;
      const bomb = Scene.bombScene(el.firstChild), panel = el.lastChild;
      const ready = () => draw(panel, `<div class="row"><button class="btn primary" data-on="light">Light the fuse</button></div>`, { light });
      const light = () => {
        stop(); bomb.set("lit");
        draw(panel, `<p class="muted">Name something in</p><div class="big">${esc(next())}</div><p class="muted">Keep passing</p>`);
        tick = setInterval(() => beep(300, 40, "square"), 700);
        fuse = setTimeout(boom, 15000 + rand(30000));
      };
      const boom = () => {
        stop(); beep(70, 700, "sawtooth"); bomb.set("boom");
        navigator.vibrate?.(500);
        draw(panel, `<div class="big">Boom!</div><p class="muted">Whoever is holding the phone loses.</p><div class="row"><button class="btn primary" data-on="light">Next round</button></div>`, { light });
      };
      ready();
      return () => { stop(); bomb.dispose(); };
    }
  },
  {
    id: "wheel", name: "Fate Wheel", tag: "2+ players",
    desc: "Spin to pick who goes, with an optional dare.",
    how: "Spin the wheel. It picks a player. Ask for a dare if you're feeling brave. Skipping is always allowed.",
    play(el) {
      let wheel;
      const clear = () => { wheel?.dispose(); wheel = null; };
      const setup = () => { clear(); needPlayers(el, 2, spinner); };
      const spinner = players => {
        const dare = deck([...DATA.dares, ...store.state.custom.dares]);
        draw(el, `<div class="wheel3d canvas"></div><div class="big" id="who" aria-live="polite">Ready?</div>
          <div class="row"><button class="btn primary" data-on="spin">Spin the wheel</button><button class="btn" data-on="dare">Give a dare</button><button class="btn" data-on="edit">Edit players</button></div>`,
          {
            spin: (_, b) => {
              const w = rand(players.length);
              $("#who", el).textContent = "…";
              b.disabled = true; beep(500);
              wheel.spin(w, () => { b.disabled = false; $("#who", el).textContent = players[w]; chime(); });
            },
            dare: () => $("#who", el).textContent = dare(),
            edit: () => {
              clear();
              el.innerHTML = `<div></div><div class="row"><button class="btn primary">Done</button></div>`;
              roster(el.firstChild);
              $(".btn.primary", el).onclick = setup;
            }
          });
        wheel = Scene.fateWheel($(".wheel3d", el), players);
      };
      setup();
      return clear;
    }
  },
  {
    id: "trivia", name: "Pop Trivia", tag: "1+ players",
    desc: "Ten quick questions. Beat your streak.",
    how: "Answer ten questions. Play solo, or take turns if players are added.",
    play(el) {
      const start = () => {
        const questions = shuffle(DATA.trivia).slice(0, 10);
        const players = [...store.state.players];
        let n = 0, score = 0, streak = 0;
        const ask = () => {
          const [q, right, ...wrong] = questions[n];
          const options = shuffle([right, ...wrong]);
          const who = players.length ? players[n % players.length] : null;
          let answered = false;
          draw(el, `<div class="card3d"><p class="muted">Question ${n + 1} of ${questions.length}, streak ${streak}${who ? `. ${esc(who)}'s turn` : ""}</p>
            <div class="big">${esc(q)}</div></div>
            <div class="row">${options.map((o, i) => `<button class="btn" data-on="answer" data-arg="${i}">${esc(o)}</button>`).join("")}</div>
            <div class="row"><button class="btn primary" data-on="next" hidden>Next question</button></div>`,
            {
              answer: (i, b) => {
                if (answered) return;
                answered = true;
                if (options[i] === right) { score++; streak++; b.classList.add("good"); chime(); who && addPoints(who); }
                else {
                  streak = 0; b.classList.add("bad"); beep(160, 300);
                  el.querySelectorAll('[data-on="answer"]')[options.indexOf(right)].classList.add("good");
                }
                $('[data-on="next"]', el).hidden = false;
              },
              next: () => ++n < questions.length ? ask() : done()
            });
        };
        const done = () => {
          if (score >= 7) confetti();
          draw(el, `<p class="muted">Final score</p><div class="huge">${score}/${questions.length}</div>
            <div class="row"><button class="btn primary" data-on="again">Play again</button></div>`, { again: start });
        };
        ask();
      };
      start();
    }
  },
  {
    id: "never", name: "Never Have I Ever", tag: "3+ players",
    desc: "Confess the small stuff.",
    how: "Everyone holds up five fingers. Put one down if you have done it. Last with fingers up wins.",
    play: el => promptGame(el, { key: "never", lead: "Never have I ever", items: DATA.never, extra: "Done it? Put a finger down." })
  },
  {
    id: "likely", name: "Most Likely To", tag: "3+ players",
    desc: "Point on three. No hard feelings.",
    how: "Read the prompt, count to three, and everyone points at someone.",
    play: el => promptGame(el, { key: "likely", lead: "Who is most likely to", items: DATA.likely, extra: "3… 2… 1… point!" })
  }
];
