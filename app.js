"use strict";
/* বাংলাদেশ Civ — মূল অ্যাপ লজিক (zero-build, vanilla JS) */

const BN_DIGITS = ["০","১","২","৩","৪","৫","৬","৭","৮","৯"];
const toBn = (s) => String(s).replace(/\d/g, (d) => BN_DIGITS[+d]);
const fmtInt = (n) => toBn(Math.round(n).toLocaleString("en-IN"));
const fmtPct = (n) => toBn(n.toFixed(1)) + "%";

/* ---------- লেন্স সংজ্ঞা ---------- */
const LENSES = {
  pop: {
    label: "জনসংখ্যা", icon: "👥", key: "pop", log: true,
    colors: ["#f7e8b0", "#e8a33d", "#b85c1e", "#6e2b12"],
    format: (d) => fmtInt(d.pop) + " জন",
    legendMin: "কম", legendMax: "বেশি",
  },
  density: {
    label: "জনঘনত্ব", icon: "🏙️", key: "density", log: true,
    colors: ["#fde8e0", "#f2a65a", "#d94f30", "#7a1408"],
    format: (d) => fmtInt(d.density) + " জন/বর্গকিমি",
    legendMin: "কম", legendMax: "বেশি",
  },
  literacy: {
    label: "সাক্ষরতার হার", icon: "📚", key: "literacy", log: false,
    colors: ["#e6f4d7", "#9ccc65", "#43a047", "#1b5e20"],
    format: (d) => (d.litApprox ? "~" : "") + fmtPct(d.literacy),
    legendMin: "কম", legendMax: "বেশি",
  },
  poverty: {
    label: "দারিদ্র্যের হার", icon: "📉", key: "poverty", log: false,
    colors: ["#f3e5f5", "#ce93d8", "#8e24aa", "#4a148c"],
    format: (d) => (d.povApprox ? "~" : "") + fmtPct(d.poverty),
    legendMin: "কম", legendMax: "বেশি",
  },
  area: {
    label: "আয়তন", icon: "🗺️", key: "area", log: false,
    colors: ["#e3f2fd", "#64b5f6", "#1e88e5", "#0d47a1"],
    format: (d) => fmtInt(d.area) + " বর্গকিমি",
    legendMin: "ছোট", legendMax: "বড়",
  },
  gold: {
    label: "সোনা (অর্থনীতি)", icon: "🪙", key: "gold", log: false,
    colors: ["#fff8e1", "#ffe082", "#ffb300", "#e65100"],
    format: (d) => toBn(d.gold) + "/১০",
    legendMin: "কম", legendMax: "বেশি",
  },
};

let currentLens = "pop";
let selectedName = null;
let divisionFilter = "";

/* ---------- প্রজেকশন ---------- */
const LON_MIN = 88.0, LON_MAX = 92.7, LAT_MIN = 20.55, LAT_MAX = 26.68;
const W = 900, H = 1270, COS_LAT = Math.cos((23.7 * Math.PI) / 180);
const projX = (lon) => ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * W;
const projY = (lat) => ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * H;

function ringToPath(ring) {
  return ring.map((p, i) => (i === 0 ? "M" : "L") + projX(p[0]).toFixed(1) + "," + projY(p[1]).toFixed(1)).join(" ") + " Z";
}
function featureToPath(f) {
  return f.polys.map((poly) => poly.map(ringToPath).join(" ")).join(" ");
}

/* ---------- রঙ ---------- */
function hexLerp(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}
function scaleColor(colors, t) {
  t = Math.max(0, Math.min(1, t));
  const seg = t * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(seg));
  return hexLerp(colors[i], colors[i + 1], seg - i);
}

/* ---------- ডেটা লুকআপ ---------- */
const byName = {};
DISTRICTS.forEach((d) => (byName[d.name] = d));
const geoByName = {};
BD_GEO.forEach((f) => (geoByName[f.name] = f));

/* ---------- DOM ---------- */
const svg = document.getElementById("map");
const tooltip = document.getElementById("tooltip");
const detailCard = document.getElementById("detailCard");
const NS = "http://www.w3.org/2000/svg";
const pathEls = {};
const labelEls = {};

function buildMap() {
  BD_GEO.forEach((f) => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", featureToPath(f));
    p.setAttribute("class", "district");
    p.dataset.name = f.name;
    p.addEventListener("click", () => selectDistrict(f.name, true));
    p.addEventListener("mousemove", (e) => showTooltip(e, f.name));
    p.addEventListener("mouseleave", () => (tooltip.hidden = true));
    svg.appendChild(p);
    pathEls[f.name] = p;

    const d = byName[f.name];
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", projX(f.centroid[0]).toFixed(1));
    t.setAttribute("y", projY(f.centroid[1]).toFixed(1));
    t.setAttribute("class", "dlabel" + (d && d.area > 3000 ? " big" : ""));
    t.textContent = d ? d.bn : f.name;
    svg.appendChild(t);
    labelEls[f.name] = t;
  });
}

