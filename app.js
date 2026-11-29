"use strict";
/* বাংলাদেশ Civ v2 — মূল অ্যাপ লজিক (zero-build, vanilla JS) */

const BN_DIGITS = ["০","১","২","৩","৪","৫","৬","৭","৮","৯"];
const toBn = (s) => String(s).replace(/\d/g, (d) => BN_DIGITS[+d]);
const fmtInt = (n) => toBn(Math.round(n).toLocaleString("en-IN"));
const fmtPct = (n) => toBn(n.toFixed(1)) + "%";
const fmtScore = (n) => toBn(n) + "/১০";

/* ---------- ভৌগোলিক শ্রেণি (geoType থেকে) ---------- */
function geoCategory(d) {
  const t = d.geoType;
  if (t.includes("হাওর")) return "হাওরাঞ্চল";
  if (t.includes("পার্বত্য") || t.includes("পাহাড়")) return "পাহাড়ি অঞ্চল";
  if (t.includes("সুন্দরবন") || t.includes("উপকূল") || t.includes("সমুদ্র") || t.includes("দ্বীপ") || t.includes("মোহনা")) return "উপকূল ও দ্বীপ";
  if (t.includes("বরেন্দ্র")) return "বরেন্দ্র ভূমি";
  if (t.includes("চর")) return "চরাঞ্চল";
  if (t.includes("মধুপুর") || t.includes("টিলা")) return "টিলা/মধুপুর";
  if (t.includes("বিল")) return "বিলাঞ্চল";
  return "নদী প্লাবনভূমি";
}
const GEO_CATS = {
  "হাওরাঞ্চল": "#29b6f6", "পাহাড়ি অঞ্চল": "#8d6e63", "উপকূল ও দ্বীপ": "#26a69a",
  "বরেন্দ্র ভূমি": "#d4a017", "চরাঞ্চল": "#ffb74d", "টিলা/মধুপুর": "#7cb342",
  "বিলাঞ্চল": "#4db6ac", "নদী প্লাবনভূমি": "#66bb6a",
};

/* ---------- লেন্স সংজ্ঞা (১১টি) ---------- */
const LENSES = {
  pop: {
    label: "জনসংখ্যা", icon: "👥", key: "pop", log: true,
    colors: ["#f7e8b0", "#e8a33d", "#b85c1e", "#6e2b12"],
    format: (d) => fmtInt(d.pop) + " জন", legendMin: "কম", legendMax: "বেশি",
    note: "জনশুমারি ২০২২ (গণনাকৃত)।",
  },
  density: {
    label: "জনঘনত্ব", icon: "🏙️", key: "density", log: true,
    colors: ["#fde8e0", "#f2a65a", "#d94f30", "#7a1408"],
    format: (d) => fmtInt(d.density) + " জন/বর্গকিমি", legendMin: "কম", legendMax: "বেশি",
    note: "জনসংখ্যা ÷ আয়তন (হিসাবকৃত)।",
  },
  literacy: {
    label: "সাক্ষরতার হার", icon: "📚", key: "literacy", log: false,
    colors: ["#e6f4d7", "#9ccc65", "#43a047", "#1b5e20"],
    format: (d) => (d.litApprox ? "~" : "") + fmtPct(d.literacy), legendMin: "কম", legendMax: "বেশি",
    note: "BBS Census 2022 (৭+ বয়স)। ~ = বিভাগীয় হার (আনুমানিক)।",
  },
  poverty: {
    label: "দারিদ্র্যের হার", icon: "📉", key: "poverty", log: false,
    colors: ["#f3e5f5", "#ce93d8", "#8e24aa", "#4a148c"],
    format: (d) => (d.povApprox ? "~" : "") + fmtPct(d.poverty), legendMin: "কম", legendMax: "বেশি",
    note: "BBS Poverty Map 2022। ~ = HIES বিভাগীয় হার (আনুমানিক)।",
  },
  area: {
    label: "আয়তন", icon: "🗺️", key: "area", log: false,
    colors: ["#e3f2fd", "#64b5f6", "#1e88e5", "#0d47a1"],
    format: (d) => fmtInt(d.area) + " বর্গকিমি", legendMin: "ছোট", legendMax: "বড়",
    note: "BBS জেলা আয়তন।",
  },
  gold: {
    label: "সোনা (অর্থনীতি)", icon: "🪙", key: "gold", log: false,
    colors: ["#fff8e1", "#ffe082", "#ffb300", "#e65100"],
    format: (d) => fmtScore(d.gold), legendMin: "কম", legendMax: "বেশি",
    note: "অর্থনৈতিক সক্রিয়তার প্রক্সি স্কোর (১–১০) — GDP নয়।",
  },
  flood: {
    label: "বন্যা ঝুঁকি", icon: "🌊", key: "flood", log: false,
    colors: ["#e1f5fe", "#4fc3f7", "#0288d1", "#01579b"],
    format: (d) => fmtScore(d.flood) + (d.floodPct != null ? " (" + toBn(d.floodPct) + "% প্লাবনভূমিতে)" : ""),
    legendMin: "কম ঝুঁকি", legendMax: "বেশি ঝুঁকি",
    note: "ঝুঁকি সূচক ১–১০ (BDPolicyLab/GloFAS প্লাবনভূমি % ও World Bank RIVER তালিকার ভিত্তিতে সম্পাদকীয় সূচক)।",
  },
  rice: {
    label: "ধান উৎপাদন", icon: "🌾", key: "rice", log: false,
    colors: ["#f1f8e9", "#aed581", "#689f38", "#33691e"],
    format: (d) => fmtScore(d.rice), legendMin: "কম", legendMax: "বেশি",
    note: "ধান উৎপাদন শক্তির সূচক ১–১০ (BBS কৃষি পরিসংখ্যান ২০২৫ / TBS শীর্ষ উৎপাদক তালিকার ভিত্তিতে সম্পাদকীয় সূচক)।",
  },
  industry: {
    label: "শিল্প/গার্মেন্টস", icon: "🏭", key: "industry", log: false,
    colors: ["#eceff1", "#90a4ae", "#546e7a", "#263238"],
    format: (d) => fmtScore(d.industry) + (d.garments != null ? " (" + fmtInt(d.garments) + " গার্মেন্টস কারখানা)" : ""),
    legendMin: "কম", legendMax: "বেশি",
    note: "শিল্প ঘনত্ব সূচক ১–১০। কারখানা সংখ্যা: Mapped in Bangladesh জরিপ (শুধু ৪ জেলায় প্রকাশিত; বাকি ৬০ জেলায় মোট ৭৬টি)।",
  },
  edu: {
    label: "শিক্ষা প্রতিষ্ঠান", icon: "🎓", key: "eduUni", log: false,
    colors: ["#f3e5f5", "#ba68c8", "#8e24aa", "#4a148c"],
    format: (d) => "~" + toBn(d.eduUni) + "টি পাবলিক বিশ্ববিদ্যালয়", legendMin: "কম", legendMax: "বেশি",
    note: "পাবলিক বিশ্ববিদ্যালয়ের সংখ্যা (UGC তালিকাভিত্তিক আনুমানিক)।",
  },
  geo: {
    label: "ভৌগোলিক চরিত্র", icon: "🧭", key: "geoCat", categorical: true,
    format: (d) => d.geoIcon + " " + d.geoType,
    note: "ভূ-প্রাকৃতিক অঞ্চল (Banglapedia-র ভিত্তিতে): হাওর, উপকূল, পাহাড়, বরেন্দ্র, চর ইত্যাদি।",
  },
};

