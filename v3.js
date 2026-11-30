"use strict";
/* বাংলাদেশ Civ v3 — উপজেলা স্তর, বিস্ময়, নদী/করিডর, উপদেষ্টা, কুইজ, প্রিন্ট, শেয়ার, থিম, PWA
   app.js-এর গ্লোবালগুলো (DISTRICTS, byName, NAT, yields, projX/projY, fmtInt ইত্যাদি) ব্যবহার করে। */

/* ================= বিস্ময় ও দর্শনীয় স্থান (অবস্থান আনুমানিক) ================= */
const WONDERS = [
  { bn: "সুন্দরবন", en: "Sundarbans", district: "Bagerhat", lon: 89.72, lat: 21.95, icon: "🐅", type: "প্রাকৃতিক বিস্ময় · ম্যানগ্রোভ বন", desc: "বিশ্বের বৃহত্তম ম্যানগ্রোভ বন ও রয়েল বেঙ্গল টাইগারের আবাস; UNESCO বিশ্ব ঐতিহ্য।" },
  { bn: "কক্সবাজার সৈকত", en: "Cox's Bazar Beach", district: "Cox's Bazar", lon: 91.97, lat: 21.43, icon: "🏖️", type: "প্রাকৃতিক বিস্ময় · সমুদ্র সৈকত", desc: "বিশ্বের দীর্ঘতম প্রাকৃতিক বালুকাময় সমুদ্র সৈকত (প্রায় ১২০ কিমি)।" },
  { bn: "সাজেক ভ্যালি", en: "Sajek Valley", district: "Rangamati", lon: 92.29, lat: 23.38, icon: "⛰️", type: "পাহাড়ি পর্যটন", desc: "মেঘের ওপরে ভেসে থাকা পাহাড়ি উপত্যকা; পার্বত্য চট্টগ্রামের জনপ্রিয় পর্যটনকেন্দ্র।" },
  { bn: "টাঙ্গুয়ার হাওর", en: "Tanguar Haor", district: "Sunamganj", lon: 91.05, lat: 25.12, icon: "🦆", type: "জলাভূমি · রামসার সাইট", desc: "অতিথি পাখি ও মৎস্যসম্পদে ভরপুর বিশাল হাওর; আন্তর্জাতিকভাবে গুরুত্বপূর্ণ জলাভূমি।" },
  { bn: "রাতারগুল", en: "Ratargul Swamp Forest", district: "Sylhet", lon: 91.93, lat: 25.02, icon: "🌿", type: "জলাবন", desc: "বাংলাদেশের একমাত্র মিঠাপানির জলাবন — বর্ষায় নৌকায় ঘোরার অনন্য অভিজ্ঞতা।" },
  { bn: "সেন্ট মার্টিন দ্বীপ", en: "Saint Martin Island", district: "Cox's Bazar", lon: 92.32, lat: 20.62, icon: "🏝️", type: "প্রবাল দ্বীপ", desc: "বঙ্গোপসাগরের একমাত্র প্রবাল দ্বীপ; স্বচ্ছ পানি ও নারকেল বাগানের জন্য বিখ্যাত।" },
  { bn: "কুয়াকাটা", en: "Kuakata", district: "Patuakhali", lon: 90.12, lat: 21.82, icon: "🌅", type: "সমুদ্র সৈকত", desc: "একই সৈকত থেকে সূর্যোদয় ও সূর্যাস্ত — দুটোই দেখা যায় বলে 'সাগরকন্যা' নামে পরিচিত।" },
  { bn: "শ্রীমঙ্গল চা বাগান", en: "Sreemangal Tea Gardens", district: "Moulvibazar", lon: 91.73, lat: 24.31, icon: "🍃", type: "চা বাগান", desc: "বাংলাদেশের চায়ের রাজধানী; সবুজ টিলাজুড়ে বিস্তীর্ণ চা বাগান।" },
  { bn: "সোমপুর বিহার (পাহাড়পুর)", en: "Somapura Mahavihara", district: "Naogaon", lon: 88.98, lat: 25.03, icon: "🛕", type: "প্রত্নতাত্ত্বিক বিস্ময়", desc: "পাল যুগের বিশাল বৌদ্ধ বিহার; UNESCO বিশ্ব ঐতিহ্য — হিমালয়ের দক্ষিণে অন্যতম বৃহৎ।" },
  { bn: "ময়নামতি", en: "Mainamati", district: "Cumilla", lon: 91.14, lat: 23.43, icon: "🏺", type: "প্রত্নতাত্ত্বিক স্থান", desc: "প্রাচীন বৌদ্ধ সভ্যতার ধ্বংসাবশেষ — শালবন বিহারসহ বহু প্রত্নস্থল।" },
  { bn: "লালবাগ কেল্লা", en: "Lalbagh Fort", district: "Dhaka", lon: 90.39, lat: 23.72, icon: "🏰", type: "ঐতিহাসিক দুর্গ", desc: "মুঘল আমলের অসমাপ্ত দুর্গ (১৬৭৮) — পুরান ঢাকার অন্যতম নিদর্শন।" },
  { bn: "আহসান মঞ্জিল", en: "Ahsan Manzil", district: "Dhaka", lon: 90.41, lat: 23.71, icon: "🏛️", type: "ঐতিহাসিক প্রাসাদ", desc: "বুড়িগঙ্গার তীরে ঢাকার নবাবদের গোলাপি প্রাসাদ; এখন জাদুঘর।" },
  { bn: "যমুনা সেতু", en: "Jamuna Bridge", district: "Tangail", lon: 89.78, lat: 24.4, icon: "🌉", type: "অবকাঠামো বিস্ময়", desc: "যমুনা নদীর ওপর ৪.৮ কিমি দীর্ঘ সেতু — উত্তরবঙ্গের সঙ্গে রাজধানীর সংযোগ।" },
  { bn: "পদ্মা সেতু", en: "Padma Bridge", district: "Munshiganj", lon: 90.26, lat: 23.44, icon: "🌉", type: "অবকাঠামো বিস্ময়", desc: "পদ্মা নদীর ওপর ৬.১৫ কিমি দীর্ঘ সেতু — দক্ষিণ-পশ্চিমাঞ্চলের অর্থনীতির মোড় ঘুরিয়ে দিয়েছে।" },
  { bn: "চট্টগ্রাম বন্দর (কর্ণফুলী)", en: "Chattogram Port", district: "Chattogram", lon: 91.83, lat: 22.25, icon: "🚢", type: "সমুদ্রবন্দর", desc: "দেশের প্রধান সমুদ্রবন্দর — আমদানি-রপ্তানির সিংহভাগ এখান দিয়ে যায়।" },
  { bn: "হাকালুকি হাওর", en: "Hakaluki Haor", district: "Moulvibazar", lon: 92.03, lat: 24.67, icon: "🐟", type: "জলাভূমি · রামসার সাইট", desc: "দেশের অন্যতম বৃহৎ হাওর; মাছ ও অতিথি পাখির অভয়ারণ্য।" },
  { bn: "নিঝুম দ্বীপ", en: "Nijhum Dwip", district: "Noakhali", lon: 91.02, lat: 22.07, icon: "🦌", type: "দ্বীপ · জাতীয় উদ্যান", desc: "মেঘনার মোহনায় নির্জন দ্বীপ; চিত্রা হরিণের আবাস ও ম্যানগ্রোভ বন।" },
  { bn: "লাউয়াছড়া জাতীয় উদ্যান", en: "Lawachara National Park", district: "Moulvibazar", lon: 91.78, lat: 24.33, icon: "🐒", type: "জাতীয় উদ্যান", desc: "চিরসবুজ বন; উল্লুক ও নানা বন্যপ্রাণীর আবাস।" },
  { bn: "মাধবকুণ্ড জলপ্রপাত", en: "Madhabkunda Waterfall", district: "Moulvibazar", lon: 92.22, lat: 24.64, icon: "💧", type: "জলপ্রপাত", desc: "দেশের অন্যতম বৃহৎ জলপ্রপাত; পাহাড়ি ঝরনার মনোরম দৃশ্য।" },
  { bn: "জাফলং", en: "Jaflong", district: "Sylhet", lon: 92.02, lat: 25.16, icon: "🪨", type: "পাহাড়ি নদী ও পাথর", desc: "ভারত সীমান্তে পিয়াইন নদীর স্বচ্ছ পানি, পাথর আর মেঘালয়ের পাহাড়ের দৃশ্য।" },
];

