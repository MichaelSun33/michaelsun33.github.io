// Two Debug Diner levels, drawn in the colors of the planning sketches.
// S start, G goal, T table, C counter, . floor. "face" is where the robot looks first.
const LEVELS = {
  "1-3": { face: 2, map: ["...", "S..", ".CC", "....", "....", "....", "G...", "T"], par: 2, next: "1-4",
    hint: "The table is five cells ahead. Get the robot beside it, facing it." },
  "1-4": { face: 2, map: ["....", "..GT", ".CCC", "..S...", "......", "......", "......"], par: 4,
    hint: "Counters block the way. Look for a pattern that repeats." },
};
const TURN = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
const NAMES = { move: "Move", left: "Turn left", right: "Turn right" };

const root = document.querySelector("[data-program]");
const board = root.querySelector("[data-board]");
const list = root.querySelector("[data-list]");
const status = root.querySelector("[data-status]");
const hint = root.querySelector("[data-hint]");
const tabs = [...root.querySelectorAll("[data-level]")];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let id = "1-3", level, robot, program, target, run = 0;

// ------------------------------------------------------------------ the board
const at = (x, y) => (level.map[y] || "")[x] || " ";
function drawBoard() {
  const w = Math.max(...level.map.map((r) => r.length)), h = level.map.length;
  const kinds = { ".": "floor", S: "floor", G: "goal", T: "table", C: "counter" };
  let cells = "";
  level.map.forEach((r, y) => [...r].forEach((c, x) => {
    if (kinds[c]) cells += `<rect class="${kinds[c]}" x="${x}" y="${y}" width="1" height="1"/>`;
  }));
  board.innerHTML = `<svg viewBox="-.1 -.1 ${w + 0.2} ${h + 0.2}" role="img" aria-label="Level ${id}. The robot starts on the blue cell and has to stop on the green cell, facing the table.">${cells}
    <g class="robot"><rect x="-.38" y="-.38" width=".76" height=".76" rx=".16"/><path d="M0-.24.2.06H-.2z"/></g></svg>`;
  place(false);
}
function place(smooth = true) {
  const g = board.querySelector(".robot");
  g.classList.toggle("smooth", smooth);
  g.style.transform = `translate(${robot.x + 0.5}px, ${robot.y + 0.5}px) rotate(${robot.angle}deg)`;
}
function home() {
  const y = level.map.findIndex((r) => r.includes("S"));
  robot = { x: level.map[y].indexOf("S"), y, face: level.face, angle: level.face * 90 };
}

// ---------------------------------------------------------------- the program
const count = (blocks) => blocks.reduce((n, b) => n + 1 + (b.body ? count(b.body) : 0), 0);
function button(text, label, act) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = text; b.setAttribute("aria-label", label);
  b.addEventListener("click", (e) => { e.stopPropagation(); act(); });
  return b;
}
function drawList() {
  const build = (blocks) => {
    const ol = document.createElement("ol");
    blocks.forEach((b, i) => {
      const li = document.createElement("li");
      b.el = li;
      li.className = b.kind;
      const drop = () => { blocks.splice(i, 1); if (b.body && target === b.body) target = program; edited(); };
      if (b.body) {
        const head = document.createElement("div");
        head.append("Loop ", button("−", "One time fewer", () => { b.times = Math.max(2, b.times - 1); edited(); }),
          Object.assign(document.createElement("b"), { textContent: b.times }),
          button("+", "One time more", () => { b.times = Math.min(9, b.times + 1); edited(); }), " times ",
          button("×", "Remove this loop", drop));
        const inner = build(b.body);
        if (target === b.body) li.classList.add("open");
        if (!b.body.length) inner.innerHTML = "<li class=\"empty\">Blocks go here</li>";
        li.append(head, inner);
        li.addEventListener("click", (e) => { e.stopPropagation(); target = b.body; drawList(); });
      } else {
        li.append(NAMES[b.kind], button("×", `Remove ${NAMES[b.kind]}`, drop));
      }
      ol.append(li);
    });
    return ol;
  };
  list.replaceChildren(build(program));
  if (!program.length) list.innerHTML = "<p>Your program is empty. Add a block.</p>";
}
function edited() { run++; home(); place(false); drawList(); say(); }
function say(text) {
  const n = count(program);
  status.textContent = text || (n ? `${n} ${n === 1 ? "block" : "blocks"}` : "");
}
function add(kind) {
  target.push(kind === "loop" ? { kind, times: 2, body: [] } : { kind });
  if (kind === "loop") target = target[target.length - 1].body;
  edited();
}

// -------------------------------------------------------------------- running
async function play() {
  const mine = ++run;
  home(); place(false); say("Running");
  await wait(250);
  const go = async (blocks) => {
    for (const b of blocks) {
      if (mine !== run) return false;
      b.el.classList.add("now");
      let ok = true;
      if (b.body) {
        for (let i = 0; ok && b.body.length && i < b.times; i++) ok = await go(b.body);
      } else {
        if (b.kind === "move") {
          const [dx, dy] = TURN[robot.face], next = at(robot.x + dx, robot.y + dy);
          if (" TC".includes(next)) ok = false;
          else { robot.x += dx; robot.y += dy; }
        } else {
          const d = b.kind === "right" ? 1 : -1;
          robot.face = (robot.face + d + 4) % 4; robot.angle += d * 90;
        }
        place();
        await wait(300);
        if (!ok && mine === run) say("The robot is blocked. Change the program and run it again.");
      }
      b.el.classList.remove("now");
      if (!ok) return false;
    }
    return true;
  };
  if (!(await go(program)) || mine !== run) return;
  const [dx, dy] = TURN[robot.face], n = count(program);
  if (at(robot.x + dx, robot.y + dy) !== "T") return say("The robot is not facing the table yet.");
  if (n > level.par) say(`Table served with ${n} blocks. A Loop can do it with ${level.par}.`);
  else say(`Table served with ${n} blocks.` + (level.next ? ` Try Level ${level.next} next.` : ""));
}

function load(next) {
  id = next; level = LEVELS[id]; program = []; target = program; run++;
  tabs.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.level === id)));
  hint.textContent = level.hint;
  home(); drawBoard(); drawList(); say();
}
tabs.forEach((b) => b.addEventListener("click", () => load(b.dataset.level)));
root.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => add(b.dataset.add)));
root.querySelector("[data-run]").addEventListener("click", play);
root.querySelector("[data-clear]").addEventListener("click", () => load(id));
list.addEventListener("click", () => { target = program; drawList(); });
load("1-3");
root.hidden = false;