function showTooltip(e, name) {
  const d = byName[name];
  if (!d) return;
  const lens = LENSES[currentLens];
  tooltip.innerHTML = "<b>" + d.bn + "</b> · " + lens.label + ": " + lens.format(d);
  const wrap = svg.parentElement.getBoundingClientRect();
  tooltip.style.left = e.clientX - wrap.left + 14 + "px";
  tooltip.style.top = e.clientY - wrap.top + 12 + "px";
  tooltip.hidden = false;
}

/* ---------- লেন্স প্রয়োগ ---------- */
function lensRange(lens) {
  const vals = DISTRICTS.map((d) => d[lens.key]);
  return [Math.min(...vals), Math.max(...vals)];
}
function applyLens() {
  const lens = LENSES[currentLens];
  const [mn, mx] = lensRange(lens);
  const tr = (v) => (lens.log ? Math.log(v) : v);
  const tmn = tr(mn), tmx = tr(mx);
  DISTRICTS.forEach((d) => {
    const t = tmx === tmn ? 0.5 : (tr(d[lens.key]) - tmn) / (tmx - tmn);
    pathEls[d.name].setAttribute("fill", scaleColor(lens.colors, t));
  });
  document.getElementById("mapTitle").textContent = lens.icon + " " + lens.label;
  document.getElementById("rankLensName").textContent = lens.label;
  const legend = document.getElementById("legend");
  legend.innerHTML =
    "<span>" + lens.legendMin + " (" + lens.format({ ...DISTRICTS[0], [lens.key]: mn, litApprox: false, povApprox: false }) + ")</span>" +
    '<span class="bar" style="background:linear-gradient(90deg,' + lens.colors.join(",") + ')"></span>' +
    "<span>" + lens.legendMax + " (" + lens.format({ ...DISTRICTS[0], [lens.key]: mx, litApprox: false, povApprox: false }) + ")</span>";
  document.querySelectorAll(".lens-btn").forEach((b) =>
    b.classList.toggle("active", b.dataset.lens === currentLens));
  renderRanking();
}

function renderRanking() {
  const lens = LENSES[currentLens];
  const sorted = [...DISTRICTS].sort((a, b) => b[lens.key] - a[lens.key]);
  const mk = (arr) =>
    arr.map((d) =>
      '<li data-name="' + d.name + '"' + (d.name === selectedName ? ' class="sel"' : "") + ">" +
      "<span>" + d.bn + "</span><span class=\"val\">" + lens.format(d) + "</span></li>"
    ).join("");
  document.getElementById("rankTop").innerHTML = mk(sorted.slice(0, 10));
  document.getElementById("rankBottom").innerHTML = mk(sorted.slice(-10).reverse());
  document.querySelectorAll(".rank-list li").forEach((li) =>
    li.addEventListener("click", () => selectDistrict(li.dataset.name, true)));
}