/* ================= নদী ও করিডর (আনুমানিক রেখাচিত্র) ================= */
const RIVERS = [
  { bn: "যমুনা", pts: [[89.75, 26.55], [89.65, 25.8], [89.7, 25.1], [89.85, 24.5], [89.9, 24.0], [89.82, 23.75]] },
  { bn: "পদ্মা", pts: [[88.15, 24.55], [88.55, 24.25], [89.1, 23.95], [89.82, 23.75], [90.26, 23.44], [90.55, 23.2], [90.85, 22.95], [91.0, 22.55], [91.08, 22.15]] },
  { bn: "মেঘনা", pts: [[91.12, 24.95], [91.05, 24.3], [90.98, 23.7], [91.0, 23.05], [91.0, 22.55]] },
  { bn: "সুরমা", pts: [[92.15, 25.1], [91.7, 25.02], [91.3, 24.95], [91.12, 24.95]] },
  { bn: "তিস্তা", pts: [[88.85, 26.55], [89.05, 25.95], [89.35, 25.55], [89.65, 25.2]] },
  { bn: "কর্ণফুলী", pts: [[92.3, 22.65], [92.0, 22.45], [91.83, 22.25]] },
];
const ROUTES = [
  { bn: "ঢাকা–চট্টগ্রাম", pts: [[90.41, 23.78], [90.75, 23.55], [91.1, 23.35], [91.45, 23.05], [91.7, 22.6], [91.83, 22.35]] },
  { bn: "ঢাকা–খুলনা", pts: [[90.41, 23.78], [90.26, 23.44], [89.95, 23.05], [89.55, 22.85]] },
  { bn: "ঢাকা–রাজশাহী", pts: [[90.41, 23.78], [89.95, 24.05], [89.5, 24.3], [88.6, 24.37]] },
  { bn: "ঢাকা–সিলেট", pts: [[90.41, 23.78], [90.95, 24.0], [91.4, 24.35], [91.87, 24.9]] },
  { bn: "ঢাকা–রংপুর", pts: [[90.41, 23.78], [89.85, 24.35], [89.35, 24.95], [89.25, 25.75]] },
  { bn: "ঢাকা–বরিশাল", pts: [[90.41, 23.78], [90.3, 23.2], [90.35, 22.7]] },
];

