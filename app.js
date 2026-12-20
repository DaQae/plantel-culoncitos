let roster = [];
const state = { position: "Todos", query: "" };

const gridEl = document.getElementById("roster-grid");
const countEl = document.getElementById("visible-count");
const statsEl = document.getElementById("summary-stats");
const searchEl = document.getElementById("search-input");
const modalEl = document.getElementById("player-modal");

function initials(name) {
  return name.split(" ").map(p => p[0]).slice(0, 2).join("");
}

function renderStats() {
  if (!roster.length) return;
  const totalGoals = roster.reduce((acc, p) => acc + p.goals, 0);
  const ages = roster.map(p => p.age).filter(a => typeof a === "number");
const avgAge = ages.length ? (ages.reduce((acc, a) => acc + a, 0) / ages.length).toFixed(1) : "—";
  statsEl.innerHTML = `
    <div class="stat-card"><strong>${roster.length}</strong><span>Jugadores activos</span></div>
    <div class="stat-card"><strong>${totalGoals}</strong><span>Goles en la temporada</span></div>
    <div class="stat-card"><strong>${avgAge}</strong><span>Edad promedio</span></div>
  `;
}

function getFilteredPlayers() {
  const q = state.query.trim().toLowerCase();
  return roster.filter(player => {
    const matchPos = state.position === "Todos" || player.position === state.position;
    const matchQuery =
      !q ||
      player.name.toLowerCase().includes(q) ||
      String(player.number).includes(q);
    return matchPos && matchQuery;
  });
}

function renderRoster() {
  const list = getFilteredPlayers();
  countEl.textContent = `Mostrando ${list.length} de ${roster.length} jugadores`;

  if (!list.length) {
    gridEl.innerHTML = `<div class="empty">No hay jugadores que coincidan con el filtro.</div>`;
    return;
  }

  gridEl.innerHTML = list.map(p => `
    <article class="card" data-id="${p.id}" tabindex="0" role="button" aria-label="Ver ficha de ${p.name}">
      <div class="card-top">
        <span class="dorsal">#${p.number}</span>
        <span class="pos-pill">${p.position}</span>
      </div>
      <div class="meta">${p.nationality} · ${p.Ligas || p.exp || "Sin liga"}</div>
      <div>
        <h3>${p.name}</h3>
        <div class="meta">${p.nationality} · ${p.age} años</div>
      </div>
    </article>
  `).join("");
}

function openPlayerModal(id) {
  const p = roster.find(item => item.id === Number(id));
  if (!p) return;
  document.getElementById("modal-pos").textContent = p.position;
  document.getElementById("modal-name").textContent = `#${p.number} ${p.name}`;
  document.getElementById("modal-meta").textContent = `${p.nationality} · ${p.Ligas || p.exp || "Sin liga"}`;
  document.getElementById("modal-apps").textContent = p.apps;
  document.getElementById("modal-goals").textContent = p.goals;
  document.getElementById("modal-assists").textContent = p.assists;
  document.getElementById("modal-bio").textContent = p.bio;
  modalEl.showModal();
}

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.position = btn.dataset.pos;
    renderRoster();
  });
});

searchEl.addEventListener("input", e => {
  state.query = e.target.value;
  renderRoster();
});

gridEl.addEventListener("click", e => {
  const card = e.target.closest(".card");
  if (card) openPlayerModal(card.dataset.id);
});

gridEl.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") {
    const card = e.target.closest(".card");
    if (card) {
      e.preventDefault();
      openPlayerModal(card.dataset.id);
    }
  }
});

document.getElementById("close-modal").addEventListener("click", () => modalEl.close());
modalEl.addEventListener("click", e => {
  if (e.target === modalEl) modalEl.close();
});

function syncNav() {
  const route = location.hash.replace("#", "") || "home";
  document.querySelectorAll("nav a[data-route]").forEach(link => {
    link.classList.toggle("active", link.dataset.route === route);
  });
}

window.addEventListener("hashchange", syncNav);

async function init() {
  syncNav();
  try {
    const res = await fetch("./players.json");
    if (!res.ok) throw new Error("No se pudo cargar players.json");
    roster = await res.json();
    renderStats();
    renderRoster();
  } catch (err) {
    countEl.textContent = "Error al cargar el plantel";
    gridEl.innerHTML = `<div class="empty">No se pudo leer <code>players.json</code>. Si abres el archivo desde disco (file://), usa un servidor local o súbelo a GitHub Pages.</div>`;
  }
}

init();
