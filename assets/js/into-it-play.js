// Draws and runs the playable Into It levels on a canvas.
import { LEVELS, start, step, trapped, inside, finished } from "./into-it-levels.js?v=4";

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const KEYS = {
  KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
};
const DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
const HINTS = {
  6: "The gray NPC moves whenever you do. Use it to open the way to the exit.",
  9: "This is Level 9 of Into It. The gray block takes the same keys, but it follows its own facing.",
  10: "Walking into a wall still counts. You stay in place and the NPC keeps going.",
};
const SOLUTIONS = { 6: "RRLRRR", 9: "RRRDLUUDRDRRDDD", 10: "RRLRRRLRRRUDLLRRURRRR" };
const LETTER = { U: "up", D: "down", L: "left", R: "right" };

// data-play lists the levels to offer. With data-intro, the first moves play once by themselves
// and the keys work anywhere on the page while the level is on screen.
document.querySelectorAll("[data-play]").forEach((root) => {
  const levels = root.dataset.play.split(" ").map(Number);
  const intro = "intro" in root.dataset;
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const status = root.querySelector("[data-status]");
  const hint = root.querySelector("[data-hint]");
  const tabs = [...root.querySelectorAll("[data-level]")];
  let id = levels[0], level, state, from, t = 1, timer = 0, replay = null, shown = true, opening = false;

  // ---------------------------------------------------------------- the camera
  // Same angles as the camera in Unity, turned 30 degrees and tilted 30 degrees.
  const S = Math.sin(Math.PI / 6), C = Math.cos(Math.PI / 6);
  const DIST = 15;
  let view = { cx: 0, cz: 0, scale: 1, ox: 0, oy: 0 };

  function project(x, y, z) {
    const dx = x - view.cx, dz = z - view.cz;
    const right = dx * C - dz * S;
    const ahead = dx * S + dz * C;
    const depth = DIST + ahead * C - y * S;
    const up = ahead * S + y * C;
    const k = (view.scale * DIST) / depth;
    return [view.ox + right * k, view.oy - up * k];
  }

  function fit() {
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    const cells = level.floor;
    const mid = (i) => (Math.min(...cells.map((c) => c[i])) + Math.max(...cells.map((c) => c[i]))) / 2;
    view = { cx: mid(0), cz: mid(1), scale: 1, ox: 0, oy: 0 };
    const points = cells.flatMap(([x, z]) => [-0.5, 0.5].flatMap((a) => [-0.5, 0.5].flatMap((b) => [-1.5, 0.5].map((y) => project(x + a, y, z + b)))));
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const scale = Math.min((canvas.width * 0.92) / w, (canvas.height * 0.86) / h, 130 * ratio);
    view.scale = scale;
    view.ox = canvas.width / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * scale;
    view.oy = canvas.height / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * scale;
  }

  // ----------------------------------------------------------------- the blocks
  const H = 0.5;
  const FRONT = {
    top: [[-H, H, -H], [H, H, -H], [H, H, H], [-H, H, H]],
    left: [[-H, -H, -H], [-H, H, -H], [-H, H, H], [-H, -H, H]],
    near: [[-H, -H, -H], [H, -H, -H], [H, H, -H], [-H, H, -H]],
  };
  const BACK = {
    bottom: [[-H, -H, -H], [H, -H, -H], [H, -H, H], [-H, -H, H]],
    right: [[H, -H, -H], [H, H, -H], [H, H, H], [H, -H, H]],
    far: [[-H, -H, H], [H, -H, H], [H, H, H], [-H, H, H]],
  };

  function face(points, [x, y, z], fill, stroke, width) {
    ctx.beginPath();
    points.forEach(([a, b, c], i) => {
      const p = project(x + a, y + b, z + c);
      i ? ctx.lineTo(...p) : ctx.moveTo(...p);
    });
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = "round"; ctx.stroke(); }
  }
  function cube(at, faces, fills, stroke, width) {
    Object.keys(faces).forEach((k) => face(faces[k], at, fills && (fills[k] || fills), stroke, width));
  }

  const exitSign = new Image();
  exitSign.src = "assets/img/exit.webp";
  exitSign.onload = () => draw();

  const ease = (v) => 1 - (1 - v) ** 3;
  const mix = (a, b) => { const k = ease(t); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };

  function draw() {
    const px = canvas.width / canvas.getBoundingClientRect().width || 1;
    // The switch flips the blocks when the step ends, so show the old states until then.
    const solid = t < 1 ? from.solid : state.solid;
    const dark = inside(level, t < 1 ? from : state) && inside(level, state);
    root.classList.toggle("dark", dark);
    ctx.fillStyle = dark ? "#0c0c0b" : "#e6e6e4";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const things = [];
    level.floor.forEach(([x, z]) => things.push({ at: [x, -1, z], kind: "floor" }));
    level.blocks.forEach((b, i) => things.push({ at: [b.x, 0, b.z], kind: solid[i] ? "solid" : "passable" }));
    level.switches.forEach(([x, z]) => things.push({ at: [x, 0, z], kind: "switch" }));
    things.push({ at: [level.exit[0], 0, level.exit[1]], kind: "exit" });
    const move = (a, b, kind) => { const [x, z] = mix(a, b); things.push({ at: [x, 0, z], kind }); };
    move(from.player, state.player, "you");
    state.npcs.forEach((p, i) => move(from.npcs[i], p, "npc"));

    // Far to near. Blocks further right, further away or lower come first.
    const far = ({ at: [x, y, z] }) => x + z - y;
    const inner = { floor: 0, passable: 1, switch: 1, exit: 2, npc: 3, you: 3, solid: 4 };
    things.sort((a, b) => far(b) - far(a) || inner[a.kind] - inner[b.kind]);

    // Glass blocks are drawn in two halves so that a block inside them shows.
    const cell = (o) => o.at.map((v) => Math.round(v * 100)).join();
    const order = [];
    for (let i = 0; i < things.length;) {
      let j = i; while (j < things.length && cell(things[j]) === cell(things[i])) j++;
      const group = things.slice(i, j);
      order.push(...group.filter((o) => o.kind === "passable" || o.kind === "switch").map((o) => ({ ...o, half: "back" })));
      order.push(...group.filter((o) => o.kind !== "passable" && o.kind !== "switch"));
      order.push(...group.filter((o) => o.kind === "passable" || o.kind === "switch").map((o) => ({ ...o, half: "front" })));
      i = j;
    }

    order.forEach(({ at, kind, half }) => {
      if (kind === "exit") {
        const [x, y] = project(at[0], -0.5, at[2]);
        const [, y2] = project(at[0], 0.42, at[2]);
        const h = y - y2, w = (h * exitSign.naturalWidth) / (exitSign.naturalHeight || 1);
        if (exitSign.naturalWidth && !finished(level, state)) ctx.drawImage(exitSign, x - w / 2, y2, w, h);
        return;
      }
      if (dark) {
        const line = kind === "you" ? "#fff" : kind === "switch" ? "#f3b02f" : "rgba(255,255,255,.62)";
        if (half === "back") return cube(at, BACK, null, line, 0.7 * px);
        return cube(at, FRONT, half ? null : "#0c0c0b", line, (kind === "you" ? 2 : 0.9) * px);
      }
      if (kind === "floor") return cube(at, FRONT, { top: "#4b4c46", left: "#34352f", near: "#3e3f38" });
      if (kind === "you") return cube(at, FRONT, { top: "#ffffff", left: "#d9d9d5", near: "#efefec" }, "#a9aaa4", 0.8 * px);
      if (kind === "npc") return cube(at, FRONT, { top: "#bcbdb9", left: "#90918c", near: "#a5a6a1" }, "#7d7e79", 0.8 * px);
      if (kind === "solid") return cube(at, FRONT, "#15160f", "#f3f4ee", 1.8 * px);
      if (kind === "passable") return cube(at, half === "back" ? BACK : FRONT, null, "rgba(48,49,42,.7)", 1.2 * px);
      if (half === "back") return cube(at, BACK, { bottom: "#f3b02f", right: "rgba(243,176,47,.35)", far: "rgba(243,176,47,.35)" });
      cube(at, FRONT, "rgba(245,184,80,.38)");
    });
  }

  // ------------------------------------------------------------------- the game
  function say() {
    const n = state.moves + (state.moves === 1 ? " move" : " moves");
    if (finished(level, state)) status.textContent = `You reached the exit in ${n}.` + (id === 6 ? " Try Level 10 next." : "");
    else if (trapped(level, state)) status.textContent = "The block turned solid around you. Press Restart.";
    else status.textContent = state.moves ? n : intro ? "You are the white block. Press W, A, S, or D." : "Move the white block to the exit.";
  }
  function animate() {
    cancelAnimationFrame(timer);
    if (calm) { t = 1; draw(); return; }
    const begun = performance.now();
    t = 0;
    const frame = (now) => {
      t = Math.min(1, Math.max(0, (now - begun) / 190));
      draw();
      if (t < 1) timer = requestAnimationFrame(frame);
    };
    timer = requestAnimationFrame(frame);
  }
  function move(name) {
    if (t < 1 || finished(level, state)) return;
    from = state;
    state = step(level, state, DIRS[name]);
    if (state === from) return;
    animate();
    say();
  }
  function load(next) {
    stop();
    id = next; level = LEVELS[id];
    state = from = start(level); t = 1;
    tabs.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.level === String(id))));
    if (hint) hint.textContent = HINTS[id];
    fit(); draw(); say();
  }
  function stop() { clearInterval(replay); replay = null; opening = false; }
  // The first press during the opening starts the level fresh.
  function take() { if (opening) load(id); else stop(); }
  function solve() {
    load(id);
    const keys = [...SOLUTIONS[id]];
    replay = setInterval(() => { keys.length ? move(LETTER[keys.shift()]) : stop(); }, 520);
  }

  tabs.forEach((b) => b.addEventListener("click", () => load(Number(b.dataset.level))));
  root.querySelectorAll("[data-move]").forEach((b) => b.addEventListener("click", () => { take(); move(b.dataset.move); }));
  root.querySelector("[data-restart]").addEventListener("click", () => load(id));
  root.querySelector("[data-solve]").addEventListener("click", solve);
  canvas.addEventListener("pointerdown", () => canvas.focus({ preventScroll: true }));
  (intro ? document : root).addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !shown) return;
    const here = root.contains(e.target);
    if (e.code === "KeyR") { load(id); return; }
    const name = KEYS[e.code];
    // Outside the level, the arrow keys still scroll the page.
    if (!name || (!here && e.code.startsWith("Arrow"))) return;
    e.preventDefault();
    take();
    move(name);
  });
  new ResizeObserver(() => { fit(); draw(); }).observe(canvas);
  root.hidden = false;
  load(id);
  if (intro) {
    new IntersectionObserver(([e]) => { shown = e.isIntersecting; }).observe(canvas);
    if (!calm) {
      // Three presses of D. You go right, the NPC goes back and steps on the switch. Then it is your turn.
      const keys = [..."RRR"];
      let wait = 2;
      opening = true;
      replay = setInterval(() => {
        if (keys.length) move(LETTER[keys.shift()]);
        else if (wait-- === 0) load(id);
      }, 750);
    }
  }
});