/* ================= সহায়ক ================= */
function rankOf(key, name, desc) {
  const sorted = [...DISTRICTS].sort((a, b) => (desc === false ? a[key] - b[key] : b[key] - a[key]));
  return sorted.findIndex((d) => d.name === name) + 1;
}
function diffText(val, nat, unit, invert) {
  const diff = val - nat;
  const abs = Math.abs(diff);
  const better = invert ? diff < 0 : diff > 0;
  if (abs < 0.05) return "জাতীয় গড়ের প্রায় সমান";
  return "জাতীয় গড়ের চেয়ে " + toBn(abs.toFixed(1)) + unit + " " + (diff > 0 ? "বেশি" : "কম") + (better ? " ✅" : " ⚠️");
}

/* ================= উপদেষ্টা ================= */
function renderAdvisors(d) {
  const card = document.getElementById("advisorCard");
  const list = document.getElementById("advisorList");
  if (!card || !list) return;
  const totalPop = DISTRICTS.reduce((s, x) => s + x.pop, 0);
  const popShare = (d.pop / totalPop) * 100;
  const lens = LENSES[currentLens];
  const adv = [
    { icon: "🌾", title: "কৃষি উপদেষ্টা", text: "ধান উৎপাদন সূচক " + fmtScore(d.rice) + " — " + diffText(d.rice, NAT.rice, "", false) + "।" + (d.cropNote ? " " + d.cropNote + "।" : "") + (d.flood >= 8 ? " বন্যা ঝুঁকি বেশি বলে বন্যাসহিষ্ণু ধান ও আগাম ফসল কাটা জরুরি।" : "") },
    { icon: "🏭", title: "শিল্প উপদেষ্টা", text: "শিল্প ঘনত্ব সূচক " + fmtScore(d.industry) + " — " + diffText(d.industry, NAT.industry, "", false) + "।" + (d.garments != null ? " এখানে রপ্তানিমুখী গার্মেন্টস কারখানা " + fmtInt(d.garments) + "টি (Mapped in Bangladesh জরিপ)।" : " রপ্তানিমুখী গার্মেন্টস কারখানা এখানে খুব কম — দেশের কারখানার সিংহভাগ ঢাকা, গাজীপুর, নারায়ণগঞ্জ ও চট্টগ্রামে।") },
    { icon: "🎓", title: "শিক্ষা উপদেষ্টা", text: "সাক্ষরতার হার " + (d.litApprox ? "~" : "") + fmtPct(d.literacy) + " — " + diffText(d.literacy, NAT.literacy, " শতাংশ পয়েন্ট", false) + "। পাবলিক বিশ্ববিদ্যালয় ~" + toBn(d.eduUni) + "টি।" + (d.eduNote ? " " + d.eduNote + "।" : "") },
    { icon: "🌊", title: "দুর্যোগ উপদেষ্টা", text: "বন্যা ঝুঁকি সূচক " + fmtScore(d.flood) + (d.floodPct != null ? " — জনসংখ্যার " + toBn(d.floodPct) + "% ১০০-বছরের প্লাবনভূমিতে বাস করে (BDPolicyLab/GloFAS)।" : "।") + (d.flood >= 8 ? " বাঁধ, উঁচু আশ্রয়কেন্দ্র ও আগাম সতর্কতা এখানে অগ্রাধিকার।" : d.flood <= 3 ? " বন্যার ঝুঁকি তুলনামূলক কম।" : " মাঝারি ঝুঁকি — বর্ষায় সতর্কতা দরকার।") },
    { icon: "🪙", title: "অর্থনীতি উপদেষ্টা", text: "সোনা (অর্থনৈতিক সক্রিয়তার প্রক্সি) " + fmtScore(d.gold) + " — " + diffText(d.gold, NAT.gold, "", false) + "। জনঘনত্বে ৬৪ জেলার মধ্যে অবস্থান " + toBn(rankOf("density", d.name)) + " নম্বরে।" },
    { icon: "🌿", title: "পরিবেশ উপদেষ্টা", text: "ভৌগোলিক চরিত্র: " + d.geoType + " (" + d.geoCat + ")।" + (d.geoCat === "হাওরাঞ্চল" ? " হাওরের মৎস্য ও জলাভূমি রক্ষা এখানকার অর্থনীতির প্রাণ।" : d.geoCat === "উপকূল ও দ্বীপ" ? " উপকূলীয় বন ও ঘূর্ণিঝড় আশ্রয়কেন্দ্র জীবন রক্ষায় গুরুত্বপূর্ণ।" : d.geoCat === "পাহাড়ি অঞ্চল" ? " পাহাড়ি বন ও ঝুম চাষের টেকসই ব্যবস্থাপনা জরুরি।" : " নদীভাঙন ও জলবায়ু পরিবর্তনের প্রভাব পর্যবেক্ষণ দরকার।") },
    { icon: "👥", title: "জনসংখ্যা উপদেষ্টা", text: "জনসংখ্যা " + fmtInt(d.pop) + " — দেশের মোট জনসংখ্যার " + toBn(popShare.toFixed(2)) + "%। ৬৪ জেলার মধ্যে জনসংখ্যায় অবস্থান " + toBn(rankOf("pop", d.name)) + " নম্বরে, আয়তনে " + toBn(rankOf("area", d.name)) + " নম্বরে।" },
  ];
  const lensLine = lens.categorical
    ? "বর্তমান লেন্স (" + lens.label + "): " + d.geoCat + " — এই শ্রেণিতে " + toBn(DISTRICTS.filter((x) => x.geoCat === d.geoCat).length) + "টি জেলা।"
    : "বর্তমান লেন্স (" + lens.label + "): " + lens.format(d) + " — ৬৪ জেলার মধ্যে অবস্থান " + toBn(rankOf(lens.key, d.name)) + " নম্বরে।";
  list.innerHTML = '<p class="adv-lens">' + lensLine + "</p>" + adv.map((a) =>
    '<div class="adv-card"><div class="adv-head">' + a.icon + " " + a.title + '</div><p>' + a.text + "</p></div>").join("");
  card.hidden = false;
}