let currentLens = "pop";
let selectedName = null;
let divisionFilter = "";
let mapView = "real"; // real | hex

/* ---------- প্রজেকশন ---------- */
const LON_MIN = 88.0, LON_MAX = 92.7, LAT_MIN = 20.55, LAT_MAX = 26.68;
const W = 900, H = 1270;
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
DISTRICTS.forEach((d) => { d.geoCat = geoCategory(d); byName[d.name] = d; });
const geoByName = {};
BD_GEO.forEach((f) => (geoByName[f.name] = f));

/* Civ ইল্ড — ডেটা থেকে স্বচ্ছভাবে হিসাবকৃত খেলার সংখ্যা */
function yields(d) {
  const sci = Math.min(10, Math.round(d.literacy / 12) + (d.eduUni > 0 ? 1 : 0) + (d.eduUni >= 3 ? 1 : 0));
  return { gold: d.gold, food: d.rice, prod: d.industry, sci };
}

/* জাতীয় ও বিভাগীয় গড় */
function avg(key, list) {
  const arr = list || DISTRICTS;
  return arr.reduce((s, d) => s + d[key], 0) / arr.length;
}
const NAT = {};
["pop","density","literacy","poverty","area","gold","flood","rice","industry","eduUni"].forEach((k) => (NAT[k] = avg(k)));
function divAvg(div, key) { return avg(key, DISTRICTS.filter((d) => d.division === div)); }

/* ---------- DOM ---------- */
const svg = document.getElementById("map");
const hexSvg = document.getElementById("hexmap");
const tooltip = document.getElementById("tooltip");
const detailCard = document.getElementById("detailCard");
const NS = "http://www.w3.org/2000/svg";
const pathEls = {}, labelEls = {}, hexEls = {}, hexLabelEls = {};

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

/* ---------- হেক্স গ্রিড ---------- */
function hexPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    pts.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1));
  }
  return pts.join(" ");
}
function buildHexMap() {
  const R = 46, SQ3 = Math.sqrt(3);
  const used = new Set();
  const key = (q, r) => q + "," + r;
  const items = BD_GEO.map((f) => ({ f, x: projX(f.centroid[0]), y: projY(f.centroid[1]) }));
  items.sort((a, b) => a.y - b.y || a.x - b.x);
  items.forEach(({ f, x, y }) => {
    // pointy-top axial from pixel
    let q = (SQ3 / 3 * x - 1 / 3 * y) / R;
    let r = (2 / 3 * y) / R;
    let rq = Math.round(q), rr = Math.round(r);
    // collision: spiral search
    if (used.has(key(rq, rr))) {
      outer: for (let rad = 1; rad < 8; rad++) {
        for (let dq = -rad; dq <= rad; dq++) {
          for (let dr = -rad; dr <= rad; dr++) {
            if (Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr)) !== rad) continue;
            if (!used.has(key(rq + dq, rr + dr))) { rq += dq; rr += dr; break outer; }
          }
        }
      }
    }
    used.add(key(rq, rr));
    const cx = R * SQ3 * (rq + rr / 2), cy = R * 1.5 * rr;
    const pg = document.createElementNS(NS, "polygon");
    pg.setAttribute("points", hexPoints(cx, cy, R - 3));
    pg.setAttribute("class", "hexcell");
    pg.dataset.name = f.name;
    pg.addEventListener("click", () => selectDistrict(f.name, true));
    pg.addEventListener("mousemove", (e) => showTooltip(e, f.name));
    pg.addEventListener("mouseleave", () => (tooltip.hidden = true));
    hexSvg.appendChild(pg);
    hexEls[f.name] = pg;
    const d = byName[f.name];
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", cx.toFixed(1)); t.setAttribute("y", (cy + 4).toFixed(1));
    t.setAttribute("class", "hexlabel");
    t.textContent = d ? d.bn : f.name;
    hexSvg.appendChild(t);
    hexLabelEls[f.name] = t;
  });
}

function showTooltip(e, name) {
  const d = byName[name];
  if (!d) return;
  const lens = LENSES[currentLens];
  tooltip.innerHTML = "<b>" + d.bn + "</b> · " + lens.label + ": " + lens.format(d);
  const wrap = (mapView === "hex" ? hexSvg : svg).parentElement.getBoundingClientRect();
  tooltip.style.left = e.clientX - wrap.left + 14 + "px";
  tooltip.style.top = e.clientY - wrap.top + 12 + "px";
  tooltip.hidden = false;
}

