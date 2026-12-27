// Small things used on several pages. Every page can be read without this file.
document.documentElement.classList.add("js");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const make = (tag, props = {}, ...kids) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...kids);
  return el;
};

// 1. The menu button on small screens.
const menu = document.querySelector(".menu");
menu?.addEventListener("click", () => {
  const open = menu.closest(".rail").classList.toggle("open");
  menu.setAttribute("aria-expanded", open);
});

// 2. Short clips play in a loop while they are on screen, with a pause button.
const clips = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting && !target.dataset.paused) target.play().catch(() => {});
    else target.pause();
  });
}, { threshold: 0.35 });
document.querySelectorAll("[data-clip]").forEach((video) => {
  video.removeAttribute("controls");
  if (calm) video.dataset.paused = "yes";
  const frame = video.closest(".clip");
  if (frame) {
    const button = make("button", { type: "button", textContent: calm ? "Play" : "Pause" });
    button.addEventListener("click", () => {
      if (video.paused) { delete video.dataset.paused; video.play(); button.textContent = "Pause"; }
      else { video.dataset.paused = "yes"; video.pause(); button.textContent = "Play"; }
    });
    const box = make("div", { className: "frame" });
    video.replaceWith(box);
    box.append(video, button);
  }
  clips.observe(video);
});

// The home page marks the project you have scrolled to in the menu.
const stops = [...document.querySelectorAll(".home .work")];
if (stops.length) {
  const link = (work) => document.querySelector(`.rail a[href="${work.getAttribute("href")}"]`);
  const watch = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => link(target)?.classList.toggle("here", isIntersecting));
  }, { rootMargin: "-45% 0px -50% 0px" });
  stops.forEach((work) => watch.observe(work));
}

// A YouTube video is loaded only after you press it.
document.querySelectorAll("[data-youtube]").forEach((link) => {
  link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const player = make("iframe", { title: link.dataset.title, allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowFullscreen: true });
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.src = `https://www.youtube-nocookie.com/embed/${link.dataset.youtube}?autoplay=1&rel=0`;
    link.replaceWith(player);
    player.focus();
  });
});

// 3. Pictures with two states, such as the pressure switch.
document.querySelectorAll(".demo").forEach((demo) => {
  const button = demo.querySelector("button");
  button.hidden = false;
  button.addEventListener("click", () => {
    const on = demo.toggleAttribute("data-on");
    button.setAttribute("aria-pressed", on);
  });
});

// 4. Lists of levels, shown one at a time.
document.querySelectorAll("[data-picker]").forEach((list) => {
  const panels = [...list.children];
  const tabs = make("div", { className: "tabs" });
  const sets = {};
  const show = (panel) => {
    panels.forEach((p) => { p.hidden = p !== panel; });
    tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === panel.dataset.tab)));
  };
  panels.forEach((panel) => {
    const name = panel.dataset.group || "";
    sets[name] ??= tabs.appendChild(make("div", { className: "set" }, ...(name ? [make("p", { textContent: name })] : [])));
    const button = make("button", { type: "button", textContent: panel.dataset.tab });
    button.setAttribute("aria-label", `${list.dataset.picker} ${panel.dataset.tab}`);
    button.addEventListener("click", () => show(panel));
    sets[name].append(button);
  });
  const holder = make("div", { className: "picker" });
  list.before(holder);
  holder.append(tabs, list);
  show(panels.find((p) => p.dataset.tab === list.dataset.start) || panels[0]);
});

// 5. The three spectrums on the combat paper page.
document.querySelectorAll("[data-spectrums]").forEach((box) => {
  const items = [...box.querySelectorAll("[data-game]")];
  const pick = (game) => items.forEach((li) => {
    const on = li.dataset.game === game;
    li.classList.toggle("on", on);
    if (li.closest(".reasons")) li.hidden = !on;
    else li.firstChild.setAttribute("aria-pressed", String(on));
  });
  items.filter((li) => li.closest(".axis")).forEach((li) => {
    const button = make("button", { type: "button", textContent: li.textContent });
    button.addEventListener("click", () => pick(li.dataset.game));
    li.replaceChildren(button);
  });
  box.classList.add("live");
  pick("dmc");
});

