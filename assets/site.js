// The site works without this file. It adds three small things.
document.documentElement.classList.add("js");

// 1. The menu button on small screens.
const menu = document.querySelector(".menu");
if (menu) {
  menu.addEventListener("click", () => {
    const open = menu.closest(".rail").classList.toggle("open");
    menu.setAttribute("aria-expanded", open);
  });
}

// 2. The pressure switch on the Into It page. One press flips both layouts.
document.querySelectorAll(".demo").forEach((demo) => {
  const button = demo.querySelector("button");
  button.hidden = false;
  button.addEventListener("click", () => {
    const on = demo.toggleAttribute("data-on");
    button.setAttribute("aria-pressed", on);
  });
});

// 3. Marks the section you are reading in the "On this page" list.
const links = [...document.querySelectorAll(".jump a")];
const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
if (sections.length) {
  const mark = () => {
    let now = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) now = i; });
    links.forEach((a, i) => a.classList.toggle("here", i === now));
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}