/* ---------- বিস্তারিত প্যানেল ---------- */
function coins(gold) {
  return "🪙".repeat(Math.max(1, Math.round(gold / 2)));
}
function selectDistrict(name, scroll) {
  const d = byName[name];
  if (!d) return;
  selectedName = name;
  Object.values(pathEls).forEach((p) => p.classList.remove("selected"));
  pathEls[name].classList.add("selected");
  detailCard.innerHTML =
    '<div class="detail-head"><div><h2>' + d.bn + '</h2><div class="en">' + d.name + " · " + d.divisionBn + ' বিভাগ</div></div>' +
    '<span class="type-badge">' + d.type + "</span></div>" +
    '<div class="gold-row">সোনা (অর্থনৈতিক শক্তি): <span class="coins">' + coins(d.gold) + "</span> " + toBn(d.gold) + "/১০</div>" +
    '<p class="detail-desc">' + d.desc + "</p>" +
    '<div class="stat-grid">' +
    stat("জনসংখ্যা (২০২২)", fmtInt(d.pop), "জন") +
    stat("আয়তন", fmtInt(d.area), "বর্গকিমি") +
    stat("জনঘনত্ব", fmtInt(d.density), "জন/বর্গকিমি") +
    stat("সাক্ষরতার হার (৭+)", (d.litApprox ? '<span class="approx-mark">~</span>' : "") + fmtPct(d.literacy), "") +
    stat("দারিদ্র্যের হার", (d.povApprox ? '<span class="approx-mark">~</span>' : "") + fmtPct(d.poverty), "") +
    stat("বিভাগ", d.divisionBn, "") +
    "</div>" +
    '<p class="detail-foot">জনসংখ্যা ও আয়তন: BBS জনশুমারি ২০২২ (গণনাকৃত)। ' +
    (d.litApprox || d.povApprox
      ? '<span class="approx-mark">~</span> চিহ্নিত মান বিভাগীয় হারের ভিত্তিতে আনুমানিক — জেলা-ভিত্তিক যাচাইকৃত মান এখনো যোগ হয়নি।'
      : "সাক্ষরতা ও দারিদ্র্যের মান জেলা-ভিত্তিক যাচাইকৃত (BBS Census 2022 / Poverty Map 2022)।") +
    "</p>";
  renderRanking();
  if (scroll && window.innerWidth < 900) {
    detailCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
function stat(k, v, unit) {
  return '<div class="stat-box"><div class="k">' + k + '</div><div class="v">' + v + (unit ? " <small>" + unit + "</small>" : "") + "</div></div>";
}

/* ---------- ফিল্টার / সার্চ ---------- */
function applyDivisionFilter() {
  DISTRICTS.forEach((d) => {
    const dim = divisionFilter && d.division !== divisionFilter;
    pathEls[d.name].classList.toggle("dimmed", !!dim);
    labelEls[d.name].style.opacity = dim ? 0.15 : 1;
  });
}
function findDistrict(q) {
  q = q.trim().toLowerCase();
  if (!q) return null;
  return DISTRICTS.find((d) => d.bn === q || d.name.toLowerCase() === q) ||
         DISTRICTS.find((d) => d.bn.includes(q) || d.name.toLowerCase().includes(q)) || null;
}

/* ---------- শীর্ষ পরিসংখ্যান ---------- */
function renderTopStats() {
  const totalPop = DISTRICTS.reduce((s, d) => s + d.pop, 0);
  const totalArea = DISTRICTS.reduce((s, d) => s + d.area, 0);
  const avgLit = DISTRICTS.reduce((s, d) => s + d.literacy * d.pop, 0) / totalPop;
  const chips = [
    [fmtInt(totalPop), "মোট জনসংখ্যা (২০২২)"],
    [fmtInt(totalArea), "মোট আয়তন (বর্গকিমি)"],
    ["৬৪", "জেলা · ৮ বিভাগ"],
    [fmtPct(avgLit), "গড় সাক্ষরতা (জনসংখ্যা-ওজনিত)"],
  ];
  document.getElementById("topStats").innerHTML =
    chips.map((c) => '<div class="stat-chip"><b>' + c[0] + "</b><span>" + c[1] + "</span></div>").join("");
}

/* ---------- শুরু ---------- */
function init() {
  buildMap();
  renderTopStats();

  const lensWrap = document.getElementById("lensButtons");
  Object.entries(LENSES).forEach(([id, lens]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lens-btn";
    b.dataset.lens = id;
    b.textContent = lens.icon + " " + lens.label;
    b.addEventListener("click", () => { currentLens = id; applyLens(); });
    lensWrap.appendChild(b);
  });

  const divSel = document.getElementById("divisionFilter");
  [...new Set(DISTRICTS.map((d) => d.division))].sort().forEach((div) => {
    const o = document.createElement("option");
    o.value = div;
    o.textContent = DISTRICTS.find((d) => d.division === div).divisionBn + " বিভাগ";
    divSel.appendChild(o);
  });
  divSel.addEventListener("change", () => { divisionFilter = divSel.value; applyDivisionFilter(); });

  const search = document.getElementById("searchBox");
  search.addEventListener("input", () => {
    const d = findDistrict(search.value);
    if (d) selectDistrict(d.name, false);
  });
  search.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const d = findDistrict(search.value);
      if (d) selectDistrict(d.name, true);
    }
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    divisionFilter = ""; divSel.value = ""; search.value = "";
    applyDivisionFilter();
    selectedName = null;
    Object.values(pathEls).forEach((p) => p.classList.remove("selected"));
    detailCard.innerHTML = '<p class="detail-empty">👈 মানচিত্রে কোনো জেলায় ক্লিক করুন — তার সভ্যতার বিবরণ এখানে আসবে।</p>';
    renderRanking();
  });

  applyLens();
  selectDistrict("Kishoreganj", false); // ব্যবহারকারীর নিজের জেলা দিয়ে শুরু
}
document.addEventListener("DOMContentLoaded", init);