// 6. One day of the tabletop game. Every die is spent on exactly one of the options printed for its face.
document.querySelectorAll("[data-turn]").forEach((box) => {
  const need = Number(box.dataset.demand), late = Number(box.dataset.damage);
  const life = Number(box.dataset.life), bite = Number(box.dataset.bite), cap = 30;
  // The options as they are printed on the board. "pair" names the die that has to be used with this one.
  const options = {
    1: [{ id: "any", text: "Turn it into any number" }, { gain: 5 }],
    2: [{ shield: 1, text: "Repair 1 shield" }, { gain: 2 }, { gain: 6, pair: 3 }],
    3: [{ hit: 1, text: "Attack for 1 damage" }, { gain: 3 }, { gain: 6, pair: 2 }],
    4: [{ stop: 1, text: "Stop one event this turn" }, { gain: 3 }, { gain: 8, pair: 2 }],
    5: [{ text: "Look at the top 6 effect cards and reorder 3" }, { gain: 4 }],
    6: [{ text: "Copy an effect card" }, { burn: 1, text: "Lose this die for good and trigger the others again" }, { gain: 5 }],
  };
  Object.values(options).flat().forEach((o) => { o.text ||= o.pair ? `With a ${o.pair}, get ${o.gain} resources` : `Get ${o.gain} resources`; });
  const pips = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
  const face = (n) => `<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="10" fill="#4b2b2c"/>${pips[n].map(([x, y]) => `<circle cx="${x * 14}" cy="${y * 14}" r="4.6" fill="#f2eadc"/>`).join("")}</svg>`;
  const hand = box.querySelector("[data-hand]"), status = box.querySelector("[data-status]");
  const show = (name, text) => { box.querySelector(`[data-${name}]`).textContent = text; };
  let dice = [];

  // A die is free again when its choice is cleared, and so is the die it was paired with.
  const clear = (d) => { if (d.mate) { d.mate.mate = null; d.mate.use = null; d.mate.helps = false; } d.mate = null; d.use = null; d.helps = false; };
  // A pair takes a die that has no job yet. A die that already has one is never taken away from it.
  const partner = (d, n) => dice.find((o) => o !== d && o.face === n && !o.use && !o.helps && !o.asking);
  const choose = (d, o) => {
    const again = d.use === o;
    clear(d);
    if (again) return;
    if (o.id === "any") { d.asking = true; return; }
    if (o.pair) { const m = partner(d, o.pair); if (!m) return; d.mate = m; m.mate = d; m.helps = true; }
    d.use = o;
  };

  const tally = () => {
    const used = dice.map((d) => d.use).filter(Boolean);
    const times = 1 + used.filter((o) => o.burn).length;
    const sum = (key) => used.reduce((n, o) => n + (o[key] || 0), 0) * times;
    return { made: Math.min(cap, sum("gain")), shield: sum("shield"), hit: sum("hit"), stopped: sum("stop") > 0 };
  };
  const draw = (focus) => {
    hand.replaceChildren(...dice.map((d, row) => {
      const list = make("div", { className: "uses" });
      const add = (text, on, press, off) => {
        const b = make("button", { type: "button", textContent: text, disabled: !!off });
        b.setAttribute("aria-pressed", String(!!on));
        b.addEventListener("click", () => { press(); draw([row, [...list.children].indexOf(b)]); });
        list.append(b);
      };
      if (d.asking) {
        list.classList.add("numbers");
        [2, 3, 4, 5, 6].forEach((n) => { add(String(n), false, () => { d.asking = false; d.face = n; d.wild = true; }); list.lastChild.setAttribute("aria-label", `Turn it into a ${n}`); });
        add("Keep the 1", false, () => { d.asking = false; });
      } else if (d.helps) {
        add(`Used with the ${d.mate.face}`, true, () => clear(d));
      } else {
        options[d.face].forEach((o) => add(o.text, d.use === o, () => choose(d, o), o.pair && d.use !== o && !partner(d, o.pair)));
        if (d.wild) add("Back to 1", false, () => { clear(d); d.face = 1; d.wild = false; });
      }
      list.setAttribute("role", "group");
      list.setAttribute("aria-label", `Die ${row + 1} shows ${d.face}. Choose one.`);
      const li = make("li", { className: d.use || d.helps ? "set" : "" });
      li.innerHTML = face(d.face);
      li.append(list);
      return li;
    }));
    if (focus) { const all = hand.children[focus[0]].querySelectorAll("button"); (all[focus[1]] || all[0]).focus({ preventScroll: true }); }

    const { made, shield, hit, stopped } = tally(), left = dice.filter((d) => !d.use && !d.helps).length;
    show("made", `${made} of ${need}`);
    show("event", `${life - hit} life, ${stopped ? "stopped this turn" : `hits you for ${bite}`}`);
    show("shield", shield ? `+${shield}` : "None");
    status.textContent = left === 5 ? "Choose one job for each die."
      : left ? `${left} ${left === 1 ? "die" : "dice"} left to use.`
      : made >= need ? `The day is paid${made > need ? `, with ${made - need} left to spend on cards` : ""}.`
      : `You are ${need - made} short of the day’s demand, which costs you ${late} damage.`;
  };
  const roll = () => { dice = Array.from({ length: 5 }, () => ({ face: 1 + Math.floor(Math.random() * 6) })).sort((a, b) => a.face - b.face); draw(); };
  box.querySelector("[data-roll]").addEventListener("click", roll);
  roll();
  box.hidden = false;
});
