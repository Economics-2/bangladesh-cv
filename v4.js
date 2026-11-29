"use strict";
/* বাংলাদেশ Civ v4 — মোবাইল-ফার্স্ট আপডেট
   - upazila.js লেজি-লোড (প্রথম লোড ~৩১৯KB হালকা)
   - মোবাইল বটম নেভিগেশন + জেলার বিবরণে বটম শিট
   - মানচিত্রে পিঞ্চ-জুম / প্যান / জুম বাটন
   - PWA ইনস্টল ব্যানার, আজকের জেলা, শেয়ার কার্ড (canvas)
   - HSC ফ্ল্যাশকার্ড, কুইজ লিডারবোর্ড (localStorage) */

const SITE_URL = "https://bangladesh-civ.vercel.app/";
const isMobile = () => window.innerWidth <= 900;

/* ================= ১. upazila.js লেজি-লোড ================= */
let upazilaLoading = null;
function ensureUpazilaData() {
  if (typeof BD_UPAZILAS !== "undefined") return Promise.resolve();
  if (!upazilaLoading) {
    upazilaLoading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "upazila.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  return upazilaLoading;
}
const _origRenderUpazilas = renderUpazilas;
renderUpazilas = function (d) {
  if (typeof BD_UPAZILAS !== "undefined") { _origRenderUpazilas(d); return; }
  const card = document.getElementById("upazilaCard");
  const title = document.getElementById("upazilaTitle");
  const info = document.getElementById("upazilaInfo");
  if (card) card.hidden = false;
  if (title) title.textContent = "🗺️ উপজেলা মানচিত্র — " + d.bn;
  if (info) info.textContent = "উপজেলার ডেটা লোড হচ্ছে… (প্রথমবার একটু সময় লাগতে পারে)";
  ensureUpazilaData()
    .then(() => { if (selectedName === d.name) _origRenderUpazilas(d); })
    .catch(() => { if (info) info.textContent = "উপজেলার ডেটা লোড হয়নি — ইন্টারনেট সংযোগ দেখে আবার জেলায় ক্লিক করুন।"; });
};

/* ================= ২. বটম নেভিগেশন ================= */
const _origSwitchTab = switchTab;
switchTab = function (tab) {
  _origSwitchTab(tab);
  document.querySelectorAll(".bn-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  if (isMobile()) window.scrollTo({ top: 0, behavior: "smooth" });
};
document.querySelectorAll(".bn-btn").forEach((b) =>
  b.addEventListener("click", () => switchTab(b.dataset.tab)));

/* ================= ৩. বটম শিট + শেয়ার কার্ড বাটন ================= */
function v4OnSelect(name, scroll) {
  // শেয়ার কার্ড বাটন (innerHTML রিসেটের পর প্রতিবার যোগ হয়)
  if (!document.getElementById("shareCardBtn")) {
    const row = document.createElement("div");
    row.className = "detail-actions";
    row.innerHTML = '<button type="button" id="shareCardBtn" class="nb-chip">🖼️ শেয়ার কার্ড বানান (ছবি)</button>';
    detailCard.appendChild(row);
    const wrap = document.createElement("div");
    wrap.className = "sharecard-wrap";
    wrap.id = "shareCardWrap";
    detailCard.appendChild(wrap);
    document.getElementById("shareCardBtn").addEventListener("click", () => makeShareCard(byName[selectedName]));
  }
  // মোবাইলে বটম শিট
  if (isMobile() && scroll) {
    detailCard.classList.add("sheet");
    detailCard.classList.remove("full");
    if (!detailCard.querySelector(".sheet-handle")) {
      const h = document.createElement("div");
      h.className = "sheet-handle";
      h.innerHTML = '<span class="sheet-grip"></span><span class="sheet-hint">বিস্তারিত দেখতে ট্যাপ করুন</span>' +
        '<button type="button" class="sheet-close" aria-label="বন্ধ করুন">✕</button>';
      detailCard.prepend(h);
      h.querySelector(".sheet-close").addEventListener("click", (e) => {
        e.stopPropagation();
        detailCard.classList.remove("sheet", "full");
      });
      h.addEventListener("click", () => {
        detailCard.classList.toggle("full");
        h.querySelector(".sheet-hint").textContent = detailCard.classList.contains("full") ? "ছোট করতে ট্যাপ করুন" : "বিস্তারিত দেখতে ট্যাপ করুন";
      });
    }
  }
}
const _v3SelectDistrict = selectDistrict;
selectDistrict = function (name, scroll) { _v3SelectDistrict(name, scroll); v4OnSelect(name, scroll); };

/* ================= ৪. শেয়ার কার্ড (canvas ছবি) ================= */
async function makeShareCard(d) {
  if (!d) return;
  const wrap = document.getElementById("shareCardWrap");
  if (!wrap) return;
  wrap.innerHTML = '<p class="map-note">কার্ড তৈরি হচ্ছে…</p>';
  try { await document.fonts.ready; } catch (e) {}
  const cv = document.createElement("canvas");
  cv.width = 1080; cv.height = 1350;
  const c = cv.getContext("2d");
  const F = (w, s) => w + " " + s + 'px "Hind Siliguri","Noto Sans Bengali",sans-serif';
  // পটভূমি
  const g = c.createLinearGradient(0, 0, 0, 1350);
  g.addColorStop(0, "#16265c"); g.addColorStop(0.55, "#0d173d"); g.addColorStop(1, "#0a1128");
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
  c.strokeStyle = "#d4af37"; c.lineWidth = 6; c.strokeRect(28, 28, 1024, 1294);
  c.textAlign = "center";
  c.fillStyle = "#f0d47a"; c.font = F(700, 44);
  c.fillText("🏛️ বাংলাদেশ Civ", 540, 120);
  c.fillStyle = "#a8b2d8"; c.font = F(500, 30);
  c.fillText("আসল ডেটায় গড়া সভ্যতার মানচিত্র", 540, 168);
  // জেলার নাম
  c.fillStyle = "#ffffff"; c.font = F(700, 104);
  c.fillText(d.bn, 540, 300);
  c.fillStyle = "#a8b2d8"; c.font = F(500, 36);
  c.fillText(d.name + " · " + d.divisionBn + " বিভাগ", 540, 356);
  // টাইপ ব্যাজ
  c.font = F(700, 36);
  const badge = d.geoIcon + " " + d.type;
  const bw = c.measureText(badge).width + 64;
  c.fillStyle = "#d4af37";
  c.beginPath(); c.roundRect(540 - bw / 2, 392, bw, 64, 32); c.fill();
  c.fillStyle = "#1a1405"; c.fillText(badge, 540, 437);
  // ইল্ড
  const y = yields(d);
  c.font = F(700, 40); c.fillStyle = "#f0d47a";
  c.fillText("🪙 " + toBn(y.gold) + "   🌾 " + toBn(y.food) + "   ⚙️ " + toBn(y.prod) + "   🔬 " + toBn(y.sci), 540, 530);
  // পরিসংখ্যান গ্রিড (২ কলাম)
  const stats = [
    ["জনসংখ্যা (২০২২)", fmtInt(d.pop) + " জন"],
    ["আয়তন", fmtInt(d.area) + " বর্গকিমি"],
    ["জনঘনত্ব", fmtInt(d.density) + " জন/বর্গকিমি"],
    ["সাক্ষরতার হার", (d.litApprox ? "~" : "") + fmtPct(d.literacy)],
    ["দারিদ্র্যের হার", (d.povApprox ? "~" : "") + fmtPct(d.poverty)],
    ["সোনা (অর্থনৈতিক শক্তি)", toBn(d.gold) + "/১০"],
  ];
  const gx = [70, 560], gw = 450, gy0 = 590, gh = 150, gap = 22;
  stats.forEach((s, i) => {
    const x = gx[i % 2], yy = gy0 + Math.floor(i / 2) * (gh + gap);
    c.fillStyle = "rgba(255,255,255,.06)";
    c.beginPath(); c.roundRect(x, yy, gw, gh, 18); c.fill();
    c.strokeStyle = "#2a3a75"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#a8b2d8"; c.font = F(500, 30); c.textAlign = "center";
    c.fillText(s[0], x + gw / 2, yy + 56);
    c.fillStyle = "#ffffff"; c.font = F(700, 44);
    c.fillText(s[1], x + gw / 2, yy + 114);
  });
  // বিবরণ (২ লাইন পর্যন্ত)
  c.fillStyle = "#dfe6ff"; c.font = F(500, 32);
  const words = d.desc.split(" ");
  let line = "", lines = [];
  words.forEach((w) => {
    if (c.measureText(line + " " + w).width > 920 && line) { lines.push(line); line = w; }
    else line = line ? line + " " + w : w;
  });
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((l, i) => c.fillText(l, 540, 1150 + i * 46));
  // ফুটার
  c.fillStyle = "#f0d47a"; c.font = F(700, 34);
  c.fillText("bangladesh-civ.vercel.app", 540, 1272);
  c.fillStyle = "#a8b2d8"; c.font = F(500, 26);
  c.fillText("ডেটা: BBS জনশুমারি ২০২২ · MH Academy", 540, 1312);

  wrap.innerHTML = "";
  wrap.appendChild(cv);
  const btns = document.createElement("div");
  btns.className = "sc-btns";
  const dl = document.createElement("button");
  dl.type = "button"; dl.className = "nb-chip"; dl.textContent = "⬇️ ছবি ডাউনলোড করুন";
  dl.addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = "bangladesh-civ-" + d.name.toLowerCase() + ".png";
    a.click();
  });
  btns.appendChild(dl);
  if (navigator.canShare) {
    const sh = document.createElement("button");
    sh.type = "button"; sh.className = "nb-chip"; sh.textContent = "📤 শেয়ার করুন";
    sh.addEventListener("click", () => {
      cv.toBlob(async (blob) => {
        const file = new File([blob], "bangladesh-civ-" + d.name.toLowerCase() + ".png", { type: "image/png" });
        try {
          if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: "বাংলাদেশ Civ — " + d.bn, url: SITE_URL });
          else await navigator.share({ title: "বাংলাদেশ Civ — " + d.bn, url: SITE_URL });
        } catch (e) {}
      }, "image/png");
    });
    btns.appendChild(sh);
  }
  wrap.appendChild(btns);
  wrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ================= ৫. মানচিত্র জুম/প্যান ================= */
