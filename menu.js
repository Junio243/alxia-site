const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => {
  setMenu(!nav.classList.contains("open"));
  if (nav.classList.contains("open")) nav.querySelector("a").focus();
};
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false);
});
