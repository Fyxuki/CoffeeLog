/* Header menu on the generated pages (the main page uses app.js) */
{
  const btn = document.querySelector("#menu-toggle"), menu = document.querySelector("#main-menu");
  const set = (open) => { menu.hidden = !open; btn.setAttribute("aria-expanded", open); };
  btn.addEventListener("click", () => set(menu.hidden));
  document.addEventListener("click", (e) => { if (!e.target.closest(".menu-wrap")) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
}