function makeZoomable(el) {
  const ORIG = { x: 0, y: 0, w: 900, h: 1270 };
  const vb = { ...ORIG };
  const pointers = new Map();
  let lastPinch = null, dragMoved = 0, suppressClick = false;
  const apply = () => el.setAttribute("viewBox", vb.x.toFixed(1) + " " + vb.y.toFixed(1) + " " + vb.w.toFixed(1) + " " + vb.h.toFixed(1));
  const clamp = () => {
    vb.w = Math.max(140, Math.min(900, vb.w));
    vb.h = vb.w * (ORIG.h / ORIG.w);
    vb.x = Math.max(-vb.w * 0.6, Math.min(900 - vb.w * 0.4, vb.x));
    vb.y = Math.max(-vb.h * 0.6, Math.min(1270 - vb.h * 0.4, vb.y));
  };
  const zoomAt = (cx, cy, factor) => {
    const r = el.getBoundingClientRect();
    const sx = vb.x + ((cx - r.left) / r.width) * vb.w;
    const sy = vb.y + ((cy - r.top) / r.height) * vb.h;
    const nw = Math.max(140, Math.min(900, vb.w * factor));
    const ratio = nw / vb.w;
    vb.x = sx - (sx - vb.x) * ratio;
    vb.y = sy - (sy - vb.y) * ratio;
    vb.w = nw; clamp(); apply();
  };
  el.addEventListener("pointerdown", (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    dragMoved = 0;
  });
  el.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = el.getBoundingClientRect();
    if (pointers.size === 1) {
      vb.x -= dx * (vb.w / r.width);
      vb.y -= dy * (vb.h / r.height);
      dragMoved += Math.abs(dx) + Math.abs(dy);
      clamp(); apply();
    } else if (pointers.size === 2) {
      const [p1, p2] = [...pointers.values()];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      if (lastPinch) {
        zoomAt(mid.x, mid.y, lastPinch.dist / dist);
        vb.x -= (mid.x - lastPinch.mid.x) * (vb.w / r.width);
        vb.y -= (mid.y - lastPinch.mid.y) * (vb.h / r.height);
        clamp(); apply();
      }
      lastPinch = { dist, mid };
      dragMoved += 10;
    }
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinch = null;
    if (dragMoved > 8) suppressClick = true;
  };
  el.addEventListener("pointerup", endPointer);
  el.addEventListener("pointercancel", endPointer);
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);
  el.addEventListener("click", (e) => {
    if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; }
  }, true);
  el.addEventListener("wheel", (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 0.85 : 1.18); }, { passive: false });
  el.addEventListener("dblclick", () => { Object.assign(vb, ORIG); apply(); });
  return {
    zoomIn: () => { const r = el.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 0.7); },
    zoomOut: () => { const r = el.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.43); },
    reset: () => { Object.assign(vb, ORIG); apply(); },
  };
}
const zoomers = {};
function initZoom() {
  zoomers.real = makeZoomable(document.getElementById("map"));
  zoomers.hex = makeZoomable(document.getElementById("hexmap"));
  const cur = () => zoomers[mapView === "hex" ? "hex" : "real"];
  document.getElementById("zoomIn").addEventListener("click", () => cur().zoomIn());
  document.getElementById("zoomOut").addEventListener("click", () => cur().zoomOut());
  document.getElementById("zoomReset").addEventListener("click", () => cur().reset());
}

