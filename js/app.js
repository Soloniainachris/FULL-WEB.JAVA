/* ============================================================
   HUBER — app.js
   Moteur de rendu + logique CRUD (Ajouter / Supprimer /
   Actualiser / Restaurer / Rechercher) pour les 4 sections.
   ============================================================ */

const Huber = (() => {

  /* ---------- Configuration de chaque section ---------- */
  const SECTIONS = {
    restaurants: {
      title: "Restaurants",
      subtitle: "Gère les restaurants partenaires de Huber : catégorie, adresse et note.",
      searchPlaceholder: "Rechercher un restaurant, une catégorie, une adresse…",
      searchKeys: ["nom", "categorie", "adresse", "statut"],
      columns: [
        { key: "nom",       label: "Nom" },
        { key: "categorie", label: "Catégorie" },
        { key: "adresse",   label: "Adresse" },
        { key: "note",      label: "Note", suffix: " / 5" },
        { key: "statut",    label: "Statut", badge: true },
      ],
      fields: [
        { name: "nom",       label: "Nom du restaurant", type: "text", required: true, placeholder: "ex. Koba Resto" },
        { name: "categorie", label: "Catégorie", type: "select", options: ["Malgache", "Grillades", "Fast-food", "Fruits de mer", "Dessert", "Autre"] },
        { name: "adresse",   label: "Adresse",   type: "text", required: true, placeholder: "ex. Analakely, Antananarivo" },
        { name: "note",      label: "Note (sur 5)", type: "number", required: true, min: 0, max: 5, step: 0.1 },
        { name: "statut",    label: "Statut", type: "select", options: ["Ouvert", "Fermé"] },
      ],
    },

    plats: {
      title: "Plats",
      subtitle: "Gère le menu proposé par les restaurants partenaires, avec le prix en Ariary.",
      searchPlaceholder: "Rechercher un plat, un restaurant, une catégorie…",
      searchKeys: ["nom", "restaurant", "categorie", "statut"],
      columns: [
        { key: "nom",        label: "Plat" },
        { key: "restaurant", label: "Restaurant" },
        { key: "categorie",  label: "Catégorie" },
        { key: "prix",       label: "Prix", money: true },
        { key: "statut",     label: "Statut", badge: true },
      ],
      fields: [
        { name: "nom",        label: "Nom du plat", type: "text", required: true, placeholder: "ex. Romazava" },
        { name: "restaurant", label: "Restaurant",  type: "text", required: true, placeholder: "ex. Koba Resto" },
        { name: "categorie",  label: "Catégorie", type: "select", options: ["Plat principal", "Grillade", "Fast-food", "Fruits de mer", "Dessert", "Boisson"] },
        { name: "prix",       label: "Prix (Ar)", type: "number", required: true, min: 0, step: 500 },
        { name: "statut",     label: "Statut", type: "select", options: ["Disponible", "Rupture"] },
      ],
    },

    commandes: {
      title: "Commandes",
      subtitle: "Suis les commandes en cours et livrées, avec le montant en Ariary.",
      searchPlaceholder: "Rechercher un client, un restaurant, un livreur…",
      searchKeys: ["client", "restaurant", "livreur", "adresse", "statut"],
      columns: [
        { key: "client",     label: "Client" },
        { key: "restaurant", label: "Restaurant" },
        { key: "livreur",    label: "Livreur" },
        { key: "adresse",    label: "Adresse de livraison" },
        { key: "montant",    label: "Montant", money: true },
        { key: "statut",     label: "Statut", badge: true },
      ],
      fields: [
        { name: "client",     label: "Client",     type: "text", required: true },
        { name: "restaurant", label: "Restaurant",  type: "text", required: true },
        { name: "livreur",    label: "Livreur",     type: "text", required: true },
        { name: "adresse",    label: "Adresse de livraison", type: "text", required: true },
        { name: "montant",    label: "Montant (Ar)", type: "number", required: true, min: 0, step: 500 },
        { name: "statut",     label: "Statut", type: "select", options: ["En préparation", "En livraison", "Livrée", "Annulée"] },
      ],
    },

    livreurs: {
      title: "Livreurs",
      subtitle: "Gère les livreurs Huber : véhicule, disponibilité et note.",
      searchPlaceholder: "Rechercher un livreur, un véhicule, un statut…",
      searchKeys: ["nom", "telephone", "vehicule", "statut"],
      columns: [
        { key: "nom",       label: "Nom" },
        { key: "telephone", label: "Téléphone" },
        { key: "vehicule",  label: "Véhicule" },
        { key: "note",      label: "Note", suffix: " / 5" },
        { key: "statut",    label: "Statut", badge: true },
      ],
      fields: [
        { name: "nom",       label: "Nom complet", type: "text", required: true, placeholder: "ex. Rija Andrianasolo" },
        { name: "telephone", label: "Téléphone",   type: "text", required: true, placeholder: "034 00 000 00" },
        { name: "vehicule",  label: "Véhicule", type: "select", options: ["Moto", "Vélo", "Pied", "Voiture"] },
        { name: "note",      label: "Note (sur 5)", type: "number", required: true, min: 0, max: 5, step: 0.1 },
        { name: "statut",    label: "Statut", type: "select", options: ["Disponible", "En livraison", "Hors service"] },
      ],
    },
  };

  const BADGE_OK   = ["Ouvert", "Disponible", "Livrée"];
  const BADGE_WARN = ["En livraison", "En préparation", "Rupture"];
  const BADGE_OFF  = ["Fermé", "Hors service", "Annulée"];

  /* ---------- État de recherche + sélection par section ---------- */
  const state = {};
  Object.keys(SECTIONS).forEach(s => { state[s] = { query: "", selected: new Set() }; });

  /* ---------- Utilitaires ---------- */
  function formatAriary(n) {
    const num = Number(n) || 0;
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " Ar";
  }

  function badgeClass(value) {
    if (BADGE_OK.includes(value)) return "badge badge--ok";
    if (BADGE_WARN.includes(value)) return "badge badge--warn";
    if (BADGE_OFF.includes(value)) return "badge badge--off";
    return "badge";
  }

  function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("is-visible"), 2200);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
  }

  /* ---------- Navigation entre vues ---------- */
  function goTo(target) {
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("is-active", v.id === target));
    document.querySelectorAll(".mainnav__link").forEach(l => l.classList.toggle("is-active", l.dataset.target === target));
    document.getElementById("mainnav").classList.remove("is-open");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (SECTIONS[target]) renderSection(target);
  }

  /* ---------- Rendu d'une section de gestion ---------- */
  function renderSection(sectionKey) {
    const cfg = SECTIONS[sectionKey];
    const host = document.querySelector(`.manage[data-section="${sectionKey}"]`);
    if (!host) return;

    const items = HuberData.getAll(sectionKey);
    const trashCount = HuberData.getTrash(sectionKey).length;
    const q = state[sectionKey].query.trim().toLowerCase();

    const filtered = q
      ? items.filter(item => cfg.searchKeys.some(k => String(item[k] ?? "").toLowerCase().includes(q)))
      : items;

    host.innerHTML = `
      <div class="manage__head">
        <div>
          <h2>${cfg.title}</h2>
          <p>${cfg.subtitle}</p>
        </div>
        <span class="manage__count">${filtered.length} / ${items.length} élément(s)</span>
      </div>

      <div class="toolbar">
        <div class="toolbar__search">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="search" placeholder="${cfg.searchPlaceholder}" value="${escapeHtml(state[sectionKey].query)}" data-action="search" />
        </div>
      

      <div class="table-wrap">
        ${filtered.length ? renderTable(cfg, filtered, sectionKey) : renderEmpty(q)}
      </div>
    `;

    attachHandlers(sectionKey, host);
  }

  function renderTable(cfg, items, sectionKey) {
    const selected = state[sectionKey].selected;
    const head = `
      <thead>
        <tr>
          <th><input type="checkbox" class="rowcheck" data-action="check-all" ${items.length && items.every(i => selected.has(i.id)) ? "checked" : ""}></th>
          ${cfg.columns.map(c => `<th>${c.label}</th>`).join("")}
        </tr>
      </thead>`;

    const rows = items.map(item => `
      <tr data-id="${item.id}">
        <td><input type="checkbox" class="rowcheck" data-action="check" data-id="${item.id}" ${selected.has(item.id) ? "checked" : ""}></td>
        ${cfg.columns.map(c => `<td>${renderCell(c, item[c.key])}</td>`).join("")}
      </tr>
    `).join("");

    return `<table>${head}<tbody>${rows}</tbody></table>`;
  }

  function renderCell(col, value) {
    if (col.money) return `<span class="price-cell">${formatAriary(value)}</span>`;
    if (col.badge) return `<span class="${badgeClass(value)}">${escapeHtml(value)}</span>`;
    return `${escapeHtml(value)}${col.suffix ?? ""}`;
  }

  function renderEmpty(hasQuery) {
    return `
      <div class="empty-state">
        <strong>${hasQuery ? "Aucun résultat" : "Aucune donnée"}</strong>
        ${hasQuery ? "Essaie un autre mot-clé ou clique sur Actualiser." : "Clique sur « Ajouter » pour créer le premier élément."}
      </div>`;
  }

  /* ---------- Gestion des événements d'une section ---------- */
  function attachHandlers(sectionKey, host) {
    const cfg = SECTIONS[sectionKey];

    host.querySelector('[data-action="search"]').addEventListener("input", e => {
      state[sectionKey].query = e.target.value;
      renderSection(sectionKey);
    });

    host.querySelector('[data-action="add"]').addEventListener("click", () => openAddModal(sectionKey));

    host.querySelector('[data-action="delete"]').addEventListener("click", () => {
      const ids = [...state[sectionKey].selected];
      if (ids.length === 0) {
        toast("Sélectionne au moins une ligne à supprimer");
        return;
      }
      HuberData.removeMany(sectionKey, ids);
      state[sectionKey].selected.clear();
      toast(`${ids.length} élément(s) supprimé(s)`);
      renderSection(sectionKey);
    });

    host.querySelector('[data-action="refresh"]').addEventListener("click", () => {
      state[sectionKey].query = "";
      state[sectionKey].selected.clear();
      renderSection(sectionKey);
      toast("Liste actualisée");
    });

    host.querySelector('[data-action="restore"]').addEventListener("click", () => {
      const restored = HuberData.restoreLast(sectionKey);
      if (restored) {
        toast(`Élément restauré : ${restored[cfg.searchKeys[0]] ?? "élément"}`);
        renderSection(sectionKey);
        requestAnimationFrame(() => {
          const row = host.querySelector(`tr[data-id="${restored.id}"]`);
          if (row) row.classList.add("is-new");
        });
      } else {
        toast("Rien à restaurer");
      }
    });

    const selectAll = host.querySelector('[data-action="check-all"]');
    if (selectAll) {
      selectAll.addEventListener("change", e => {
        const ids = [...host.querySelectorAll('[data-action="check"]')].map(cb => cb.dataset.id);
        if (e.target.checked) ids.forEach(id => state[sectionKey].selected.add(id));
        else state[sectionKey].selected.clear();
        renderSection(sectionKey);
      });
    }

    host.querySelectorAll('[data-action="check"]').forEach(cb => {
      cb.addEventListener("change", e => {
        const id = e.target.dataset.id;
        if (e.target.checked) state[sectionKey].selected.add(id);
        else state[sectionKey].selected.delete(id);
      });
    });
  }

  /* ---------- Modale générique d'ajout ---------- */
  function openAddModal(sectionKey) {
    const cfg = SECTIONS[sectionKey];
    const backdrop = document.getElementById("modalBackdrop");
    const form = document.getElementById("modalForm");
    document.getElementById("modalTitle").textContent = `Ajouter — ${cfg.title.slice(0, -1) || cfg.title}`;

    form.innerHTML = cfg.fields.map(f => {
      if (f.type === "select") {
        return `
          <label for="f-${f.name}">${f.label}</label>
          <select id="f-${f.name}" name="${f.name}">
            ${f.options.map(o => `<option value="${o}">${o}</option>`).join("")}
          </select>`;
      }
      return `
        <label for="f-${f.name}">${f.label}</label>
        <input id="f-${f.name}" name="${f.name}" type="${f.type}"
          ${f.required ? "required" : ""}
          ${f.min !== undefined ? `min="${f.min}"` : ""}
          ${f.max !== undefined ? `max="${f.max}"` : ""}
          ${f.step !== undefined ? `step="${f.step}"` : ""}
          placeholder="${f.placeholder ?? ""}" />`;
    }).join("") + `
      <div class="modal__form-actions">
        <button type="button" class="btn btn--ghost" id="modalCancel">Annuler</button>
        <button type="submit" class="btn btn--accent">Ajouter</button>
      </div>`;

    backdrop.classList.add("is-open");
    form.querySelector("input, select")?.focus();

    const close = () => backdrop.classList.remove("is-open");
    document.getElementById("modalClose").onclick = close;
    document.getElementById("modalCancel").onclick = close;
    backdrop.onclick = e => { if (e.target === backdrop) close(); };

    form.onsubmit = e => {
      e.preventDefault();
      const data = {};
      cfg.fields.forEach(f => {
        const raw = form.querySelector(`[name="${f.name}"]`).value;
        data[f.name] = f.type === "number" ? Number(raw) : raw;
      });
      const created = HuberData.add(sectionKey, data);
      close();
      renderSection(sectionKey);
      toast("Élément ajouté");
      requestAnimationFrame(() => {
        const row = document.querySelector(`.manage[data-section="${sectionKey}"] tr[data-id="${created.id}"]`);
        if (row) row.classList.add("is-new");
      });
    };
  }

  /* ---------- Animations page d'accueil ---------- */
  function animateMeter() {
    const priceEl = document.getElementById("meterPrice");
    const platEl = document.getElementById("meterKm");
    const timeEl = document.getElementById("meterTime");
    if (!priceEl) return;

    let price = 8000, plats = 1, seconds = 0;
    setInterval(() => {
      price += 350;
      if (seconds % 6 === 0) plats += 1;
      seconds += 2;
      priceEl.textContent = formatAriary(price);
      platEl.textContent = `${plats} plat(s)`;
      const m = String(Math.floor(seconds / 60)).padStart(2, "0");
      const s = String(seconds % 60).padStart(2, "0");
      timeEl.textContent = `${m}:${s}`;
    }, 2000);
  }

  function animateStats() {
    document.querySelectorAll(".stat__num").forEach(el => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix ?? "";
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        el.textContent = value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* ---------- Initialisation ---------- */
  function init() {
    HuberData.init();

    document.querySelectorAll(".mainnav__link").forEach(link => {
      link.addEventListener("click", () => goTo(link.dataset.target));
    });
    document.getElementById("navToggle").addEventListener("click", () => {
      document.getElementById("mainnav").classList.toggle("is-open");
    });

    Object.keys(SECTIONS).forEach(renderSection);

    animateMeter();
    animateStats();
  }

  document.addEventListener("DOMContentLoaded", init);

  return { goTo };
})();
