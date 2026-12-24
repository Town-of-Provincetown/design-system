import { createBrowse, browseLayout, searchBox } from "../../kit/v1/browse.js";

const services = [
  [
    "Beach parking",
    "Parking",
    "Parking office",
    "Check which vehicle and residency documents to bring.",
  ],
  [
    "Boat launch pass",
    "Harbor",
    "Harbor office",
    "Review launch hours and seasonal pass options.",
  ],
  [
    "Garden plot",
    "Recreation",
    "Community center",
    "Join the waiting list for a community garden plot.",
  ],
  [
    "Building permit",
    "Permits",
    "Town hall",
    "Find the plans needed for a residential project.",
  ],
  [
    "Mooring renewal",
    "Harbor",
    "Harbor office",
    "Review the renewal checklist for your mooring.",
  ],
  [
    "Street parking",
    "Parking",
    "Parking office",
    "Compare resident and visitor parking options.",
  ],
  [
    "Youth programs",
    "Recreation",
    "Community center",
    "Browse after-school programs and summer activities.",
  ],
  [
    "Event permit",
    "Permits",
    "Town hall",
    "Plan a public gathering on town property.",
  ],
  [
    "Swim lessons",
    "Recreation",
    "Community center",
    "Check age groups and class schedules.",
  ],
];
const colors = {
  Parking: "#257881",
  Harbor: "#3167ae",
  Recreation: "#62914d",
  Permits: "#c97740",
};
const root = document.querySelector("main");
const browse = createBrowse(root, {
  label: "Directory",
  tabs: ["Explore", "Services"],
});
let category = "";
let query = "";

function update() {
  const matches = services.filter(
    (row) =>
      (!category || row[1] === category) &&
      row.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  root.querySelector("[aria-live]").textContent = matches.length
    ? (category || "All services") + " · " + matches.length
    : "No matches. Try another search or category.";
  root.querySelector("#items").innerHTML = matches
    .map(
      ([title, type, office, description]) =>
        `<article style="--stripe:${colors[type]}"><details><summary>${title}<small>${office}</small></summary><p>${description}</p></details></article>`,
    )
    .join("");
  root.querySelectorAll("[data-type]").forEach((el) => {
    const selected = el.dataset.type === category;
    if (el.matches("a")) el.setAttribute("aria-current", String(selected));
    else el.setAttribute("aria-pressed", String(selected));
  });
}
function render() {
  const cards = location.hash !== "#services";
  const filters = ["", ...Object.keys(colors)]
    .map((type) =>
      cards
        ? `<a href="#services" data-type="${type}">${type || "All services"}</a>`
        : `<button data-type="${type}">${type || "All services"}</button>`,
    )
    .join("");
  const rail = `<div class="${cards ? "type-list" : "facets"}"><h2>By category</h2>${filters}</div>`;
  const content = `<h2 aria-live="polite"></h2><div id="items" class="${cards ? "tiles" : "list"}"></div>`;
  browse.show(
    cards ? "Explore" : "Services",
    `<div class="intro">${searchBox("Search by service or office")}</div>` +
      browseLayout({ cards, rail, railLabel: "By category", content }),
  );
  const input = root.querySelector("input");
  input.value = query;
  input.oninput = () => {
    query = input.value;
    update();
  };
  update();
}
root.addEventListener("click", (event) => {
  const item = event.target.closest("[data-type]");
  if (!item || event.ctrlKey || event.metaKey || event.shiftKey) return;
  category = item.dataset.type;
  update();
  browse.collapseRail();
});
addEventListener("hashchange", render);
render();