/* ================= ৬. PWA ইনস্টল ব্যানার ================= */
let deferredInstall = null;
const INSTALL_DISMISS_KEY = "bdciv-install-dismissed";
const INSTALL_DONE_KEY = "bdciv-installed";
const INSTALL_SNOOZE_MS = 30 * 24 * 60 * 60 * 1000; // বন্ধ করলে ৩০ দিন আর দেখাবে না
const INSTALL_AUTOHIDE_MS = 12000; // উপেক্ষা করলে ১২ সেকেন্ডে নিজে থেকে লুকাবে

function installStorageGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function installStorageSet(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

function installSuppressed() {
  if (installStorageGet(INSTALL_DONE_KEY)) return true; // ইনস্টল হয়ে গেছে — আর কখনো নয়
  const v = installStorageGet(INSTALL_DISMISS_KEY);
  if (!v) return false;
  if (v === "1") return true; // পুরোনো সংস্করণে বন্ধ করা ছিল — সম্মান করা হলো
  const t = parseInt(v, 10);
  return !isNaN(t) && (Date.now() - t) < INSTALL_SNOOZE_MS;
}

function initInstall() {
  const banner = document.getElementById("installBanner");
  const btn = document.getElementById("installBtn");
  const hint = document.getElementById("installHint");
  const closeBtn = document.getElementById("installClose");
  const topBtn = document.getElementById("installTopBtn");
  if (!banner) return;
  banner.hidden = true; // নিরাপত্তা: শুরুতে সবসময় লুকানো থাকবে
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const installed = standalone || !!installStorageGet(INSTALL_DONE_KEY);
  // হেডারের স্থায়ী ইনস্টল বাটন — অ্যাপ ইনস্টল হয়ে গেলে লুকানো থাকবে
  if (topBtn && installed) topBtn.hidden = true;
  if (standalone) return;

  let autoHideTimer = null;
  let shownThisSession = false;

  function hideBanner() {
    banner.hidden = true;
    if (autoHideTimer) { clearTimeout(autoHideTimer); autoHideTimer = null; }
  }
  function dismissBanner() {
    hideBanner();
    installStorageSet(INSTALL_DISMISS_KEY, String(Date.now()));
  }
  function showBanner(force) {
    if (!force && (shownThisSession || installSuppressed())) return;
    shownThisSession = true;
    banner.hidden = false;
    if (autoHideTimer) clearTimeout(autoHideTimer);
    autoHideTimer = setTimeout(hideBanner, INSTALL_AUTOHIDE_MS);
  }
  function setBannerMode() {
    if (isIOS) {
      btn.hidden = true;
      hint.textContent = "Safari-তে শেয়ার বাটন (⬆️) → “হোম স্ক্রিনে যোগ করুন” চাপলেই অ্যাপ ইনস্টল হবে, অফলাইনেও চলবে।";
    } else if (deferredInstall) {
      btn.hidden = false;
      hint.textContent = "হোম স্ক্রিনে যোগ করলে অফলাইনেও চলবে।";
    } else {
      btn.hidden = true;
      hint.textContent = "ব্রাউজারের মেনু (⋮) থেকে “অ্যাপ ইনস্টল করুন” বা “হোম স্ক্রিনে যোগ করুন” বেছে নিন — অফলাইনেও চলবে।";
    }
  }
  async function promptInstall() {
    if (!deferredInstall) { setBannerMode(); showBanner(true); return; }
    const ev = deferredInstall;
    deferredInstall = null;
    try {
      ev.prompt();
      const choice = await ev.userChoice;
      if (choice && choice.outcome === "accepted") {
        installStorageSet(INSTALL_DONE_KEY, "1");
        if (topBtn) topBtn.hidden = true;
      } else installStorageSet(INSTALL_DISMISS_KEY, String(Date.now()));
    } catch (e) {}
    hideBanner();
  }

  // ইনস্টল প্রম্পট সবসময় ধরে রাখা হয় (ব্যানার snooze থাকলেও হেডার বাটন কাজ করবে)
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstall = e;
    setBannerMode();
    setTimeout(() => showBanner(false), 2500);
  });
  if (isIOS) {
    setBannerMode();
    setTimeout(() => showBanner(false), 4000);
  }
  btn.addEventListener("click", promptInstall);
  if (topBtn) topBtn.addEventListener("click", promptInstall);
  if (closeBtn) closeBtn.addEventListener("click", dismissBanner);
  // ব্যানারের বাইরে যেকোনো জায়গায় ট্যাপ করলেই লুকিয়ে যাবে — ম্যাপ কখনো আটকাবে না
  document.addEventListener("pointerdown", (e) => {
    if (!banner.hidden && !banner.contains(e.target)) hideBanner();
  });
  window.addEventListener("appinstalled", () => {
    installStorageSet(INSTALL_DONE_KEY, "1");
    if (topBtn) topBtn.hidden = true;
    hideBanner();
  });
}