/* ================= উপজেলা মানচিত্র ================= */
let upazilaEls = {};
function upazilaPath(polys) {
  return polys.map((poly) => poly.map((ring) =>
    ring.map((p, i) => (i === 0 ? "M" : "L") + projX(p[0]).toFixed(1) + "," + projY(p[1]).toFixed(1)).join(" ") + " Z").join(" ")).join(" ");
}
function renderUpazilas(d) {
  const card = document.getElementById("upazilaCard");
  const svgU = document.getElementById("upazilaMap");
  const listEl = document.getElementById("upazilaList");
  const title = document.getElementById("upazilaTitle");
  const info = document.getElementById("upazilaInfo");
  if (!card || typeof BD_UPAZILAS === "undefined") return;
  const ups = BD_UPAZILAS[d.name] || [];
  title.textContent = "🗺️ উপজেলা মানচিত্র — " + d.bn + " (" + toBn(ups.length) + "টি)";
  svgU.innerHTML = "";
  upazilaEls = {};
  if (!ups.length) { card.hidden = true; return; }
  // bbox
  let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
  ups.forEach((u) => u.polys.forEach((poly) => poly.forEach((ring) => ring.forEach((p) => {
    const x = projX(p[0]), y = projY(p[1]);
    if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
  }))));
  const w = maxx - minx, h = maxy - miny, pad = Math.max(w, h) * 0.04 + 4;
  svgU.setAttribute("viewBox", (minx - pad) + " " + (miny - pad) + " " + (w + pad * 2) + " " + (h + pad * 2));
  const areas = ups.map((u) => u.area);
  const aMin = Math.min(...areas), aMax = Math.max(...areas);
  const fontSize = Math.max(4, Math.min(w, h) / 26);
  ups.forEach((u, idx) => {
    const t = aMax === aMin ? 0.5 : (Math.log(u.area + 1) - Math.log(aMin + 1)) / (Math.log(aMax + 1) - Math.log(aMin + 1));
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", upazilaPath(u.polys));
    p.setAttribute("class", "upazila" + (u.cc ? " cc" : ""));
    p.setAttribute("fill", scaleColor(["#e8f5e9", "#a5d6a7", "#43a047", "#1b5e20"], t));
    p.dataset.idx = idx;
    p.addEventListener("click", () => selectUpazila(d, idx));
    p.addEventListener("mousemove", (e) => {
      tooltip.innerHTML = "<b>" + u.bn + "</b> · আয়তন ~" + fmtInt(u.area) + " বর্গকিমি";
      const wrap = svgU.parentElement.getBoundingClientRect();
      tooltip.style.left = e.clientX - wrap.left + 14 + "px";
      tooltip.style.top = e.clientY - wrap.top + 12 + "px";
      tooltip.hidden = false;
    });
    p.addEventListener("mouseleave", () => (tooltip.hidden = true));
    svgU.appendChild(p);
    upazilaEls[idx] = p;
    const tEl = document.createElementNS(NS, "text");
    tEl.setAttribute("x", projX(u.c[0]).toFixed(1));
    tEl.setAttribute("y", projY(u.c[1]).toFixed(1));
    tEl.setAttribute("class", "ulabel");
    tEl.setAttribute("font-size", fontSize.toFixed(1));
    tEl.textContent = u.bn;
    svgU.appendChild(tEl);
  });
  info.textContent = "উপজেলায় ক্লিক করুন। রং = আয়তন (GIS-হিসাবকৃত ~)।";
  renderUpazilaList(d, "");
  card.hidden = false;
}
function renderUpazilaList(d, q) {
  const listEl = document.getElementById("upazilaList");
  const ups = BD_UPAZILAS[d.name] || [];
  const ql = (q || "").trim().toLowerCase();
  listEl.innerHTML = ups.map((u, idx) => {
    if (ql && !u.bn.includes(ql) && !u.en.toLowerCase().includes(ql)) return "";
    return '<button type="button" class="nb-chip up-chip" data-idx="' + idx + '">' + (u.cc ? "🏙️ " : "") + u.bn + "</button>";
  }).join("") || '<span class="map-note">কোনো উপজেলা মেলেনি।</span>';
  listEl.querySelectorAll(".up-chip").forEach((b) =>
    b.addEventListener("click", () => selectUpazila(d, +b.dataset.idx)));
}
function selectUpazila(d, idx) {
  const ups = BD_UPAZILAS[d.name] || [];
  const u = ups[idx];
  if (!u) return;
  Object.values(upazilaEls).forEach((p) => p.classList.remove("selected"));
  if (upazilaEls[idx]) upazilaEls[idx].classList.add("selected");
  const totalArea = ups.reduce((s, x) => s + x.area, 0) || 1;
  const share = (u.area / totalArea) * 100;
  document.getElementById("upazilaInfo").innerHTML =
    "<b>" + u.bn + "</b> (" + u.en + ")" + (u.cc ? " — সিটি কর্পোরেশন" : " উপজেলা") +
    " · আয়তন ~" + fmtInt(u.area) + " বর্গকিমি (জেলার ~" + toBn(share.toFixed(1)) + "%)" +
    " · জেলা-স্তরের তথ্য: জনসংখ্যা " + fmtInt(d.pop) + ", সাক্ষরতা " + (d.litApprox ? "~" : "") + fmtPct(d.literacy) +
    ", দারিদ্র্য " + (d.povApprox ? "~" : "") + fmtPct(d.poverty) + "। উপজেলা-ভিত্তিক জনসংখ্যার প্রকাশিত টেবিল এই ডেটাসেটে নেই।";
}