/* ---------- লেন্স প্রয়োগ ---------- */
function lensRange(lens) {
  const vals = DISTRICTS.map((d) => d[lens.key]);
  return [Math.min(...vals), Math.max(...vals)];
}
function districtColor(d, lens, mn, mx) {
  if (lens.categorical) return GEO_CATS[d.geoCat] || "#888";
  const tr = (v) => (lens.log ? Math.log(v) : v);
  const t = tr(mx) === tr(mn) ? 0.5 : (tr(d[lens.key]) - tr(mn)) / (tr(mx) - tr(mn));
  return scaleColor(lens.colors, t);
}
function applyLens() {
  const lens = LENSES[currentLens];
  const [mn, mx] = lens.categorical ? [0, 1] : lensRange(lens);
  DISTRICTS.forEach((d) => {
    const c = districtColor(d, lens, mn, mx);
    pathEls[d.name].setAttribute("fill", c);
    hexEls[d.name].setAttribute("fill", c);
  });
  document.getElementById("mapTitle").textContent = lens.icon + " " + lens.label;
  document.getElementById("rankLensName").textContent = lens.label;
  document.getElementById("mapNote").textContent = lens.note + " জেলায় ক্লিক করলে বিস্তারিত দেখা যাবে।";
  const legend = document.getElementById("legend");
  if (lens.categorical) {
    legend.innerHTML = Object.entries(GEO_CATS).map(([k, v]) =>
      '<span class="lg-item"><span class="lg-swatch" style="background:' + v + '"></span>' + k + "</span>").join("");
  } else {
    const fake = (v) => ({ ...DISTRICTS[0], [lens.key]: v, litApprox: false, povApprox: false, floodPct: null, garments: null });
    legend.innerHTML =
      "<span>" + lens.legendMin + " (" + lens.format(fake(mn)) + ")</span>" +
      '<span class="bar" style="background:linear-gradient(90deg,' + lens.colors.join(",") + ')"></span>' +
      "<span>" + lens.legendMax + " (" + lens.format(fake(mx)) + ")</span>";
  }
  document.querySelectorAll(".lens-btn").forEach((b) =>
    b.classList.toggle("active", b.dataset.lens === currentLens));
  // মোবাইলে লেন্স স্ট্রিপ স্লাইড হয় — সক্রিয় লেন্সটি দৃশ্যমান জায়গায় নিয়ে আসা
  const lensWrapEl = document.getElementById("lensButtons");
  const activeLensBtn = lensWrapEl && lensWrapEl.querySelector(".lens-btn.active");
  if (activeLensBtn && lensWrapEl.scrollWidth > lensWrapEl.clientWidth) {
    activeLensBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
  renderRanking();
}

function renderRanking() {
  const lens = LENSES[currentLens];
  const topEl = document.getElementById("rankTop"), botEl = document.getElementById("rankBottom");
  if (lens.categorical) {
    const counts = {};
    DISTRICTS.forEach((d) => (counts[d.geoCat] = (counts[d.geoCat] || 0) + 1));
    const rows = Object.entries(counts).sort((a, b) => b[1] - a[1])
      .map(([k, v]) => '<li><span>' + k + '</span><span class="val">' + toBn(v) + " জেলা</span></li>").join("");
    topEl.innerHTML = rows; botEl.innerHTML = '<li><span>—</span><span class="val">—</span></li>';
    return;
  }
  const sorted = [...DISTRICTS].sort((a, b) => b[lens.key] - a[lens.key]);
  const mk = (arr) =>
    arr.map((d) =>
      '<li data-name="' + d.name + '"' + (d.name === selectedName ? ' class="sel"' : "") + ">" +
      "<span>" + d.bn + "</span><span class=\"val\">" + lens.format(d) + "</span></li>"
    ).join("");
  topEl.innerHTML = mk(sorted.slice(0, 10));
  botEl.innerHTML = mk(sorted.slice(-10).reverse());
  document.querySelectorAll(".rank-list li[data-name]").forEach((li) =>
    li.addEventListener("click", () => selectDistrict(li.dataset.name, true)));
}

/* ---------- বিস্তারিত প্যানেল v2 ---------- */
function coins(gold) { return "🪙".repeat(Math.max(1, Math.round(gold / 2))); }

function miniBar(label, val, natVal, divVal, fmt, invert) {
  const max = Math.max(val, natVal, divVal) * 1.15 || 1;
  const w = (v) => Math.max(2, (v / max) * 100).toFixed(1);
  const better = invert ? val < natVal : val > natVal;
  return '<div class="mb-row"><div class="mb-head"><span>' + label + '</span><b>' + fmt(val) + "</b></div>" +
    '<div class="mb-track"><div class="mb-fill ' + (better ? "good" : "bad") + '" style="width:' + w(val) + '%"></div>' +
    '<div class="mb-mark nat" style="left:' + w(natVal) + '%" title="জাতীয় গড়: ' + fmt(natVal) + '"></div>' +
    '<div class="mb-mark div" style="left:' + w(divVal) + '%" title="বিভাগীয় গড়: ' + fmt(divVal) + '"></div></div></div>';
}

function selectDistrict(name, scroll) {
  const d = byName[name];
  if (!d) return;
  selectedName = name;
  Object.values(pathEls).forEach((p) => p.classList.remove("selected"));
  Object.values(hexEls).forEach((p) => p.classList.remove("selected"));
  pathEls[name].classList.add("selected");
  hexEls[name].classList.add("selected");
  const y = yields(d);
  const pct = (v) => fmtPct(v);
  const score = (v) => fmtScore(Math.round(v * 10) / 10);
  const bars =
    miniBar("সাক্ষরতার হার", d.literacy, NAT.literacy, divAvg(d.division, "literacy"), pct, false) +
    miniBar("দারিদ্র্যের হার", d.poverty, NAT.poverty, divAvg(d.division, "poverty"), pct, true) +
    miniBar("জনঘনত্ব", d.density, NAT.density, divAvg(d.division, "density"), (v) => fmtInt(v), false) +
    miniBar("বন্যা ঝুঁকি", d.flood, NAT.flood, divAvg(d.division, "flood"), score, true) +
    miniBar("ধান উৎপাদন", d.rice, NAT.rice, divAvg(d.division, "rice"), score, false) +
    miniBar("শিল্প ঘনত্ব", d.industry, NAT.industry, divAvg(d.division, "industry"), score, false);
  const nb = (d.neighbors || []).map((n) => {
    const nd = byName[n];
    return nd ? '<button type="button" class="nb-chip" data-name="' + n + '">' + nd.bn + "</button>" : "";
  }).join("");
  detailCard.innerHTML =
    '<div class="detail-head"><div><h2>' + d.bn + '</h2><div class="en">' + d.name + " · " + d.divisionBn + ' বিভাগ</div></div>' +
    '<span class="type-badge">' + d.type + "</span></div>" +
    '<div class="geo-row">' + d.geoIcon + " ভৌগোলিক চরিত্র: <b>" + d.geoType + "</b></div>" +
    '<div class="yield-row" title="খেলার ইল্ড — জেলার ডেটা থেকে হিসাবকৃত">' +
    '<span class="yield gold">🪙 সোনা ' + toBn(y.gold) + '</span>' +
    '<span class="yield food">🌾 খাদ্য ' + toBn(y.food) + '</span>' +
    '<span class="yield prod">⚙️ উৎপাদন ' + toBn(y.prod) + '</span>' +
    '<span class="yield sci">🔬 বিজ্ঞান ' + toBn(y.sci) + "</span></div>" +
    '<p class="detail-desc">' + d.desc + "</p>" +
    '<div class="stat-grid">' +
    stat("জনসংখ্যা (২০২২)", fmtInt(d.pop), "জন") +
    stat("আয়তন", fmtInt(d.area), "বর্গকিমি") +
    stat("জনঘনত্ব", fmtInt(d.density), "জন/বর্গকিমি") +
    stat("সাক্ষরতার হার (৭+)", (d.litApprox ? '<span class="approx-mark">~</span>' : "") + fmtPct(d.literacy), "") +
    stat("দারিদ্র্যের হার", (d.povApprox ? '<span class="approx-mark">~</span>' : "") + fmtPct(d.poverty), "") +
    stat("বন্যা ঝুঁকি সূচক", fmtScore(d.flood), d.floodPct != null ? "(" + toBn(d.floodPct) + "% প্লাবনভূমিতে)" : "") +
    stat("ধান উৎপাদন সূচক", fmtScore(d.rice), "") +
    stat("শিল্প সূচক", fmtScore(d.industry), d.garments != null ? "(" + fmtInt(d.garments) + " গার্মেন্টস কারখানা)" : "") +
    stat("পাবলিক বিশ্ববিদ্যালয়", "~" + toBn(d.eduUni), "টি") +
    stat("সোনা (অর্থনৈতিক শক্তি)", toBn(d.gold) + "/১০", coins(d.gold)) +
    "</div>" +
    (d.cropNote ? '<p class="note-line">🌾 প্রধান ফসল: ' + d.cropNote + "</p>" : "") +
    (d.eduNote ? '<p class="note-line">🎓 উল্লেখযোগ্য: ' + d.eduNote + "</p>" : "") +
    '<h4 class="sub-h">📊 জাতীয় ও বিভাগীয় গড়ের সঙ্গে তুলনা</h4>' +
    '<div class="mb-legend"><span><i class="mk nat"></i> জাতীয় গড়</span><span><i class="mk div"></i> বিভাগীয় গড়</span></div>' +
    bars +
    (nb ? '<h4 class="sub-h">🧭 প্রতিবেশী জেলা</h4><div class="nb-row">' + nb + "</div>" : "") +
    '<p class="detail-foot">জনসংখ্যা ও আয়তন: BBS জনশুমারি ২০২২। ' +
    (d.litApprox || d.povApprox
      ? '<span class="approx-mark">~</span> চিহ্নিত মান বিভাগীয় হারের ভিত্তিতে আনুমানিক।'
      : "সাক্ষরতা ও দারিদ্র্য জেলা-ভিত্তিক যাচাইকৃত।") +
    " বন্যা/ধান/শিল্প সূচক (১–১০) সম্পাদকীয় প্রক্সি স্কোর। ইল্ড = ডেটা থেকে হিসাবকৃত খেলার সংখ্যা (খাদ্য=ধান সূচক, উৎপাদন=শিল্প সূচক, বিজ্ঞান=সাক্ষরতা ও বিশ্ববিদ্যালয়ের ভিত্তিতে)।</p>";
  detailCard.querySelectorAll(".nb-chip").forEach((b) =>
    b.addEventListener("click", () => selectDistrict(b.dataset.name, true)));
  renderRanking();
  if (scroll && window.innerWidth < 900) detailCard.scrollIntoView({ behavior: "smooth", block: "start" });
}
function stat(k, v, unit) {
  return '<div class="stat-box"><div class="k">' + k + '</div><div class="v">' + v + (unit ? " <small>" + unit + "</small>" : "") + "</div></div>";
}

/* ---------- ফিল্টার / সার্চ ---------- */
function applyDivisionFilter() {
  DISTRICTS.forEach((d) => {
    const dim = divisionFilter && d.division !== divisionFilter;
    pathEls[d.name].classList.toggle("dimmed", !!dim);
    hexEls[d.name].classList.toggle("dimmed", !!dim);
    labelEls[d.name].style.opacity = dim ? 0.15 : 1;
    hexLabelEls[d.name].style.opacity = dim ? 0.15 : 1;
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
  const wAvg = (k) => DISTRICTS.reduce((s, d) => s + d[k] * d.pop, 0) / totalPop;
  const chips = [
    [fmtInt(totalPop), "মোট জনসংখ্যা (২০২২)"],
    [fmtInt(totalArea), "মোট আয়তন (বর্গকিমি)"],
    ["৬৪", "জেলা · ৮ বিভাগ"],
    [fmtPct(wAvg("literacy")), "গড় সাক্ষরতা (জনসংখ্যা-ওজনিত)"],
    [fmtPct(wAvg("poverty")), "গড় দারিদ্র্য (জনসংখ্যা-ওজনিত)"],
  ];
  document.getElementById("topStats").innerHTML =
    chips.map((c) => '<div class="stat-chip"><b>' + c[0] + "</b><span>" + c[1] + "</span></div>").join("");
}

/* ---------- ট্যাব ---------- */
function switchTab(tab) {
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  document.querySelectorAll(".tab-panel").forEach((p) => (p.hidden = p.id !== "panel-" + tab));
  if (tab === "explorer") renderExplorer();
  if (tab === "compare") renderCompare();
}
function gotoDistrict(name) {
  switchTab("map");
  selectDistrict(name, true);
}

/* ---------- তুলনা ---------- */
const CMP_ROWS = [
  ["জনসংখ্যা", (d) => d.pop, (v) => fmtInt(v), true],
  ["আয়তন (বর্গকিমি)", (d) => d.area, (v) => fmtInt(v), true],
  ["জনঘনত্ব", (d) => d.density, (v) => fmtInt(v), true],
  ["সাক্ষরতার হার", (d) => d.literacy, (v, d) => (d.litApprox ? "~" : "") + fmtPct(v), true],
  ["দারিদ্র্যের হার", (d) => d.poverty, (v, d) => (d.povApprox ? "~" : "") + fmtPct(v), false],
  ["সোনা (অর্থনীতি)", (d) => d.gold, (v) => fmtScore(v), true],
  ["বন্যা ঝুঁকি", (d) => d.flood, (v) => fmtScore(v), false],
  ["ধান উৎপাদন", (d) => d.rice, (v) => fmtScore(v), true],
  ["শিল্প ঘনত্ব", (d) => d.industry, (v) => fmtScore(v), true],
  ["পাবলিক বিশ্ববিদ্যালয়", (d) => d.eduUni, (v) => "~" + toBn(v), true],
];
function renderCompare() {
  const a = byName[document.getElementById("cmpA").value];
  const b = byName[document.getElementById("cmpB").value];
  if (!a || !b) return;
  let aWin = 0, bWin = 0;
  const rows = CMP_ROWS.map(([label, get, fmt, higherBetter]) => {
    const va = get(a), vb = get(b);
    const max = Math.max(va, vb) || 1;
    const aBetter = higherBetter ? va > vb : va < vb;
    const bBetter = higherBetter ? vb > va : vb < va;
    if (aBetter) aWin++; if (bBetter) bWin++;
    return '<div class="cmp-row"><div class="cmp-val left' + (aBetter ? " win" : "") + '">' + fmt(va, a) + "</div>" +
      '<div class="cmp-mid"><div class="cmp-label">' + label + "</div>" +
      '<div class="cmp-bars"><div class="cmp-bar left"><i style="width:' + (va / max * 100).toFixed(1) + '%"></i></div>' +
      '<div class="cmp-bar right"><i style="width:' + (vb / max * 100).toFixed(1) + '%"></i></div></div></div>' +
      '<div class="cmp-val right' + (bBetter ? " win" : "") + '">' + fmt(vb, b) + "</div></div>";
  }).join("");
  document.getElementById("compareResult").innerHTML =
    '<div class="cmp-head"><div class="cmp-name">' + a.geoIcon + " " + a.bn + '<small>' + a.type + " · " + a.divisionBn + ' বিভাগ</small></div>' +
    '<div class="cmp-score">' + toBn(aWin) + " — " + toBn(bWin) + "</div>" +
    '<div class="cmp-name right">' + b.geoIcon + " " + b.bn + '<small>' + b.type + " · " + b.divisionBn + " বিভাগ</small></div></div>" +
    rows +
    '<p class="map-note">স্কোর: কয়টি সূচকে এগিয়ে। দারিদ্র্য ও বন্যা ঝুঁকিতে কম মান ভালো।</p>';
}

/* ---------- এক্সপ্লোরার ---------- */
const EXP_COLS = [
  ["জেলা", (d) => d.bn, null],
  ["বিভাগ", (d) => d.divisionBn, null],
  ["জনসংখ্যা", (d) => d.pop, (v) => fmtInt(v)],
  ["আয়তন", (d) => d.area, (v) => fmtInt(v)],
  ["ঘনত্ব", (d) => d.density, (v) => fmtInt(v)],
  ["সাক্ষরতা %", (d) => d.literacy, (v, d) => (d.litApprox ? "~" : "") + fmtPct(v)],
  ["দারিদ্র্য %", (d) => d.poverty, (v, d) => (d.povApprox ? "~" : "") + fmtPct(v)],
  ["সোনা", (d) => d.gold, (v) => toBn(v)],
  ["বন্যা ঝুঁকি", (d) => d.flood, (v) => toBn(v)],
  ["ধান", (d) => d.rice, (v) => toBn(v)],
  ["শিল্প", (d) => d.industry, (v) => toBn(v)],
  ["বিশ্ববিদ্যালয়", (d) => d.eduUni, (v) => "~" + toBn(v)],
  ["ভূগোল", (d) => d.geoType, null],
];
const SCATTER_OPTS = [
  ["literacy", "সাক্ষরতার হার %"], ["poverty", "দারিদ্র্যের হার %"], ["density", "জনঘনত্ব"],
  ["pop", "জনসংখ্যা"], ["gold", "সোনা সূচক"], ["flood", "বন্যা ঝুঁকি"], ["rice", "ধান সূচক"],
  ["industry", "শিল্প সূচক"], ["eduUni", "বিশ্ববিদ্যালয় সংখ্যা"], ["area", "আয়তন"],
];
let expSort = { col: 2, dir: -1 };
function renderExplorer() {
  renderExpTable();
  renderScatter();
}
function renderExpTable() {
  const q = document.getElementById("expSearch").value.trim().toLowerCase();
  const head = document.getElementById("expHead");
  head.innerHTML = EXP_COLS.map(([label], i) =>
    '<th data-col="' + i + '">' + label + (expSort.col === i ? (expSort.dir === 1 ? " ▲" : " ▼") : "") + "</th>").join("");
  head.querySelectorAll("th").forEach((th) => th.addEventListener("click", () => {
    const c = +th.dataset.col;
    if (expSort.col === c) expSort.dir *= -1; else expSort = { col: c, dir: -1 };
    renderExpTable();
  }));
  const get = EXP_COLS[expSort.col][1];
  let rows = DISTRICTS.filter((d) => !q || d.bn.includes(q) || d.name.toLowerCase().includes(q) || d.divisionBn.includes(q));
  rows.sort((a, b) => {
    const va = get(a), vb = get(b);
    const cmp = typeof va === "string" ? va.localeCompare(vb, "bn") : va - vb;
    return cmp * expSort.dir;
  });
  document.getElementById("expBody").innerHTML = rows.map((d) =>
    '<tr data-name="' + d.name + '">' + EXP_COLS.map(([, g, fmt]) =>
      "<td>" + (fmt ? fmt(g(d), d) : g(d)) + "</td>").join("") + "</tr>").join("");
  document.querySelectorAll("#expBody tr").forEach((tr) =>
    tr.addEventListener("click", () => gotoDistrict(tr.dataset.name)));
}
function renderScatter() {
  const xk = document.getElementById("scatterX").value, yk = document.getElementById("scatterY").value;
  const xLabel = SCATTER_OPTS.find((o) => o[0] === xk)[1];
  const yLabel = SCATTER_OPTS.find((o) => o[0] === yk)[1];
  const svgEl = document.getElementById("scatter");
  const W2 = 760, H2 = 460, L = 70, R2 = 20, T = 20, B = 55;
  const xs = DISTRICTS.map((d) => d[xk]), ys = DISTRICTS.map((d) => d[yk]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const px = (v) => L + ((v - x0) / (x1 - x0 || 1)) * (W2 - L - R2);
  const py = (v) => H2 - B - ((v - y0) / (y1 - y0 || 1)) * (H2 - T - B);
  const divColor = { Dhaka: "#f0d47a", Chattogram: "#4fc3f7", Khulna: "#81c784", Rajshahi: "#ffb74d", Barishal: "#4db6ac", Sylhet: "#ba68c8", Rangpur: "#e57373", Mymensingh: "#fff176" };
  let s = "";
  s += '<line x1="' + L + '" y1="' + (H2 - B) + '" x2="' + (W2 - R2) + '" y2="' + (H2 - B) + '" class="axis"/>';
  s += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H2 - B) + '" class="axis"/>';
  for (let i = 0; i <= 4; i++) {
    const xv = x0 + (x1 - x0) * i / 4, yv = y0 + (y1 - y0) * i / 4;
    s += '<text x="' + px(xv) + '" y="' + (H2 - B + 20) + '" class="tick" text-anchor="middle">' + toBn(Math.round(xv * 10) / 10) + "</text>";
    s += '<text x="' + (L - 8) + '" y="' + (py(yv) + 4) + '" class="tick" text-anchor="end">' + toBn(Math.round(yv * 10) / 10) + "</text>";
    s += '<line x1="' + L + '" y1="' + py(yv) + '" x2="' + (W2 - R2) + '" y2="' + py(yv) + '" class="grid"/>';
  }
  s += '<text x="' + (W2 / 2) + '" y="' + (H2 - 8) + '" class="axis-label" text-anchor="middle">' + xLabel + "</text>";
  s += '<text x="18" y="' + (H2 / 2) + '" class="axis-label" text-anchor="middle" transform="rotate(-90 18 ' + (H2 / 2) + ')">' + yLabel + "</text>";
  DISTRICTS.forEach((d) => {
    s += '<circle cx="' + px(d[xk]).toFixed(1) + '" cy="' + py(d[yk]).toFixed(1) + '" r="6" fill="' + (divColor[d.division] || "#ccc") + '" class="dot" data-name="' + d.name + '"><title>' + d.bn + " — " + xLabel + ": " + toBn(Math.round(d[xk] * 10) / 10) + ", " + yLabel + ": " + toBn(Math.round(d[yk] * 10) / 10) + "</title></circle>";
  });
  svgEl.innerHTML = s;
  svgEl.querySelectorAll(".dot").forEach((c) => c.addEventListener("click", () => gotoDistrict(c.dataset.name)));
}

/* ---------- গেম: সভ্যতা গড়ো ---------- */
const BUILDINGS = {
  factory: { name: "কারখানা", icon: "🏭", cost: 30, desc: "প্রতি টার্নে +৩ সোনা, +২ উৎপাদন" },
  university: { name: "বিশ্ববিদ্যালয়", icon: "🎓", cost: 40, desc: "প্রতি টার্নে +৪ বিজ্ঞান" },
  irrigation: { name: "সেচ প্রকল্প", icon: "🚜", cost: 25, desc: "প্রতি টার্নে +৪ খাদ্য" },
  embankment: { name: "বাঁধ", icon: "🧱", cost: 35, desc: "বন্যা ও ঘূর্ণিঝড়ের ক্ষতি ৭০% কমায়" },
};
/* v3: গেমের বিস্ময় (একবারই বানানো যায়) */
const GAME_WONDERS = {
  bridge: { name: "মহাসেতু", icon: "🌉", cost: 120, desc: "প্রতি টার্নে +৬ সোনা (বাণিজ্য বোনাস দ্বিগুণ)", gold: 6, sci: 0, food: 0 },
  port: { name: "সমুদ্রবন্দর", icon: "🚢", cost: 150, desc: "প্রতি টার্নে +৮ সোনা", gold: 8, sci: 0, food: 0 },
  megaUni: { name: "মহাবিশ্ববিদ্যালয়", icon: "🏛️", cost: 140, desc: "প্রতি টার্নে +৮ বিজ্ঞান", gold: 0, sci: 8, food: 0 },
  granary: { name: "জাতীয় শস্যভান্ডার", icon: "🌾", cost: 110, desc: "প্রতি টার্নে +৭ খাদ্য", gold: 0, sci: 0, food: 7 },
};
/* v3: বাণিজ্য রুট বোনাস — প্রতিবেশী ও উপকূলের ভিত্তিতে */
function tradeBonus(d) {
  let b = (d.neighbors || []).length >= 6 ? 2 : (d.neighbors || []).length >= 4 ? 1 : 0;
  if (d.geoCat === "উপকূল ও দ্বীপ") b += 1;
  return b;
}
/* v3: জয়ের শর্ত */
const VICTORIES = [
  { key: "economic", name: "অর্থনৈতিক জয়", icon: "🪙", desc: "সোনা ≥ ২৫০", check: (g) => g.gold >= 250 },
  { key: "science", name: "বিজ্ঞান জয়", icon: "🔬", desc: "বিজ্ঞান ≥ ২০০", check: (g) => g.sci >= 200 },
  { key: "culture", name: "সংস্কৃতি জয়", icon: "✨", desc: "২টি বিস্ময় নির্মাণ", check: (g) => g.wonders.length >= 2 },
  { key: "foodsec", name: "খাদ্য নিরাপত্তা জয়", icon: "🌾", desc: "খাদ্য ≥ ২৫০", check: (g) => g.food >= 250 },
];
let game = null;
function gameYields() {
  const base = yields(game.district);
  const b = game.buildings;
  const tb = tradeBonus(game.district) * (game.wonders.includes("bridge") ? 2 : 1);
  const wb = { gold: 0, sci: 0, food: 0 };
  game.wonders.forEach((k) => { wb.gold += GAME_WONDERS[k].gold; wb.sci += GAME_WONDERS[k].sci; wb.food += GAME_WONDERS[k].food; });
  return {
    gold: base.gold + b.factory * 3 + tb + wb.gold,
    food: base.food + b.irrigation * 4 + wb.food,
    prod: base.prod + b.factory * 2,
    sci: base.sci + b.university * 4 + wb.sci,
    trade: tb,
  };
}
function startGame() {
  const d = byName[document.getElementById("gameDistrict").value];
  if (!d) return;
  game = {
    district: d, turn: 1, maxTurn: 20,
    gold: 20, food: 20, sci: 0, prod: 0,
    buildings: { factory: 0, university: 0, irrigation: 0, embankment: 0 },
    wonders: [],
    log: ["🏛️ " + d.bn + " রাজধানী হিসেবে প্রতিষ্ঠিত! " + d.geoIcon + " " + d.geoType + " অঞ্চল। বাণিজ্য রুট বোনাস: +" + toBn(tradeBonus(d)) + " 🪙/টার্ন।"],
    over: false,
  };
  renderGame();
}
function nextTurn() {
  if (!game || game.over) return;
  const y = gameYields();
  game.gold += y.gold; game.food += y.food; game.sci += y.sci; game.prod += y.prod;
  game.log.unshift("টার্ন " + toBn(game.turn) + ": +" + toBn(y.gold) + " 🪙, +" + toBn(y.food) + " 🌾, +" + toBn(y.sci) + " 🔬, +" + toBn(y.prod) + " ⚙️");
  // বন্যা ইভেন্ট
  const floodChance = (game.district.flood / 10) * 0.35;
  if (Math.random() < floodChance) {
    let dmg = Math.round(10 + game.district.flood * 2 + Math.random() * 10);
    if (game.buildings.embankment > 0) dmg = Math.round(dmg * 0.3);
    const foodLoss = Math.min(game.food, dmg), goldLoss = Math.min(game.gold, Math.round(dmg / 2));
    game.food -= foodLoss; game.gold -= goldLoss;
    game.log.unshift("🌊 বন্যা! ক্ষতি: −" + toBn(foodLoss) + " 🌾, −" + toBn(goldLoss) + " 🪙" + (game.buildings.embankment > 0 ? " (বাঁধ ক্ষতি কমিয়েছে)" : " — বাঁধ বানালে ক্ষতি কমত!"));
  }
  // v3: এলোমেলো ইভেন্ট
  const ev = Math.random();
  if (ev < 0.12) {
    const loss = Math.min(game.food, Math.round(8 + Math.random() * 12));
    game.food -= loss;
    game.log.unshift("☀️ খরা! ফসল ক্ষতিগ্রস্ত: −" + toBn(loss) + " 🌾");
  } else if (ev < 0.24) {
    const gain = Math.round(10 + game.district.gold * 2 + Math.random() * 10);
    game.gold += gain;
    game.log.unshift("💸 রেমিট্যান্স বুম! প্রবাসীদের পাঠানো অর্থে +" + toBn(gain) + " 🪙");
  } else if (ev < 0.36) {
    const gain = Math.round(8 + game.district.rice * 2 + Math.random() * 8);
    game.food += gain;
    game.log.unshift("🌾 বাম্পার ফসল! +" + toBn(gain) + " 🌾");
  } else if (ev < 0.44 && game.district.geoCat === "উপকূল ও দ্বীপ") {
    let dmg = Math.round(12 + Math.random() * 14);
    if (game.buildings.embankment > 0) dmg = Math.round(dmg * 0.3);
    const foodLoss = Math.min(game.food, dmg), goldLoss = Math.min(game.gold, dmg);
    game.food -= foodLoss; game.gold -= goldLoss;
    game.log.unshift("🌀 ঘূর্ণিঝড়! উপকূলে আঘাত: −" + toBn(foodLoss) + " 🌾, −" + toBn(goldLoss) + " 🪙" + (game.buildings.embankment > 0 ? " (বাঁধ ক্ষতি কমিয়েছে)" : ""));
  }
  if (game.turn >= game.maxTurn) {
    game.over = true;
    const bCount = Object.values(game.buildings).reduce((s, v) => s + v, 0);
    game.score = game.gold + game.food + game.sci * 2 + game.prod + bCount * 25 + game.wonders.length * 100;
    const won = VICTORIES.filter((v) => v.check(game));
    game.victories = won.map((v) => v.key);
    game.log.unshift("🏁 খেলা শেষ! চূড়ান্ত স্কোর: " + toBn(game.score) + (won.length ? " · অর্জিত জয়: " + won.map((v) => v.icon + " " + v.name).join(", ") : " · কোনো জয়ের শর্ত পূরণ হয়নি — আবার চেষ্টা করুন!"));
  } else {
    game.turn++;
  }
  saveGame(true);
  renderGame();
}
function buildBuilding(key) {
  if (!game || game.over) return;
  const b = BUILDINGS[key];
  if (game.gold < b.cost) { game.log.unshift("⚠️ সোনা যথেষ্ট নয় — " + b.name + " বানাতে " + toBn(b.cost) + " 🪙 লাগবে।"); renderGame(); return; }
  game.gold -= b.cost;
  game.buildings[key]++;
  game.log.unshift(b.icon + " " + b.name + " নির্মিত! (−" + toBn(b.cost) + " 🪙)");
  saveGame(true);
  renderGame();
}
/* v3: বিস্ময় নির্মাণ + সেভ/লোড */
function buildWonder(key) {
  if (!game || game.over) return;
  const w = GAME_WONDERS[key];
  if (game.wonders.includes(key)) return;
  if (game.gold < w.cost) { game.log.unshift("⚠️ সোনা যথেষ্ট নয় — " + w.name + " বানাতে " + toBn(w.cost) + " 🪙 লাগবে।"); renderGame(); return; }
  game.gold -= w.cost;
  game.wonders.push(key);
  game.log.unshift("✨ বিস্ময় নির্মিত: " + w.icon + " " + w.name + "! (−" + toBn(w.cost) + " 🪙) " + w.desc);
  saveGame(true);
  renderGame();
}
function saveGame(silent) {
  if (!game) return;
  try {
    localStorage.setItem("bdciv-game-save", JSON.stringify({
      district: game.district.name, turn: game.turn, gold: game.gold, food: game.food,
      sci: game.sci, prod: game.prod, buildings: game.buildings, wonders: game.wonders,
      log: game.log.slice(0, 8), over: game.over, score: game.score || null, victories: game.victories || [],
    }));
    if (!silent) { game.log.unshift("💾 খেলা সেভ হয়েছে।"); renderGame(); }
  } catch (e) { /* localStorage অনুপলব্ধ হলে চুপচাপ */ }
}
function loadGame() {
  try {
    const raw = localStorage.getItem("bdciv-game-save");
    if (!raw) { alert("সেভ করা খেলা পাওয়া যায়নি।"); return; }
    const s = JSON.parse(raw);
    const d = byName[s.district];
    if (!d) { alert("সেভ করা জেলা পাওয়া যায়নি।"); return; }
    game = {
      district: d, turn: s.turn, maxTurn: 20, gold: s.gold, food: s.food, sci: s.sci, prod: s.prod,
      buildings: s.buildings, wonders: s.wonders || [], log: s.log || [], over: !!s.over,
      score: s.score, victories: s.victories || [],
    };
    document.getElementById("gameDistrict").value = d.name;
    renderGame();
  } catch (e) { alert("সেভ লোড করা যায়নি।"); }
}
function renderGame() {
  const el = document.getElementById("gameArea");
  if (!game) { el.innerHTML = ""; return; }
  const d = game.district, y = gameYields();
  const bCount = Object.values(game.buildings).reduce((s, v) => s + v, 0);
  const scoreNow = game.gold + game.food + game.sci * 2 + game.prod + bCount * 25 + game.wonders.length * 100;
  const vicChips = '<div class="victory-row">' + VICTORIES.map((v) =>
    '<span class="victory-chip' + (v.check(game) ? " done" : "") + '">' + v.icon + " " + v.name + " (" + v.desc + ")</span>").join("") + "</div>";
  const wonderBtns = '<div class="wonder-row">' + Object.entries(GAME_WONDERS).map(([k, w]) => {
    const built = game.wonders.includes(k);
    return '<button type="button" class="wonder-btn' + (built ? " built" : "") + '" data-w="' + k + '"' + (built || game.gold < w.cost ? " disabled" : "") + ">" +
      w.icon + " " + w.name + (built ? " ✅" : "") + "<small>" + toBn(w.cost) + " 🪙 · " + w.desc + "</small></button>";
  }).join("") + "</div>";
  el.innerHTML =
    '<div class="game-head"><div><h3>' + d.geoIcon + " " + d.bn + ' সভ্যতা</h3><div class="en">' + d.type + " · " + d.geoType + " · বন্যা ঝুঁকি " + fmtScore(d.flood) + "</div></div>" +
    '<div class="turn-badge">টার্ন ' + toBn(Math.min(game.turn, game.maxTurn)) + " / " + toBn(game.maxTurn) + "</div></div>" +
    '<div class="res-row">' +
    '<span class="res">🪙 সোনা <b>' + toBn(game.gold) + '</b><small>+' + toBn(y.gold) + "/টার্ন</small></span>" +
    '<span class="res">🌾 খাদ্য <b>' + toBn(game.food) + '</b><small>+' + toBn(y.food) + "/টার্ন</small></span>" +
    '<span class="res">🔬 বিজ্ঞান <b>' + toBn(game.sci) + '</b><small>+' + toBn(y.sci) + "/টার্ন</small></span>" +
    '<span class="res">⚙️ উৎপাদন <b>' + toBn(game.prod) + '</b><small>+' + toBn(y.prod) + "/টার্ন</small></span>" +
    '<span class="res score">🏆 স্কোর <b>' + toBn(scoreNow) + "</b></span></div>" +
    vicChips +
    (game.over
      ? '<div class="game-over">🏁 ২০ টার্ন শেষ! ' + d.bn + " সভ্যতার চূড়ান্ত স্কোর: <b>" + toBn(game.score) + "</b>" +
        ((game.victories && game.victories.length) ? "<br>অর্জিত জয়: " + game.victories.map((k) => { const v = VICTORIES.find((x) => x.key === k); return v ? v.icon + " " + v.name : ""; }).join(", ") : "<br>কোনো জয়ের শর্ত পূরণ হয়নি — অন্য কৌশলে আবার চেষ্টা করুন!") +
        " — অন্য জেলা দিয়ে আবার খেলুন!</div>"
      : '<div class="build-row">' + Object.entries(BUILDINGS).map(([k, b]) =>
          '<button type="button" class="build-btn" data-b="' + k + '"' + (game.gold < b.cost ? " disabled" : "") + ">" +
          b.icon + " " + b.name + " (" + toBn(game.buildings[k]) + ")<small>" + toBn(b.cost) + " 🪙 · " + b.desc + "</small></button>").join("") +
        '<button type="button" id="nextTurnBtn" class="next-btn">▶ পরের টার্ন</button></div>' + wonderBtns +
        '<div class="save-row"><button type="button" id="gameSaveBtn" class="top-btn">💾 খেলা সেভ করুন</button></div>') +
    '<div class="game-log">' + game.log.slice(0, 8).map((l) => "<div>" + l + "</div>").join("") + "</div>";
  el.querySelectorAll(".build-btn").forEach((btn) => btn.addEventListener("click", () => buildBuilding(btn.dataset.b)));
  el.querySelectorAll(".wonder-btn").forEach((btn) => btn.addEventListener("click", () => buildWonder(btn.dataset.w)));
  const nt = document.getElementById("nextTurnBtn");
  if (nt) nt.addEventListener("click", nextTurn);
  const sv = document.getElementById("gameSaveBtn");
  if (sv) sv.addEventListener("click", () => saveGame(false));
}

/* ---------- শুরু ---------- */
function fillDistrictSelect(sel, def) {
  sel.innerHTML = [...DISTRICTS].sort((a, b) => a.bn.localeCompare(b.bn, "bn"))
    .map((d) => '<option value="' + d.name + '">' + d.bn + " (" + d.name + ")</option>").join("");
  if (def) sel.value = def;
}
function init() {
  buildMap();
  buildHexMap();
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

  document.getElementById("viewReal").addEventListener("click", () => setView("real"));
  document.getElementById("viewHex").addEventListener("click", () => setView("hex"));

  document.getElementById("resetBtn").addEventListener("click", () => {
    divisionFilter = ""; divSel.value = ""; search.value = "";
    applyDivisionFilter();
    selectedName = null;
    Object.values(pathEls).forEach((p) => p.classList.remove("selected"));
    Object.values(hexEls).forEach((p) => p.classList.remove("selected"));
    detailCard.innerHTML = '<p class="detail-empty">👈 মানচিত্রে কোনো জেলায় ক্লিক করুন — তার সভ্যতার বিবরণ এখানে আসবে।</p>';
    renderRanking();
  });

  document.querySelectorAll(".tab-btn").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

  fillDistrictSelect(document.getElementById("cmpA"), "Kishoreganj");
  fillDistrictSelect(document.getElementById("cmpB"), "Dhaka");
  document.getElementById("cmpA").addEventListener("change", renderCompare);
  document.getElementById("cmpB").addEventListener("change", renderCompare);

  const sx = document.getElementById("scatterX"), sy = document.getElementById("scatterY");
  SCATTER_OPTS.forEach(([k, label]) => {
    sx.innerHTML += '<option value="' + k + '">' + label + "</option>";
    sy.innerHTML += '<option value="' + k + '">' + label + "</option>";
  });
  sx.value = "literacy"; sy.value = "poverty";
  sx.addEventListener("change", renderScatter);
  sy.addEventListener("change", renderScatter);
  document.getElementById("expSearch").addEventListener("input", renderExpTable);

  fillDistrictSelect(document.getElementById("gameDistrict"), "Kishoreganj");
  document.getElementById("gameStart").addEventListener("click", startGame);
  const gl = document.getElementById("gameLoad");
  if (gl) gl.addEventListener("click", loadGame);

  applyLens();
  selectDistrict("Kishoreganj", false); // ব্যবহারকারীর নিজের জেলা দিয়ে শুরু
}
function setView(v) {
  mapView = v;
  svg.hidden = v !== "real";
  hexSvg.hidden = v !== "hex";
  document.getElementById("viewReal").classList.toggle("active", v === "real");
  document.getElementById("viewHex").classList.toggle("active", v === "hex");
}
document.addEventListener("DOMContentLoaded", init);