/* ================= ৭. আজকের জেলা ================= */
function renderDotd() {
  const card = document.getElementById("dotdCard");
  if (!card) return;
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const doy = Math.floor((now - start) / 86400000);
  const d = DISTRICTS[(doy * 7 + 3) % DISTRICTS.length];
  card.innerHTML =
    '<span class="dotd-ic">🌅</span>' +
    '<div class="dotd-main"><div class="dotd-tag">আজকের জেলা</div>' +
    '<div class="dotd-name">' + d.geoIcon + " " + d.bn + '</div>' +
    '<div class="dotd-sub">' + d.type + " · " + d.divisionBn + " বিভাগ — দেখতে ট্যাপ করুন</div></div>" +
    '<div class="dotd-stats"><span>👥 ' + fmtInt(d.pop) + '</span><span>📚 ' + (d.litApprox ? "~" : "") + fmtPct(d.literacy) + '</span><span>🪙 ' + toBn(d.gold) + "/১০</span></div>";
  card.hidden = false;
  card.addEventListener("click", () => selectDistrict(d.name, true));
}

/* ================= ৮. HSC ফ্ল্যাশকার্ড ================= */
function buildFlashDeck() {
  const deck = [];
  const ext = (key, list, max) => (list || DISTRICTS).reduce((b, d) => (!b || (max ? d[key] > b[key] : d[key] < b[key]) ? d : b), null);
  const litOk = DISTRICTS.filter((d) => !d.litApprox);
  const povOk = DISTRICTS.filter((d) => !d.povApprox);
  const gar = DISTRICTS.filter((d) => d.garments != null);
  const add = (tag, q, a) => deck.push({ tag, q, a });
  let d;
  d = ext("pop", null, true); add("জনসংখ্যা", "বাংলাদেশের সবচেয়ে জনবহুল জেলা কোনটি?", d.bn + " — " + fmtInt(d.pop) + " জন (২০২২)");
  d = ext("pop", null, false); add("জনসংখ্যা", "সবচেয়ে কম জনসংখ্যার জেলা কোনটি?", d.bn + " — " + fmtInt(d.pop) + " জন");
  d = ext("area", null, true); add("আয়তন", "আয়তনে সবচেয়ে বড় জেলা কোনটি?", d.bn + " — " + fmtInt(d.area) + " বর্গকিমি");
  d = ext("area", null, false); add("আয়তন", "আয়তনে সবচেয়ে ছোট জেলা কোনটি?", d.bn + " — " + fmtInt(d.area) + " বর্গকিমি");
  d = ext("density", null, true); add("জনঘনত্ব", "সবচেয়ে বেশি জনঘনত্বের জেলা কোনটি?", d.bn + " — " + fmtInt(d.density) + " জন/বর্গকিমি");
  d = ext("literacy", litOk, true); add("সাক্ষরতা", "যাচাইকৃত জেলাগুলোর মধ্যে সাক্ষরতার হার সবচেয়ে বেশি কোথায়?", d.bn + " — " + fmtPct(d.literacy));
  d = ext("literacy", litOk, false); add("সাক্ষরতা", "যাচাইকৃত জেলাগুলোর মধ্যে সাক্ষরতার হার সবচেয়ে কম কোথায়?", d.bn + " — " + fmtPct(d.literacy));
  d = ext("poverty", povOk, true); add("দারিদ্র্য", "Poverty Map ২০২২ অনুযায়ী দারিদ্র্যের হার সবচেয়ে বেশি কোন জেলায়?", d.bn + " — " + fmtPct(d.poverty));
  d = ext("poverty", povOk, false); add("দারিদ্র্য", "Poverty Map ২০২২ অনুযায়ী দারিদ্র্যের হার সবচেয়ে কম কোন জেলায়?", d.bn + " — " + fmtPct(d.poverty));
  d = ext("garments", gar, true); add("শিল্প", "সবচেয়ে বেশি গার্মেন্টস কারখানা কোন জেলায়? (Mapped in Bangladesh জরিপ)", d.bn + " — " + fmtInt(d.garments) + "টি কারখানা");
  d = ext("flood", null, true); add("বন্যা", "বন্যা ঝুঁকি সূচকে শীর্ষে কোন জেলা?", d.bn + " — " + fmtScore(d.flood) + (d.floodPct != null ? " (" + toBn(d.floodPct) + "% প্লাবনভূমিতে)" : ""));
  d = ext("rice", null, true); add("কৃষি", "ধান উৎপাদন সূচকে শীর্ষ জেলা কোনটি?", d.bn + " — " + fmtScore(d.rice));
  d = ext("gold", null, true); add("অর্থনীতি", "সোনা (অর্থনৈতিক শক্তি) সূচকে শীর্ষে কোন জেলা?", d.bn + " — " + toBn(d.gold) + "/১০");
  d = ext("eduUni", null, true); add("শিক্ষা", "সবচেয়ে বেশি পাবলিক বিশ্ববিদ্যালয় কোন জেলায়? (আনুমানিক)", d.bn + " — ~" + toBn(d.eduUni) + "টি");
  const divCount = {};
  DISTRICTS.forEach((x) => (divCount[x.divisionBn] = (divCount[x.divisionBn] || 0) + 1));
  const topDiv = Object.entries(divCount).sort((a, b) => b[1] - a[1])[0];
  add("প্রশাসন", "কোন বিভাগে সবচেয়ে বেশি জেলা আছে?", topDiv[0] + " বিভাগ — " + toBn(topDiv[1]) + "টি জেলা");
  add("প্রশাসন", "বাংলাদেশে মোট কয়টি জেলা ও বিভাগ?", "৬৪টি জেলা, ৮টি বিভাগ");
  const totalPop = DISTRICTS.reduce((s, x) => s + x.pop, 0);
  add("জনসংখ্যা", "জনশুমারি ২০২২ অনুযায়ী ৬৪ জেলার মোট জনসংখ্যা কত?", fmtInt(totalPop) + " জন");
  // জেলা-ভিত্তিক কার্ড (এলোমেলো ৮টি)
  const sampleD = shuffle(DISTRICTS).slice(0, 8);
  sampleD.forEach((x) => add("জেলা পরিচিতি", x.bn + " জেলা কোন বিভাগে?", x.divisionBn + " বিভাগ · " + x.type));
  sampleD.slice(0, 4).forEach((x) => { if (x.cropNote) add("কৃষি", x.bn + " জেলার প্রধান ফসল কী?", x.cropNote); });
  return shuffle(deck);
}
let flashDeck = [], flashIdx = 0;
function renderFlash() {
  const el = document.getElementById("flashArea");
  if (!el || !flashDeck.length) return;
  const c = flashDeck[flashIdx];
  el.innerHTML =
    '<div class="flash-card" id="flashCard"><div class="flash-inner">' +
    '<div class="flash-face"><span class="flash-tag">' + c.tag + '</span><div class="flash-q">' + c.q + '</div><span class="flash-hint">উত্তর দেখতে ট্যাপ করুন</span></div>' +
    '<div class="flash-face back"><span class="flash-tag">উত্তর</span><div class="flash-a">' + c.a + '</div><span class="flash-hint">আবার ট্যাপ করলে প্রশ্নে ফিরবে</span></div>' +
    "</div></div>" +
    '<div class="flash-ctl">' +
    '<button type="button" class="nb-chip" id="flashPrev">← আগের</button>' +
    '<span class="flash-count">' + toBn(flashIdx + 1) + " / " + toBn(flashDeck.length) + "</span>" +
    '<button type="button" class="nb-chip" id="flashNext">পরের →</button>' +
    '<button type="button" class="nb-chip" id="flashShuffle">🔀 এলোমেলো</button></div>';
  document.getElementById("flashCard").addEventListener("click", (e) => e.currentTarget.classList.toggle("flipped"));
  document.getElementById("flashPrev").addEventListener("click", () => { flashIdx = (flashIdx - 1 + flashDeck.length) % flashDeck.length; renderFlash(); });
  document.getElementById("flashNext").addEventListener("click", () => { flashIdx = (flashIdx + 1) % flashDeck.length; renderFlash(); });
  document.getElementById("flashShuffle").addEventListener("click", () => { flashDeck = buildFlashDeck(); flashIdx = 0; renderFlash(); });
}