/* ================= মানচিত্রের স্তর: বিস্ময়, নদী, করিডর ================= */
function buildLayers() {
  const gW = document.createElementNS(NS, "g"); gW.id = "wonderLayer"; gW.style.display = "none";
  WONDERS.forEach((w, i) => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", projX(w.lon)); c.setAttribute("cy", projY(w.lat));
    c.setAttribute("r", 13); c.setAttribute("class", "wonder-dot");
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", projX(w.lon)); t.setAttribute("y", projY(w.lat) + 5);
    t.setAttribute("class", "wonder-icon"); t.textContent = w.icon;
    const hit = document.createElementNS(NS, "circle");
    hit.setAttribute("cx", projX(w.lon)); hit.setAttribute("cy", projY(w.lat));
    hit.setAttribute("r", 16); hit.setAttribute("class", "wonder-hit");
    hit.addEventListener("click", () => showWonder(i));
    hit.addEventListener("mousemove", (e) => {
      tooltip.innerHTML = "<b>" + w.bn + "</b> · " + w.type;
      const wrap = svg.parentElement.getBoundingClientRect();
      tooltip.style.left = e.clientX - wrap.left + 14 + "px";
      tooltip.style.top = e.clientY - wrap.top + 12 + "px";
      tooltip.hidden = false;
    });
    hit.addEventListener("mouseleave", () => (tooltip.hidden = true));
    gW.appendChild(c); gW.appendChild(t); gW.appendChild(hit);
  });
  svg.appendChild(gW);

  const mkLines = (items, cls, labelCls) => {
    const g = document.createElementNS(NS, "g"); g.style.display = "none";
    items.forEach((it) => {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", it.pts.map((p, i) => (i === 0 ? "M" : "L") + projX(p[0]).toFixed(1) + "," + projY(p[1]).toFixed(1)).join(" "));
      path.setAttribute("class", cls);
      g.appendChild(path);
      const mid = it.pts[Math.floor(it.pts.length / 2)];
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", projX(mid[0]) + 6); t.setAttribute("y", projY(mid[1]) - 4);
      t.setAttribute("class", labelCls); t.textContent = it.bn;
      g.appendChild(t);
    });
    svg.appendChild(g);
    return g;
  };
  const gR = mkLines(RIVERS, "river-line", "river-label"); gR.id = "riverLayer";
  const gT = mkLines(ROUTES, "route-line", "route-label"); gT.id = "routeLayer";

  const bind = (id, layerId) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", () => {
      document.getElementById(layerId).style.display = el.checked ? "" : "none";
    });
  };
  bind("layerWonders", "wonderLayer");
  bind("layerRivers", "riverLayer");
  bind("layerRoutes", "routeLayer");
}
function showWonder(i) {
  const w = WONDERS[i];
  const card = document.getElementById("wonderCard");
  const d = byName[w.district];
  card.innerHTML =
    '<div class="detail-head"><div><h2>' + w.icon + " " + w.bn + '</h2><div class="en">' + w.en + "</div></div>" +
    '<span class="type-badge">' + w.type + "</span></div>" +
    '<p class="detail-desc">' + w.desc + "</p>" +
    '<p class="note-line">📍 জেলা: <b>' + (d ? d.bn : w.district) + "</b> · অবস্থান আনুমানিক (~" + toBn(w.lat.toFixed(2)) + "°উ, " + toBn(w.lon.toFixed(2)) + "°পূ)</p>" +
    (d ? '<button type="button" class="nb-chip" id="wonderGoto">জেলার বিবরণ দেখুন →</button>' : "");
  card.hidden = false;
  const b = document.getElementById("wonderGoto");
  if (b) b.addEventListener("click", () => selectDistrict(w.district, true));
  if (window.innerWidth < 900) card.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ================= প্রিন্ট রিপোর্ট ================= */
function printReport(d) {
  const y = yields(d);
  const ups = (typeof BD_UPAZILAS !== "undefined" && BD_UPAZILAS[d.name]) || [];
  const rows = [
    ["জনসংখ্যা (২০২২)", fmtInt(d.pop) + " জন"],
    ["আয়তন", fmtInt(d.area) + " বর্গকিমি"],
    ["জনঘনত্ব", fmtInt(d.density) + " জন/বর্গকিমি"],
    ["সাক্ষরতার হার (৭+)", (d.litApprox ? "~" : "") + fmtPct(d.literacy)],
    ["দারিদ্র্যের হার", (d.povApprox ? "~" : "") + fmtPct(d.poverty)],
    ["বন্যা ঝুঁকি সূচক", fmtScore(d.flood) + (d.floodPct != null ? " (" + toBn(d.floodPct) + "% প্লাবনভূমিতে)" : "")],
    ["ধান উৎপাদন সূচক", fmtScore(d.rice)],
    ["শিল্প সূচক", fmtScore(d.industry) + (d.garments != null ? " (" + fmtInt(d.garments) + " গার্মেন্টস কারখানা)" : "")],
    ["পাবলিক বিশ্ববিদ্যালয়", "~" + toBn(d.eduUni) + "টি"],
    ["সোনা (অর্থনৈতিক প্রক্সি)", fmtScore(d.gold)],
    ["জেলা টাইপ", d.type],
    ["ভৌগোলিক চরিত্র", d.geoType],
    ["প্রতিবেশী জেলা", (d.neighbors || []).map((n) => byName[n] ? byName[n].bn : n).join(", ")],
    ["উপজেলা সংখ্যা", toBn(ups.length) + "টি"],
  ];
  document.getElementById("printArea").innerHTML =
    '<div class="print-head"><h1>বাংলাদেশ Civ — জেলা প্রোফাইল</h1><p>MH Academy · শিক্ষামূলক প্রতিবেদন</p></div>' +
    "<h2>" + d.bn + " জেলা (" + d.name + ") — " + d.divisionBn + " বিভাগ</h2>" +
    "<p>" + d.desc + "</p>" +
    "<p>সভ্যতার ইল্ড: 🪙 সোনা " + toBn(y.gold) + " · 🌾 খাদ্য " + toBn(y.food) + " · ⚙️ উৎপাদন " + toBn(y.prod) + " · 🔬 বিজ্ঞান " + toBn(y.sci) + "</p>" +
    '<table class="print-table">' + rows.map((r) => "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td></tr>").join("") + "</table>" +
    (ups.length ? "<h3>উপজেলাসমূহ (" + toBn(ups.length) + "টি)</h3><p>" + ups.map((u) => u.bn + " (~" + fmtInt(u.area) + " বর্গকিমি)").join(" · ") + "</p>" : "") +
    '<p class="print-foot">উৎস: BBS জনশুমারি ২০২২, HIES ২০২২, Poverty Map ২০২২; BDPolicyLab (GloFAS); Mapped in Bangladesh; UGC; উপজেলা সীমানা BBS/UN OCHA COD-AB (আয়তন GIS-হিসাবকৃত ~)। ~ = আনুমানিক। সূচক (১–১০) সম্পাদকীয় প্রক্সি স্কোর।</p>';
  window.print();
}

/* ================= কুইজ ================= */
let quiz = null, quizTimerId = null;
function shuffle(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sample(arr, n) { return shuffle(arr).slice(0, n); }
function makeQuestions() {
  const qs = [];
  const metrics = [
    { key: "literacy", label: "সাক্ষরতার হার", fmt: (d) => (d.litApprox ? "~" : "") + fmtPct(d.literacy), max: true },
    { key: "poverty", label: "দারিদ্র্যের হার", fmt: (d) => (d.povApprox ? "~" : "") + fmtPct(d.poverty), max: false },
    { key: "pop", label: "জনসংখ্যা", fmt: (d) => fmtInt(d.pop), max: true },
    { key: "density", label: "জনঘনত্ব", fmt: (d) => fmtInt(d.density), max: true },
    { key: "area", label: "আয়তন", fmt: (d) => fmtInt(d.area) + " বর্গকিমি", max: true },
    { key: "rice", label: "ধান উৎপাদন সূচক", fmt: (d) => fmtScore(d.rice), max: true },
    { key: "flood", label: "বন্যা ঝুঁকি সূচক", fmt: (d) => fmtScore(d.flood), max: true },
    { key: "gold", label: "সোনা (অর্থনৈতিক) সূচক", fmt: (d) => fmtScore(d.gold), max: true },
  ];
  // ধরন ১: চার জেলার মধ্যে সর্বোচ্চ/সর্বনিম্ন (৩টি)
  sample(metrics, 3).forEach((m) => {
    const opts = sample(DISTRICTS, 4);
    const ans = opts.reduce((best, d) => (m.max ? (d[m.key] > best[m.key] ? d : best) : (d[m.key] < best[m.key] ? d : best)), opts[0]);
    qs.push({
      q: "কোন জেলার " + m.label + " সবচেয়ে " + (m.max ? "বেশি" : "কম") + "?",
      options: opts.map((d) => d.bn), answer: opts.indexOf(ans),
      why: ans.bn + " — " + m.label + ": " + m.fmt(ans) + "।",
    });
  });
  // ধরন ২: ল্যান্ডমার্ক কোন জেলায় (২টি)
  sample(WONDERS, 2).forEach((w) => {
    const wrong = sample(DISTRICTS.filter((d) => d.name !== w.district), 3);
    const opts = shuffle([byName[w.district], ...wrong]);
    qs.push({
      q: w.icon + " “" + w.bn + "” কোন জেলায় অবস্থিত?",
      options: opts.map((d) => d.bn), answer: opts.findIndex((d) => d.name === w.district),
      why: w.bn + " — " + byName[w.district].bn + " জেলা। " + w.desc,
    });
  });
  // ধরন ৩: পরিসংখ্যান দেখে জেলা চেনা (২টি)
  sample(DISTRICTS, 2).forEach((ans) => {
    const wrong = sample(DISTRICTS.filter((d) => d.name !== ans.name), 3);
    const opts = shuffle([ans, ...wrong]);
    qs.push({
      q: "জনসংখ্যা " + fmtInt(ans.pop) + ", আয়তন " + fmtInt(ans.area) + " বর্গকিমি, সাক্ষরতা " + (ans.litApprox ? "~" : "") + fmtPct(ans.literacy) + " — এটি কোন জেলা?",
      options: opts.map((d) => d.bn), answer: opts.indexOf(ans),
      why: ans.bn + " (" + ans.divisionBn + " বিভাগ) — " + ans.desc,
    });
  });
  // ধরন ৪: জেলা কোন বিভাগে (২টি)
  const divs = [...new Set(DISTRICTS.map((d) => d.division))];
  sample(DISTRICTS, 2).forEach((ans) => {
    const wrongDivs = sample(divs.filter((v) => v !== ans.division), 3);
    const opts = shuffle([ans.division, ...wrongDivs]);
    const bnOf = (v) => DISTRICTS.find((d) => d.division === v).divisionBn;
    qs.push({
      q: ans.bn + " জেলা কোন বিভাগে অবস্থিত?",
      options: opts.map(bnOf), answer: opts.indexOf(ans.division),
      why: ans.bn + " — " + ans.divisionBn + " বিভাগ।",
    });
  });
  // ধরন ৫: জেলার টাইপ/পরিচিতি (১টি)
  const ans5 = sample(DISTRICTS, 1)[0];
  const wrong5 = sample(DISTRICTS.filter((d) => d.name !== ans5.name), 3);
  const opts5 = shuffle([ans5, ...wrong5]);
  qs.push({
    q: "“" + ans5.desc + "” — এই বর্ণনা কোন জেলার?",
    options: opts5.map((d) => d.bn), answer: opts5.indexOf(ans5),
    why: ans5.bn + " — " + ans5.type + "।",
  });
  return shuffle(qs).slice(0, 10);
}
function startQuiz() {
  quiz = { qs: makeQuestions(), i: 0, score: 0, timer: document.getElementById("quizTimer").checked, left: 15 };
  renderQuizQ();
}
function renderQuizQ() {
  const el = document.getElementById("quizArea");
  clearInterval(quizTimerId);
  if (quiz.i >= quiz.qs.length) {
    const msg = quiz.score >= 9 ? "🏆 অসাধারণ! আপনি সত্যিকারের জেলা-বিশেষজ্ঞ!" : quiz.score >= 7 ? "🎉 খুব ভালো! বাংলাদেশের ভূগোলে আপনি পাকা।" : quiz.score >= 5 ? "👍 ভালো চেষ্টা! মানচিত্রটা আরেকবার ঘুরে দেখুন।" : "📚 আরেকটু অনুশীলন করুন — মানচিত্রের লেন্সগুলো দেখে আবার চেষ্টা করুন।";
    el.innerHTML = '<div class="game-over">কুইজ শেষ! স্কোর: <b>' + toBn(quiz.score) + " / " + toBn(quiz.qs.length) + "</b><br>" + msg + '</div>' +
      '<button type="button" id="quizAgain" class="next-btn">🔄 আবার খেলুন</button>';
    document.getElementById("quizAgain").addEventListener("click", startQuiz);
    return;
  }
  const q = quiz.qs[quiz.i];
  quiz.left = 15;
  el.innerHTML =
    '<div class="quiz-head"><span>প্রশ্ন ' + toBn(quiz.i + 1) + " / " + toBn(quiz.qs.length) + '</span><span>স্কোর: ' + toBn(quiz.score) + "</span>" +
    (quiz.timer ? '<span id="quizClock" class="quiz-clock">⏱️ ' + toBn(quiz.left) + "</span>" : "") + "</div>" +
    '<div class="quiz-q">' + q.q + "</div>" +
    '<div class="quiz-opts">' + q.options.map((o, i) => '<button type="button" class="quiz-opt" data-i="' + i + '">' + o + "</button>").join("") + "</div>" +
    '<div id="quizWhy"></div>';
  el.querySelectorAll(".quiz-opt").forEach((b) => b.addEventListener("click", () => answerQuiz(+b.dataset.i)));
  if (quiz.timer) {
    quizTimerId = setInterval(() => {
      quiz.left--;
      const c = document.getElementById("quizClock");
      if (c) c.textContent = "⏱️ " + toBn(Math.max(0, quiz.left));
      if (quiz.left <= 0) { clearInterval(quizTimerId); answerQuiz(-1); }
    }, 1000);
  }
}
function answerQuiz(i) {
  clearInterval(quizTimerId);
  const q = quiz.qs[quiz.i];
  const correct = i === q.answer;
  if (correct) quiz.score++;
  document.querySelectorAll(".quiz-opt").forEach((b) => {
    b.disabled = true;
    if (+b.dataset.i === q.answer) b.classList.add("correct");
    else if (+b.dataset.i === i) b.classList.add("wrong");
  });
  document.getElementById("quizWhy").innerHTML =
    '<div class="quiz-why">' + (i === -1 ? "⏱️ সময় শেষ! " : correct ? "✅ সঠিক! " : "❌ ভুল। ") + q.why + "</div>" +
    '<button type="button" id="quizNext" class="next-btn">' + (quiz.i + 1 >= quiz.qs.length ? "ফলাফল দেখুন" : "পরের প্রশ্ন →") + "</button>";
  document.getElementById("quizNext").addEventListener("click", () => { quiz.i++; renderQuizQ(); });
}

/* ================= শেয়ার / হ্যাশ / কিবোর্ড / থিম ================= */
function updateHash() {
  if (!selectedName) return;
  const h = "#d=" + encodeURIComponent(selectedName) + "&lens=" + currentLens;
  history.replaceState(null, "", h);
}
function parseHash() {
  const m = location.hash.match(/d=([^&]+)/);
  const lm = location.hash.match(/lens=([^&]+)/);
  if (lm && LENSES[decodeURIComponent(lm[1])]) { currentLens = decodeURIComponent(lm[1]); applyLens(); }
  if (m) {
    const name = decodeURIComponent(m[1]);
    if (byName[name]) selectDistrict(name, false);
  }
}
function initShareTheme() {
  const shareBtn = document.getElementById("shareBtn");
  if (shareBtn) shareBtn.addEventListener("click", async () => {
    updateHash();
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      shareBtn.textContent = "✅ লিংক কপি হয়েছে!";
    } catch (e) {
      window.prompt("লিংকটি কপি করুন:", url);
    }
    setTimeout(() => (shareBtn.textContent = "🔗 শেয়ার"), 2200);
  });
  const themeBtn = document.getElementById("themeBtn");
  const saved = localStorage.getItem("bdciv-theme");
  if (saved === "light") { document.body.classList.add("light"); if (themeBtn) themeBtn.textContent = "☀️"; }
  if (themeBtn) themeBtn.addEventListener("click", () => {
    const light = document.body.classList.toggle("light");
    themeBtn.textContent = light ? "☀️" : "🌙";
    localStorage.setItem("bdciv-theme", light ? "light" : "dark");
  });
}
function initKeyboard() {
  const sorted = [...DISTRICTS].sort((a, b) => a.bn.localeCompare(b.bn, "bn"));
  const lensIds = Object.keys(LENSES);
  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea") return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const idx = sorted.findIndex((d) => d.name === selectedName);
      const next = e.key === "ArrowRight" ? (idx + 1) % sorted.length : (idx - 1 + sorted.length) % sorted.length;
      selectDistrict(sorted[next].name, false);
      e.preventDefault();
    } else if (/^[0-9]$/.test(e.key)) {
      const n = e.key === "0" ? 10 : +e.key;
      if (lensIds[n - 1]) { currentLens = lensIds[n - 1]; applyLens(); }
    } else if (e.key === "-") {
      if (lensIds[10]) { currentLens = lensIds[10]; applyLens(); }
    }
  });
}

