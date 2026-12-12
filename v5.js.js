"use strict";
/* বাংলাদেশ Civ v5 — data.js (v3) পূর্ণাঙ্গ ইন্টিগ্রেশন + সিটি কর্পোরেশন নাম ফিক্স
   app.js, v3.js, v4.js-এর পরে লোড হবে — মূল ফাইলগুলোতে কোনো পরিবর্তনের প্রয়োজন নেই। */

(() => {
  /* ================= ১. সিটি কর্পোরেশনের ফাঁকা বাংলা নাম ফিক্স ================= */
  const CC_BN = {
    "Dhaka North City Corporation": "ঢাকা উত্তর সিটি কর্পোরেশন",
    "Dhaka South City Corporation": "ঢাকা দক্ষিণ সিটি কর্পোরেশন",
    "Chattogram City Corporation": "চট্টগ্রাম সিটি কর্পোরেশন",
    "Gazipur City Corporation": "গাজীপুর সিটি কর্পোরেশন",
    "Narayanganj City Corporation": "নারায়ণগঞ্জ সিটি কর্পোরেশন",
    "Cumilla City Corporation": "কুমিল্লা সিটি কর্পোরেশন",
    "Khulna City Corporation": "খুলনা সিটি কর্পোরেশন",
    "Rajshahi City Corporation": "রাজশাহী সিটি কর্পোরেশন",
    "Barishal City Corporation": "বরিশাল সিটি কর্পোরেশন",
    "Sylhet City Corporation": "সিলেট সিটি কর্পোরেশন",
    "Rangpur City Corporation": "রংপুর সিটি কর্পোরেশন",
    "Mymensingh City Corporation": "ময়মনসিংহ সিটি কর্পোরেশন",
  };

  function patchCityCorpNames() {
    if (typeof BD_UPAZILAS === "undefined") return;
    Object.values(BD_UPAZILAS).forEach((ups) => {
      ups.forEach((u) => {
        if (!u.bn && u.en && CC_BN[u.en]) u.bn = CC_BN[u.en];
      });
    });
  }

  if (typeof ensureUpazilaData === "function") {
    const _v4EnsureUpazila = ensureUpazilaData;
    ensureUpazilaData = function () {
      return _v4EnsureUpazila().then(() => {
        patchCityCorpNames();
      });
    };
  }

  /* ================= ২. স্মার্ট সার্চ (নদী, জিআই পণ্য, স্থান ও হাবসহ) ================= */
  if (typeof findDistrict === "function") {
    const _origFindDistrict = findDistrict;
    findDistrict = function (q) {
      const exact = _origFindDistrict(q);
      if (exact) return exact;
      const ql = (q || "").trim().toLowerCase();
      if (ql.length < 2) return null;
      return (
        DISTRICTS.find((d) => {
          const hay = [
            d.famousFor,
            d.landmark,
            d.strategicHub,
            d.hazard,
            d.cropNote,
            d.eduNote,
            (d.rivers || []).join(" "),
            (d.resources || []).join(" "),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return hay.includes(ql);
        }) || null
      );
    };
  }

  /* ================= ৩. বিস্তারিত জেলা কার্ডে v3 তথ্য যোগ ================= */
  function injectDetailV3(name) {
    const d = byName[name];
    if (!d || typeof detailCard === "undefined" || !detailCard) return;

    // স্ট্যাট গ্রিডে উপজেলা সংখ্যা ও প্রতিষ্ঠাকাল যোগ
    const grid = detailCard.querySelector(".stat-grid");
    if (grid && !grid.querySelector(".v5-stat")) {
      if (d.upazilas) {
        const box = document.createElement("div");
        box.className = "stat-box v5-stat";
        box.innerHTML =
          '<div class="k">সরকারি উপজেলা</div><div class="v">' +
          toBn(d.upazilas) +
          " <small>টি</small></div>";
        grid.appendChild(box);
      }
      if (d.established) {
        const box = document.createElement("div");
        box.className = "stat-box v5-stat";
        box.innerHTML =
          '<div class="k">জেলা প্রতিষ্ঠা</div><div class="v">' +
          toBn(d.established) +
          " <small>সাল</small></div>";
        grid.appendChild(box);
      }
    }

    // আগের ব্লক থাকলে সরানো
    const old = document.getElementById("v5InfoBlock");
    if (old) old.remove();

    const rows = [];
    if (d.famousFor) rows.push(["✨", "বিখ্যাত ও জিআই পরিচিতি", d.famousFor]);
    if (d.landmark) rows.push(["🏛️", "প্রধান নিদর্শন ও দর্শনীয় স্থান", d.landmark]);
    if (d.rivers && d.rivers.length) rows.push(["🌊", "প্রধান নদ-নদী", d.rivers.join(" · ")]);
    if (d.strategicHub) rows.push(["🚢", "কৌশলগত অবকাঠামো ও হাব", d.strategicHub]);
    if (d.hazard) rows.push(["⚠️", "প্রধান জলবায়ু ও দুর্যোগ ঝুঁকি", d.hazard]);

    if (!rows.length && !(d.resources && d.resources.length)) return;

    const block = document.createElement("div");
    block.id = "v5InfoBlock";
    block.className = "v5-info-block";
    block.innerHTML =
      rows
        .map(
          ([ic, k, v]) =>
            '<div class="v5-row"><span class="v5-ic">' +
            ic +
            '</span><div><div class="v5-k">' +
            k +
            '</div><div class="v5-v">' +
            v +
            "</div></div></div>"
        )
        .join("") +
      (d.resources && d.resources.length
        ? '<div class="v5-tags">' +
          d.resources.map((r) => '<span class="v5-tag">💎 ' + r + "</span>").join("") +
          "</div>"
        : "");

    const anchor = detailCard.querySelector(".sub-h") || detailCard.querySelector(".detail-foot");
    if (anchor) detailCard.insertBefore(block, anchor);
    else detailCard.appendChild(block);
  }

  if (typeof selectDistrict === "function") {
    const _v4SelectDistrict = selectDistrict;
    selectDistrict = function (name, scroll) {
      _v4SelectDistrict(name, scroll);
      injectDetailV3(name);
    };
  }

  /* ================= ৪. উপদেষ্টা কার্ডে ২টি নতুন উপদেষ্টা ================= */
  if (typeof renderAdvisors === "function") {
    const _v3RenderAdvisors = renderAdvisors;
    renderAdvisors = function (d) {
      _v3RenderAdvisors(d);
      const list = document.getElementById("advisorList");
      if (!list || !d) return;

      const extra = [];
      if (d.famousFor || d.landmark || d.established) {
        extra.push({
          icon: "🏛️",
          title: "ঐতিহ্য ও পর্যটন উপদেষ্টা",
          text:
            (d.established ? toBn(d.established) + " সালে প্রতিষ্ঠিত এই জেলায় " : "") +
            (d.upazilas ? toBn(d.upazilas) + "টি উপজেলা রয়েছে। " : "") +
            (d.landmark ? "প্রধান আকর্ষণ: " + d.landmark + "। " : "") +
            (d.famousFor ? "বিখ্যাত পরিচিতি: " + d.famousFor + "।" : ""),
        });
      }
      if (d.strategicHub || d.hazard || (d.rivers && d.rivers.length)) {
        extra.push({
          icon: "🚢",
          title: "অবকাঠামো ও কৌশল উপদেষ্টা",
          text:
            (d.strategicHub ? "কৌশলগত হাব: " + d.strategicHub + "। " : "") +
            (d.rivers && d.rivers.length ? "প্রধান নদী: " + d.rivers.join(", ") + "। " : "") +
            (d.hazard ? "মূল ঝুঁকি: " + d.hazard + "।" : ""),
        });
      }

      if (extra.length) {
        list.insertAdjacentHTML(
          "beforeend",
          extra
            .map(
              (a) =>
                '<div class="adv-card"><div class="adv-head">' +
                a.icon +
                " " +
                a.title +
                "</div><p>" +
                a.text +
                "</p></div>"
            )
            .join("")
        );
      }
    };
  }

  /* ================= ৫. জেলা তুলনা ও এক্সপ্লোরার টেবিল আপডেট ================= */
  if (typeof CMP_ROWS !== "undefined" && Array.isArray(CMP_ROWS)) {
    CMP_ROWS.push(["উপজেলা সংখ্যা", (d) => d.upazilas || 0, (v) => toBn(v) + "টি", true]);
  }
  if (typeof EXP_COLS !== "undefined" && Array.isArray(EXP_COLS)) {
    EXP_COLS.push(
      ["উপজেলা", (d) => d.upazilas || 0, (v) => toBn(v)],
      ["প্রতিষ্ঠা", (d) => d.established || 0, (v) => (v ? toBn(v) : "—")]
    );
  }

  if (typeof renderCompare === "function") {
    const _origRenderCompare = renderCompare;
    renderCompare = function () {
      _origRenderCompare();
      const res = document.getElementById("compareResult");
      const a = byName[document.getElementById("cmpA").value];
      const b = byName[document.getElementById("cmpB").value];
      if (!res || !a || !b) return;

      const pairs = [
        ["📅 প্রতিষ্ঠাকাল", a.established ? toBn(a.established) + " সাল" : "—", b.established ? toBn(b.established) + " সাল" : "—"],
        ["✨ বিখ্যাত ও জিআই", a.famousFor || "—", b.famousFor || "—"],
        ["🏛️ প্রধান নিদর্শন", a.landmark || "—", b.landmark || "—"],
        ["🌊 প্রধান নদ-নদী", (a.rivers || []).join(", ") || "—", (b.rivers || []).join(", ") || "—"],
        ["🚢 কৌশলগত হাব", a.strategicHub || "—", b.strategicHub || "—"],
        ["⚠️ প্রধান দুর্যোগ", a.hazard || "—", b.hazard || "—"],
      ];
      const html =
        '<div class="v5-cmp-extra"><h3>📋 পরিচিতি ও অবকাঠামো তুলনা</h3>' +
        pairs
          .map(
            ([label, va, vb]) =>
              '<div class="v5-cmp-item"><div class="v5-cmp-lbl">' +
              label +
              '</div><div class="v5-cmp-cols"><div><b>' +
              a.bn +
              ":</b> " +
              va +
              "</div><div><b>" +
              b.bn +
              ":</b> " +
              vb +
              "</div></div></div>"
          )
          .join("") +
        "</div>";
      res.insertAdjacentHTML("beforeend", html);
    };
  }

  /* ================= ৬. প্রিন্ট রিপোর্টে v3 ডেটা যোগ ================= */
  if (typeof printReport === "function") {
    printReport = function (d) {
      if (!d) return;
      const y = yields(d);
      const ups = (typeof BD_UPAZILAS !== "undefined" && BD_UPAZILAS[d.name]) || [];
      const rows = [
        ["জনসংখ্যা (২০২২)", fmtInt(d.pop) + " জন"],
        ["আয়তন", fmtInt(d.area) + " বর্গকিমি"],
        ["জনঘনত্ব", fmtInt(d.density) + " জন/বর্গকিমি"],
        ["সরকারি উপজেলা", toBn(d.upazilas || ups.length) + "টি"],
        ["জেলা প্রতিষ্ঠা", d.established ? toBn(d.established) + " সাল" : "—"],
        ["সাক্ষরতার হার (৭+)", (d.litApprox ? "~" : "") + fmtPct(d.literacy)],
        ["দারিদ্র্যের হার", (d.povApprox ? "~" : "") + fmtPct(d.poverty)],
        ["বন্যা ঝুঁকি সূচক", fmtScore(d.flood) + (d.floodPct != null ? " (" + toBn(d.floodPct) + "% প্লাবনভূমিতে)" : "")],
        ["ধান উৎপাদন সূচক", fmtScore(d.rice) + (d.cropNote ? " — " + d.cropNote : "")],
        ["শিল্প সূচক", fmtScore(d.industry) + (d.garments != null ? " (" + fmtInt(d.garments) + " গার্মেন্টস কারখানা)" : "")],
        ["পাবলিক বিশ্ববিদ্যালয়", toBn(d.eduUni) + "টি" + (d.eduNote ? " — " + d.eduNote : "")],
        ["সোনা (অর্থনৈতিক প্রক্সি)", fmtScore(d.gold)],
        ["ভৌগোলিক চরিত্র", d.geoType],
        ["প্রধান নদ-নদী", (d.rivers || []).join(", ") || "—"],
        ["বিখ্যাত ও জিআই পণ্য", d.famousFor || "—"],
        ["প্রধান নিদর্শন", d.landmark || "—"],
        ["কৌশলগত অবকাঠামো", d.strategicHub || "—"],
        ["প্রধান দুর্যোগ ঝুঁকি", d.hazard || "—"],
        ["অর্থনৈতিক সম্পদ", (d.resources || []).join(" · ") || "—"],
        ["প্রতিবেশী জেলা", (d.neighbors || []).map((n) => (byName[n] ? byName[n].bn : n)).join(", ")],
      ];
      document.getElementById("printArea").innerHTML =
        '<div class="print-head"><h1>বাংলাদেশ Civ — জেলা প্রোফাইল (v3)</h1><p>MH Academy · শিক্ষামূলক প্রতিবেদন</p></div>' +
        "<h2>" + d.bn + " জেলা (" + d.name + ") — " + d.divisionBn + " বিভাগ</h2>" +
        "<p>" + d.desc + "</p>" +
        "<p>সভ্যতার ইল্ড: 🪙 সোনা " + toBn(y.gold) + " · 🌾 খাদ্য " + toBn(y.food) + " · ⚙️ উৎপাদন " + toBn(y.prod) + " · 🔬 বিজ্ঞান " + toBn(y.sci) + "</p>" +
        '<table class="print-table">' + rows.map((r) => "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td></tr>").join("") + "</table>" +
        (ups.length
          ? "<h3>উপজেলাসমূহ (" + toBn(ups.length) + "টি)</h3><p>" +
            ups.map((u) => (u.bn || u.en) + " (~" + fmtInt(u.area) + " বর্গকিমি)").join(" · ") +
            "</p>"
          : "") +
        '<p class="print-foot">উৎস: BBS জনশুমারি ২০২২, HIES ২০২২, Poverty Map ২০২২; BDPolicyLab (GloFAS); Mapped in Bangladesh; UGC; বাংলাদেশ জাতীয় তথ্য বাতায়ন। শিক্ষামূলক প্রতিবেদন — MH Academy।</p>';
      window.print();
    };
  }

  /* ================= ৭. শেয়ার কার্ডে (Canvas) v3 তথ্য যোগ ================= */
  if (typeof makeShareCard === "function") {
    makeShareCard = async function (d) {
      if (!d) return;
      const wrap = document.getElementById("shareCardWrap");
      if (!wrap) return;
      wrap.innerHTML = '<p class="map-note">কার্ড তৈরি হচ্ছে…</p>';
      try { await document.fonts.ready; } catch (e) {}

      const cv = document.createElement("canvas");
      cv.width = 1080;
      cv.height = 1350;
      const c = cv.getContext("2d");
      const F = (w, s) => w + " " + s + 'px "Hind Siliguri","Noto Sans Bengali",sans-serif';

      const g = c.createLinearGradient(0, 0, 0, 1350);
      g.addColorStop(0, "#16265c");
      g.addColorStop(0.55, "#0d173d");
      g.addColorStop(1, "#0a1128");
      c.fillStyle = g;
      c.fillRect(0, 0, 1080, 1350);
      c.strokeStyle = "#d4af37";
      c.lineWidth = 6;
      c.strokeRect(28, 28, 1024, 1294);
      c.textAlign = "center";

      c.fillStyle = "#f0d47a";
      c.font = F(700, 42);
      c.fillText("🏛️ বাংলাদেশ Civ", 540, 105);
      c.fillStyle = "#a8b2d8";
      c.font = F(500, 28);
      c.fillText("বাংলাদেশের ইন্টার‌্যাক্টিভ তথ্য ভান্ডার", 540, 148);

      c.fillStyle = "#ffffff";
      c.font = F(700, 96);
      c.fillText(d.bn, 540, 265);
      c.fillStyle = "#a8b2d8";
      c.font = F(500, 32);
      const subParts = [d.name, d.divisionBn + " বিভাগ"];
      if (d.upazilas) subParts.push(toBn(d.upazilas) + " উপজেলা");
      if (d.established) subParts.push("প্রতিষ্ঠা " + toBn(d.established));
      c.fillText(subParts.join(" · "), 540, 318);

      c.font = F(700, 34);
      const badge = d.geoIcon + " " + d.type;
      const bw = c.measureText(badge).width + 60;
      c.fillStyle = "#d4af37";
      c.beginPath();
      c.roundRect(540 - bw / 2, 350, bw, 58, 29);
      c.fill();
      c.fillStyle = "#1a1405";
      c.fillText(badge, 540, 391);

      const y = yields(d);
      c.font = F(700, 38);
      c.fillStyle = "#f0d47a";
      c.fillText("🪙 " + toBn(y.gold) + "   🌾 " + toBn(y.food) + "   ⚙️ " + toBn(y.prod) + "   🔬 " + toBn(y.sci), 540, 472);

      const stats = [
        ["জনসংখ্যা (২০২২)", fmtInt(d.pop) + " জন"],
        ["আয়তন", fmtInt(d.area) + " বর্গকিমি"],
        ["জনঘনত্ব", fmtInt(d.density) + " জন/বর্গকিমি"],
        ["সাক্ষরতার হার", (d.litApprox ? "~" : "") + fmtPct(d.literacy)],
        ["দারিদ্র্যের হার", (d.povApprox ? "~" : "") + fmtPct(d.poverty)],
        ["পাবলিক বিশ্ববিদ্যালয়", toBn(d.eduUni) + "টি · সোনা " + toBn(d.gold) + "/১০"],
      ];
      const gx = [70, 560], gw = 450, gy0 = 516, gh = 136, gap = 18;
      stats.forEach((s, i) => {
        const x = gx[i % 2], yy = gy0 + Math.floor(i / 2) * (gh + gap);
        c.fillStyle = "rgba(255,255,255,.06)";
        c.beginPath();
        c.roundRect(x, yy, gw, gh, 18);
        c.fill();
        c.strokeStyle = "#2a3a75";
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = "#a8b2d8";
        c.font = F(500, 28);
        c.fillText(s[0], x + gw / 2, yy + 50);
        c.fillStyle = "#ffffff";
        c.font = F(700, 38);
        c.fillText(s[1], x + gw / 2, yy + 104);
      });

      // বিখ্যাত ও জিআই বক্স
      if (d.famousFor) {
        c.fillStyle = "rgba(212,175,55,.12)";
        c.beginPath();
        c.roundRect(70, 986, 940, 82, 16);
        c.fill();
        c.strokeStyle = "rgba(212,175,55,.45)";
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = "#f0d47a";
        c.font = F(600, 28);
        const famText = "✨ বিখ্যাত: " + d.famousFor;
        c.fillText(famText.length > 62 ? famText.slice(0, 61) + "…" : famText, 540, 1037);
      }

      // বিবরণ (২ লাইন পর্যন্ত)
      c.fillStyle = "#dfe6ff";
      c.font = F(500, 30);
      const words = d.desc.split(" ");
      let line = "", lines = [];
      words.forEach((w) => {
        if (c.measureText(line + " " + w).width > 920 && line) { lines.push(line); line = w; }
        else line = line ? line + " " + w : w;
      });
      if (line) lines.push(line);
      lines.slice(0, 2).forEach((l, i) => c.fillText(l, 540, 1130 + i * 44));

      c.fillStyle = "#f0d47a";
      c.font = F(700, 34);
      c.fillText("bangladesh-civ.vercel.app", 540, 1258);
      c.fillStyle = "#a8b2d8";
      c.font = F(500, 25);
      c.fillText("ডেটা: BBS জনশুমারি ২০২২ · MH Academy", 540, 1300);

      wrap.innerHTML = "";
      wrap.appendChild(cv);
      const btns = document.createElement("div");
      btns.className = "sc-btns";
      const dl = document.createElement("button");
      dl.type = "button";
      dl.className = "nb-chip";
      dl.textContent = "⬇️ ছবি ডাউনলোড করুন";
      dl.addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = cv.toDataURL("image/png");
        a.download = "bangladesh-civ-" + d.name.toLowerCase() + ".png";
        a.click();
      });
      btns.appendChild(dl);
      if (navigator.canShare) {
        const sh = document.createElement("button");
        sh.type = "button";
        sh.className = "nb-chip";
        sh.textContent = "📤 শেয়ার করুন";
        sh.addEventListener("click", () => {
          cv.toBlob(async (blob) => {
            const file = new File([blob], "bangladesh-civ-" + d.name.toLowerCase() + ".png", { type: "image/png" });
            try {
              if (navigator.canShare({ files: [file] }))
                await navigator.share({ files: [file], title: "বাংলাদেশ Civ — " + d.bn, url: SITE_URL });
              else await navigator.share({ title: "বাংলাদেশ Civ — " + d.bn, url: SITE_URL });
            } catch (e) {}
          }, "image/png");
        });
        btns.appendChild(sh);
      }
      wrap.appendChild(btns);
      wrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
  }

  /* ================= ৮. কুইজ ও HSC ফ্ল্যাশকার্ডে v3 প্রশ্ন যোগ ================= */
  function maskDistrictName(text, bn) {
    if (!text || !bn) return text;
    return text.replace(new RegExp(bn + "(ের|র|ে)?", "g"), "এই জেলা");
  }

  if (typeof makeQuestions === "function") {
    const _v3MakeQuestions = makeQuestions;
    makeQuestions = function () {
      const base = _v3MakeQuestions();
      const extra = [];

      // ১) জিআই / বিখ্যাত পরিচিতি প্রশ্ন
      const famPool = DISTRICTS.filter((d) => d.famousFor && !d.famousFor.includes(d.bn));
      if (famPool.length) {
        const ans = sample(famPool, 1)[0];
        const wrong = sample(DISTRICTS.filter((x) => x.name !== ans.name), 3);
        const opts = shuffle([ans, ...wrong]);
        extra.push({
          q: "✨ “" + ans.famousFor + "” — নিচের কোন জেলার বিশেষ পরিচিতি?",
          options: opts.map((x) => x.bn),
          answer: opts.indexOf(ans),
          why: ans.bn + " (" + ans.divisionBn + " বিভাগ) — " + ans.famousFor + "।",
        });
      }

      // ২) কৌশলগত হাব প্রশ্ন
      const hubPool = DISTRICTS.filter((d) => d.strategicHub && !d.strategicHub.includes(d.bn));
      if (hubPool.length) {
        const ans = sample(hubPool, 1)[0];
        const wrong = sample(DISTRICTS.filter((x) => x.name !== ans.name), 3);
        const opts = shuffle([ans, ...wrong]);
        extra.push({
          q: "🚢 “" + maskDistrictName(ans.strategicHub, ans.bn) + "” — কোন জেলায় অবস্থিত?",
          options: opts.map((x) => x.bn),
          answer: opts.indexOf(ans),
          why: ans.bn + " জেলায় — " + ans.strategicHub + "।",
        });
      }

      // ৩) উপজেলা সংখ্যা তুলনা প্রশ্ন
      const upPool = DISTRICTS.filter((d) => d.upazilas);
      if (upPool.length >= 4) {
        const opts = sample(upPool, 4);
        const ans = opts.reduce((best, x) => (x.upazilas > best.upazilas ? x : best), opts[0]);
        extra.push({
          q: "🗺️ নিচের কোন জেলায় সরকারি উপজেলার সংখ্যা সবচেয়ে বেশি?",
          options: opts.map((x) => x.bn),
          answer: opts.indexOf(ans),
          why: ans.bn + " জেলায় সবচেয়ে বেশি " + toBn(ans.upazilas) + "টি উপজেলা আছে।",
        });
      }

      return shuffle([...base.slice(0, 10 - extra.length), ...extra]);
    };
  }

  if (typeof buildFlashDeck === "function") {
    const _v4BuildFlashDeck = buildFlashDeck;
    buildFlashDeck = function () {
      const deck = _v4BuildFlashDeck();
      const withUp = DISTRICTS.filter((d) => d.upazilas);
      if (withUp.length) {
        const maxU = withUp.reduce((b, d) => (d.upazilas > b.upazilas ? d : b), withUp[0]);
        const minVal = Math.min(...withUp.map((d) => d.upazilas));
        const minList = withUp.filter((d) => d.upazilas === minVal).map((d) => d.bn).join(" ও ");
        deck.push(
          { tag: "প্রশাসন", q: "বাংলাদেশে মোট সরকারি উপজেলা কয়টি?", a: "৪৯৫টি উপজেলা (৬৪ জেলা, ৮ বিভাগ)" },
          { tag: "প্রশাসন", q: "কোন জেলায় সবচেয়ে বেশি উপজেলা আছে?", a: maxU.bn + " — " + toBn(maxU.upazilas) + "টি উপজেলা" },
          { tag: "প্রশাসন", q: "কোন জেলায় সবচেয়ে কম উপজেলা আছে?", a: minList + " — " + toBn(minVal) + "টি করে উপজেলা" }
        );
      }
      const pick = shuffle(DISTRICTS).slice(0, 6);
      pick.slice(0, 3).forEach((d) => {
        if (d.famousFor) deck.push({ tag: "জিআই/পরিচিতি", q: d.bn + " জেলা কিসের জন্য বিখ্যাত?", a: d.famousFor });
      });
      pick.slice(3, 6).forEach((d) => {
        if (d.rivers && d.rivers.length)
          deck.push({ tag: "নদ-নদী", q: d.bn + " জেলার প্রধান নদ-নদী কী কী?", a: d.rivers.join(", ") });
      });
      return shuffle(deck);
    };
  }

  /* ================= ৯. DOM প্রস্তুত হলে শীর্ষ ব্যাজ, সার্চ ও আজকের জেলা আপডেট ================= */
  document.addEventListener("DOMContentLoaded", () => {
    // সার্চ প্লেসহোল্ডার আপডেট
    const sb = document.getElementById("searchBox");
    if (sb) sb.placeholder = "জেলা, নদী, জিআই পণ্য বা স্থান খুঁজুন… (যেমন: কিশোরগঞ্জ, রসমালাই, সুন্দরবন)";

    // শীর্ষ স্ট্যাট চিপে ৪৯৫ উপজেলা যুক্ত
    if (typeof BANGLADESH_META !== "undefined") {
      document.querySelectorAll("#topStats .stat-chip").forEach((chip) => {
        const sp = chip.querySelector("span");
        if (sp && sp.textContent.includes("জেলা")) {
          chip.querySelector("b").textContent = toBn(BANGLADESH_META.totalDistricts) + " জেলা";
          sp.textContent = toBn(BANGLADESH_META.totalDivisions) + " বিভাগ · " + toBn(BANGLADESH_META.totalUpazilas) + " উপজেলা";
        }
      });
    }

    // আজকের জেলা কার্ডে বিখ্যাত পরিচিতি যোগ
    const dotd = document.getElementById("dotdCard");
    if (dotd && !dotd.hidden) {
      const now = new Date();
      const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
      const d = DISTRICTS[(doy * 7 + 3) % DISTRICTS.length];
      const main = dotd.querySelector(".dotd-main");
      if (d && d.famousFor && main && !main.querySelector(".v5-dotd-fam")) {
        const el = document.createElement("div");
        el.className = "v5-dotd-fam";
        el.textContent = "✨ " + d.famousFor;
        main.appendChild(el);
      }
    }
  });
})();
