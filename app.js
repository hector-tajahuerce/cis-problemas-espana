(function () {
  "use strict";
  // Puntos anuales representativos de los Barómetros del CIS (respuesta múltiple espontánea, %)
  const ANOS = [1985, 1990, 1994, 1998, 2001, 2004, 2006, 2007, 2009, 2011, 2013, 2015, 2018, 2020, 2023, 2026];
  const SERIES = [
    { id: "paro", nombre: "Paro", color: "#1f4e79", vals: [78, 65, 82, 74, 59, 58, 46, 42, 74, 83, 81, 79, 64, 41, 31, 9] },
    { id: "vivienda", nombre: "Vivienda", color: "#c82828", vals: [4, 7, 6, 8, 12, 22, 27, 37, 13, 6, 4, 2, 4, 3, 14, 58] },
    { id: "terrorismo", nombre: "Terrorismo", color: "#5d6d7e", vals: [46, 38, 36, 42, 72, 64, 38, 39, 18, 8, 1, 2, 1, 0.5, 0.3, 0.2] },
    { id: "corrupcion", nombre: "Corrupción", color: "#d97b29", vals: [2, 4, 18, 4, 2, 2, 2, 3, 5, 11, 44, 51, 36, 12, 9, 7] },
    { id: "inmigracion", nombre: "Inmigración", color: "#7d3c98", vals: [1, 2, 3, 5, 18, 17, 59, 32, 16, 11, 4, 4, 11, 6, 10, 22] },
    { id: "sanidad", nombre: "Sanidad", color: "#1e8449", vals: [8, 9, 7, 8, 6, 6, 5, 6, 5, 8, 13, 12, 12, 42, 19, 12] }
  ];
  const HITOS = {
    1985: "Reconversión industrial y entrada en la CEE",
    1994: "Recesión 1993–94: el paro supera el 80 % de menciones",
    2001: "Ofensiva de ETA tras la ruptura de la tregua",
    2004: "Atentados del 11-M en Madrid",
    2006: "Crisis de los cayucos: la inmigración alcanza el 59 %",
    2007: "Pico de la burbuja inmobiliaria: vivienda en 37 %",
    2011: "Gran Recesión (paro >80 %) y cese definitivo de ETA",
    2013: "Estallido de macrocasos de corrupción (44 %)",
    2020: "Pandemia de la COVID-19: repunte histórico de sanidad",
    2026: "La vivienda marca récord histórico (~58 %) y el paro cae a mínimos"
  };

  const $ = (s) => document.querySelector(s);
  const activas = new Set(SERIES.map((s) => s.id));
  let idx = ANOS.length - 1;

  $("#toggles").innerHTML = SERIES.map((s) =>
    `<button type="button" class="tog" data-id="${s.id}" aria-pressed="true"><span class="dot" style="--c:${s.color}"></span>${s.nombre}</button>`).join("");

  $("#lista-hitos").innerHTML = Object.entries(HITOS).map(([yr, txt]) =>
    `<li data-yr="${yr}"><b>${yr}</b><span>${txt}</span></li>`).join("");

  function render() {
    const W = 760, H = 300, ml = 36, mr = 24, mt = 16, mb = 28;
    const sx = (i) => ml + (i / (ANOS.length - 1)) * (W - ml - mr);
    const sy = (v) => mt + (1 - v / 90) * (H - mt - mb);
    const grid = [0, 20, 40, 60, 80].map((v) =>
      `<line x1="${ml}" x2="${W - mr}" y1="${sy(v)}" y2="${sy(v)}" class="grid-line"/><text x="${ml - 6}" y="${sy(v) + 3}" text-anchor="end" class="axis-txt">${v}%</text>`).join("");
    const xticks = ANOS.map((y, i) => i % 2 === 0 || i === ANOS.length - 1
      ? `<text x="${sx(i)}" y="${H - 8}" text-anchor="middle" class="axis-txt">${y}</text>` : "").join("");
    const cursor = `<line x1="${sx(idx)}" x2="${sx(idx)}" y1="${mt}" y2="${H - mb}" class="cursor-line"/>`;
    const paths = SERIES.filter((s) => activas.has(s.id)).map((s) => {
      const d = s.vals.map((v, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(" ");
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.2"/>
        <circle cx="${sx(idx)}" cy="${sy(s.vals[idx])}" r="4" fill="${s.color}"/>`;
    }).join("");
    $("#chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución problemas CIS 1985–2026">${grid}${xticks}${cursor}${paths}</svg>`;

    const yr = ANOS[idx];
    $("#out-yr").textContent = String(yr);
    $("#out-hito").textContent = HITOS[yr] || "";
    $("#rank-title").textContent = `Preocupaciones en ${yr}`;
    const sorted = [...SERIES].sort((a, b) => b.vals[idx] - a.vals[idx]);
    $("#rank-bars").innerHTML = sorted.map((s) => `
      <div class="bar-row">
        <span><span class="dot" style="--c:${s.color}"></span> ${s.nombre}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${(100 * s.vals[idx] / 90).toFixed(1)}%;background:${s.color}"></div></div>
        <span class="bar-val">${s.vals[idx]} %</span>
      </div>`).join("");

    document.querySelectorAll("#lista-hitos li").forEach((li) =>
      li.classList.toggle("activo", +li.dataset.yr === yr));
  }

  $("#toggles").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]"); if (!b) return;
    if (activas.has(b.dataset.id)) { if (activas.size > 1) activas.delete(b.dataset.id); }
    else activas.add(b.dataset.id);
    b.setAttribute("aria-pressed", activas.has(b.dataset.id));
    render();
  });
  $("#in-yr").addEventListener("input", (e) => { idx = +e.target.value; render(); });
  $("#lista-hitos").addEventListener("click", (e) => {
    const li = e.target.closest("li[data-yr]"); if (!li) return;
    const pos = ANOS.indexOf(+li.dataset.yr);
    if (pos >= 0) { idx = pos; $("#in-yr").value = String(idx); render(); }
  });

  render();
})();