/* ================= selectDistrict / applyLens মোড়ক ================= */
function v3OnSelect(name) {
  const d = byName[name];
  if (!d) return;
  renderAdvisors(d);
  renderUpazilas(d);
  updateHash();
  // প্রিন্ট বাটন যোগ (একবারই)
  if (!document.getElementById("printBtn")) {
    const row = document.createElement("div");
    row.className = "detail-actions";
    row.innerHTML = '<button type="button" id="printBtn" class="nb-chip">🖨️ জেলা রিপোর্ট প্রিন্ট করুন</button>' +
      '<button type="button" id="upazilaJump" class="nb-chip">🗺️ উপজেলা মানচিত্র দেখুন</button>';
    detailCard.appendChild(row);
    document.getElementById("printBtn").addEventListener("click", () => printReport(byName[selectedName]));
    document.getElementById("upazilaJump").addEventListener("click", () =>
      document.getElementById("upazilaCard").scrollIntoView({ behavior: "smooth", block: "start" }));
  }
}
const _origSelectDistrict = selectDistrict;
selectDistrict = function (name, scroll) { _origSelectDistrict(name, scroll); v3OnSelect(name); };
const _origApplyLens = applyLens;
applyLens = function () {
  _origApplyLens();
  updateHash();
  if (selectedName && byName[selectedName]) renderAdvisors(byName[selectedName]);
};

/* ================= শুরু ================= */
document.addEventListener("DOMContentLoaded", () => {
  buildLayers();
  initShareTheme();
  initKeyboard();
  const qs = document.getElementById("quizStart");
  if (qs) qs.addEventListener("click", startQuiz);
  const us = document.getElementById("upazilaSearch");
  if (us) us.addEventListener("input", () => { if (selectedName) renderUpazilaList(byName[selectedName], us.value); });
  parseHash();
  // লোডার লুকানো
  setTimeout(() => {
    const l = document.getElementById("loader");
    if (l) { l.classList.add("done"); setTimeout(() => l.remove(), 600); }
  }, 500);
  // PWA সার্ভিস ওয়ার্কার
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js")
      .then((reg) => { reg.update().catch(() => {}); })
      .catch(() => {});
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      location.reload();
    });
  }
});