/* ================= ৯. কুইজ লিডারবোর্ড ================= */
const QB_KEY = "bdciv-quiz-scores";
function renderQuizBoard() {
  const el = document.getElementById("quizBoard");
  if (!el) return;
  let scores = [];
  try { scores = JSON.parse(localStorage.getItem(QB_KEY) || "[]"); } catch (e) {}
  if (!scores.length) { el.innerHTML = ""; return; }
  el.innerHTML = '<div class="quiz-board"><h3>🏆 আপনার সেরা স্কোর (এই ডিভাইসে)</h3><ol>' +
    scores.map((s) => "<li><b>" + toBn(s.score) + " / " + toBn(s.total) + '</b> <span class="qb-date">' + s.date + "</span></li>").join("") +
    "</ol></div>";
}
const _origRenderQuizQ = renderQuizQ;
renderQuizQ = function () {
  _origRenderQuizQ();
  if (typeof quiz !== "undefined" && quiz && quiz.i >= quiz.qs.length && !quiz._saved) {
    quiz._saved = true;
    let scores = [];
    try { scores = JSON.parse(localStorage.getItem(QB_KEY) || "[]"); } catch (e) {}
    scores.push({ score: quiz.score, total: quiz.qs.length, date: new Date().toLocaleDateString("bn-BD") });
    scores.sort((a, b) => b.score - a.score);
    try { localStorage.setItem(QB_KEY, JSON.stringify(scores.slice(0, 5))); } catch (e) {}
    renderQuizBoard();
  }
};

/* ================= শুরু ================= */
document.addEventListener("DOMContentLoaded", () => {
  initZoom();
  initInstall();
  renderDotd();
  flashDeck = buildFlashDeck();
  renderFlash();
  renderQuizBoard();
});
