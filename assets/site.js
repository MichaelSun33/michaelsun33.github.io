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

// 6. One day of the tabletop game.
document.querySelectorAll("[data-turn]").forEach((box) => {
  const demand = box.dataset.demand.split(",").map(Number);
  const damage = box.dataset.damage.split(",").map(Number);
  const gain = { 1: 5, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5 };
  const job = {
    1: "Wildcard. Becomes any number.", 2: "Repairs 1 shield.", 3: "Deals 1 damage to an event.",
    4: "Stops one event for this turn.", 5: "Looks at the top 6 effect cards and reorders 3.", 6: "Copies an effect card.",
  };
  const pips = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
  const face = (n) => `<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="10" fill="#4b2b2c"/>${pips[n].map(([x, y]) => `<circle cx="${x * 14}" cy="${y * 14}" r="4.6" fill="#f2eadc"/>`).join("")}</svg>`;
  const hand = box.querySelector("[data-hand]"), status = box.querySelector("[data-status]");
  let day = 1, dice = [];

  const total = () => {
    const count = (n) => dice.filter((d) => d.pays && d.face === n).length;
    const plain = dice.reduce((sum, d) => sum + (d.pays ? gain[d.face] : 0), 0);
    // A 2 repairs and earns more next to a 4 (8 together) or a 3 (6 together).
    const withFour = Math.min(count(2), count(4));
    const withThree = Math.min(count(2) - withFour, count(3));
    return { plain, bonus: withFour * 3 + withThree };
  };
  const draw = () => {
    hand.replaceChildren(...dice.map((d) => {
      const button = make("button", { type: "button", className: d.pays ? "" : "job" });
      button.innerHTML = `${face(d.face)}<span>${d.pays ? `Makes ${gain[d.face]} resources.` : job[d.face]}</span>`;
      button.setAttribute("aria-label", `Die showing ${d.face}. ${d.pays ? `Makes ${gain[d.face]} resources.` : job[d.face]} Press to change its job.`);
      button.addEventListener("click", () => { const i = dice.indexOf(d); d.pays = !d.pays; draw(); hand.children[i].firstChild.focus(); });
      return make("li", {}, button);
    }));
    const need = demand[day - 1], { plain, bonus } = total(), made = plain + bonus;
    box.querySelector("[data-today]").textContent = day;
    box.querySelector("[data-need]").textContent = need;
    status.textContent = `You make ${made}${bonus ? `, with ${bonus} from pairing a 2 with a 3 or a 4` : ""}. ` +
      (made >= need ? "That covers the day." : `You are ${need - made} short, so you take ${damage[day - 1]} damage.`);
  };
  const roll = () => { dice = Array.from({ length: 5 }, () => ({ face: 1 + Math.floor(Math.random() * 6), pays: true })); draw(); };
  box.querySelector("[data-roll]").addEventListener("click", roll);
  box.querySelectorAll("[data-day]").forEach((b) => b.addEventListener("click", () => { day = Math.min(14, Math.max(1, day + Number(b.dataset.day))); draw(); }));
  roll();
  box.hidden = false;
});
