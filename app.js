(function () {
  const DATA = window.INTERNSHIPS;
  const STATUSES = ["Rencana", "Terkirim", "Wawancara", "Hasil"];
  const KEY = "internshipway.tracker.v1";
  const $ = (s) => document.querySelector(s);
  const state = { q: "", sector: "", city: "", mode: "" };

  let tracker = [];
  try { tracker = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { tracker = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tracker)); } catch (e) {} };

  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    });
    kids.flat().forEach((c) => n.append(c));
    return n;
  };

  /* ---------- filter ---------- */
  const sectors = [...new Set(DATA.map((d) => d.sector))];
  const cities = [...new Set(DATA.map((d) => d.city))];

  function renderChips() {
    const box = $("#sector-chips");
    box.replaceChildren();
    ["Semua", ...sectors].forEach((s) => {
      const val = s === "Semua" ? "" : s;
      box.append(el("button", {
        class: "chip", type: "button", "aria-pressed": String(state.sector === val),
        onclick: () => { state.sector = val; renderChips(); renderGrid(); }
      }, s));
    });
  }

  $("#city").append(el("option", { value: "" }, "Semua"), ...cities.map((c) => el("option", { value: c }, c)));
  $("#q").addEventListener("input", (e) => { state.q = e.target.value.toLowerCase(); renderGrid(); });
  $("#city").addEventListener("change", (e) => { state.city = e.target.value; renderGrid(); });
  $("#mode").addEventListener("change", (e) => { state.mode = e.target.value; renderGrid(); });

  function matches(d) {
    const hay = [d.org, d.role, d.sector, d.city, ...d.tags].join(" ").toLowerCase();
    return (!state.q || hay.includes(state.q)) &&
      (!state.sector || d.sector === state.sector) &&
      (!state.city || d.city === state.city) &&
      (!state.mode || d.mode === state.mode);
  }

  function renderGrid() {
    const list = DATA.filter(matches);
    $("#count").textContent = list.length;
    const grid = $("#grid");
    grid.replaceChildren();
    if (!list.length) {
      grid.append(el("p", { class: "empty" }, "Belum ada yang cocok. Coba kata kunci lain atau reset filter."));
      return;
    }
    list.forEach((d) => {
      const saved = tracker.some((t) => t.src === d.id);
      grid.append(el("article", { class: "card" },
        el("div", { class: "meta" }, el("span", { class: "label" }, d.sector), el("span", { class: "label" }, d.mode + " / " + d.city)),
        el("h3", {}, d.org),
        el("p", { class: "role" }, d.role + " · " + d.duration),
        el("div", { class: "tags" }, d.tags.map((t) => el("span", { class: "tag" }, t))),
        d.note ? el("p", { class: "note" }, d.note) : "",
        el("div", { class: "actions" },
          el("button", {
            class: "btn small red", type: "button", ...(saved ? { disabled: "" } : {}),
            onclick: () => { addItem({ org: d.org, role: d.role, src: d.id }); renderGrid(); location.hash = "#tracker"; }
          }, saved ? "Sudah disimpan" : "Simpan ke tracker"),
          el("a", { class: "btn small", href: d.url, target: "_blank", rel: "noopener" }, "Situs resmi")
        )
      ));
    });
  }

  /* ---------- tracker ---------- */
  function addItem({ org, role = "", deadline = "", src = "" }) {
    tracker.push({ id: Date.now() + Math.random().toString(16).slice(2), org, role, deadline, src, status: "Rencana" });
    save(); renderBoard();
  }

  function daysLeft(dateStr) {
    if (!dateStr) return null;
    const diff = Math.ceil((new Date(dateStr + "T23:59:59") - new Date()) / 86400000);
    return diff;
  }

  function renderBoard() {
    const board = $("#board");
    board.replaceChildren();
    STATUSES.forEach((st) => {
      const items = tracker.filter((t) => t.status === st);
      const col = el("div", { class: "col" + (st === "Hasil" ? " hasil" : "") },
        el("h3", {}, el("span", {}, st), el("span", {}, String(items.length))));
      if (!items.length) col.append(el("p", { class: "none" }, "Kosong."));
      items.forEach((t) => {
        const dl = daysLeft(t.deadline);
        const dlText = dl === null ? "" : dl < 0 ? "Deadline lewat" : dl === 0 ? "Deadline hari ini" : "Deadline " + dl + " hari lagi";
        col.append(el("div", { class: "item" },
          el("b", {}, t.org),
          t.role ? el("span", {}, t.role) : "",
          dlText ? el("small", { class: dl !== null && dl >= 0 && dl <= 7 ? "soon" : "" }, dlText) : "",
          el("select", {
            "aria-label": "Status " + t.org,
            onchange: (e) => { t.status = e.target.value; save(); renderBoard(); }
          }, STATUSES.map((s) => el("option", { value: s, ...(s === t.status ? { selected: "" } : {}) }, s))),
          el("button", { type: "button", onclick: () => { tracker = tracker.filter((x) => x.id !== t.id); save(); renderBoard(); renderGrid(); } }, "Hapus")
        ));
      });
      board.append(col);
    });
    $("#stat-saved").textContent = tracker.length;
    $("#stat-sent").textContent = tracker.filter((t) => t.status === "Terkirim").length;
    $("#stat-int").textContent = tracker.filter((t) => t.status === "Wawancara").length;
  }

  $("#add").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    addItem({ org: f.get("org").trim(), role: f.get("role").trim(), deadline: f.get("deadline") });
    e.target.reset();
  });

  $("#stat-total").textContent = DATA.length;
  renderChips(); renderGrid(); renderBoard();
})();
