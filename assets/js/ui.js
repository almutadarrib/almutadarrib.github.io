/* منصة المتدرب — مكوّنات الواجهة المشتركة
   بطاقات الدورات، وقائمة الوحدات المنطوية، ومشغّل فيديو الدروس والسكربت، ومحرّك التقييمات، وخريطة الموقع. */
(function () {
  "use strict";
  var R = window.Radar, D = R.data, ar = R.ar, esc = R.esc;

  var RINGS = '<svg class="rings" viewBox="0 0 200 200" focusable="false" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5">' +
    '<circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="58"/><circle cx="100" cy="100" r="86"/></g></svg>';
  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z" fill="currentColor"/></svg>',
    notebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6V3z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 7h4M4 12h4M4 17h4M10 8h6M10 12h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 9v6l5-3z" fill="currentColor"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a2 2 0 0 1 2 2v16l-3-2-3 2-3-2-3 2V5a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 9l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    read: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="currentColor" stroke-width="1.8"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 7l4 4" stroke="currentColor" stroke-width="1.8"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  R.ICON = ICON;

  /* ---------- أدوات عامة ---------- */
  R.academy = function (c) { return D.ACADEMIES[c.academy]; };
  R.regularUnits = function (c) { return c.units.filter(function (u) { return !u.final; }); };
  R.finalUnit = function (c) { return c.units.filter(function (u) { return u.final; })[0] || null; };
  R.durationText = function (c) { return "نحو " + ar(c.minutes) + " دقيقة، " + ar(R.regularUnits(c).length) + " وحدات"; };
  R.kindLabel = function (c) { if (c.embedded) return "فيديو من " + c.source.name + " + ملاحظات + تقييمات"; return c.kind === "video" ? "فيديو + نص + تقييمات" : "دروس تفاعلية + أنشطة + اختبارات"; };

  /* تقدّم المواضيع (فيديو) */
  function tkey(c, u, t) { return "t:" + c + ":" + u + ":" + t; }
  R.topicDone = function (c, u, t) { return R.get(tkey(c, u, t)) === 1; };
  R.markTopic = function (c, u, t) { R.set(tkey(c, u, t), 1); R.setUnit(c, u, { read: true }); };
  R.learnUrl = function (c, u, t) { return "learn.html?c=" + c + "&u=" + u + "&t=" + t; };
  R.scriptPdf = function (c, u, t) { return "assets/scripts/" + c + "-u" + u + "-t" + t + ".pdf"; };

  /* عناصر الدورة مرتبة (للتنقل السابق/التالي) */
  R.items = function (c) {
    var out = [];
    c.units.forEach(function (u) {
      if (c.kind === "video") {
        (u.topics || []).forEach(function (t) { out.push({ u: u, t: t, kind: "video", id: String(t.id), href: R.learnUrl(c.id, u.id, t.id), title: t.title, minutes: t.minutes, done: R.topicDone(c.id, u.id, t.id) }); });
        if (u.activity) out.push({ u: u, kind: "activity", id: "activity", href: R.learnUrl(c.id, u.id, "activity"), title: u.activity.title, minutes: u.activity.minutes, done: R.get("a:" + c.id + ":" + u.id) === 1 });
        out.push({ u: u, kind: "quiz", id: "quiz", href: R.learnUrl(c.id, u.id, "quiz"), title: u.final ? "التقييم النهائي للدورة" : "تقييم الوحدة", minutes: u.final ? u.minutes : 4, done: R.unitStatus(c.id, u) === "done" });
      } else {
        var base = "lesson.html?course=" + c.id + "&unit=" + u.id, s = R.unitStatus(c.id, u);
        out.push({ u: u, kind: "read", id: "lesson", href: base + "#lesson-h", title: "الدرس والأنشطة: " + u.title, minutes: u.minutes, done: s !== "todo" });
        out.push({ u: u, kind: "quiz", id: "quiz", href: base + "#quiz-h", title: u.final ? "الاختبار الختامي" : "اختبار الوحدة", minutes: 5, done: s === "done" });
        out.push({ u: u, kind: "read", id: "sum", href: base + "#sum-h", title: "ملخص الوحدة للمراجعة", minutes: 2, done: s === "done" });
      }
    });
    return out;
  };
  R.nextItem = function (c) { var it = R.items(c); for (var i = 0; i < it.length; i++) if (!it[i].done) return it[i]; return it[0]; };

  /* ---------- بطاقة الدورة ---------- */
  R.courseCard = function (c, opts) {
    opts = opts || {};
    var h = opts.headingLevel || 3, ac = R.academy(c), lvl = D.LEVELS[c.level], p = R.courseProgress(c);
    var status = p.complete ? '<span class="badge st-done">مكتملة ✓</span>' : p.started ? '<span class="badge st-progress">قيد التقدّم</span>' : "";
    return '<article class="course-card">' +
      '<div class="cover" style="--pv:' + ac.color + '">' + RINGS + '<span class="glyph" aria-hidden="true">' + c.icon + '</span><span class="kind">' + (c.kind === "video" ? ICON.video + "فيديو" : ICON.read + "تفاعلي") + "</span></div>" +
      '<div class="body">' +
        '<div class="meta"><span class="badge lvl-' + c.level + '">' + lvl.label + "</span>" + status + "</div>" +
        "<h" + h + '><a href="course.html?id=' + c.id + '">' + c.title + "</a></h" + h + ">" +
        "<p>" + c.short + "</p>" +
        '<div class="foot">' +
          (p.started ? R.progressBar(p.pct, "نسبة إنجاز " + c.title) + "<span>أنجزت " + ar(p.pct) + "٪</span>" : "") +
          '<div class="card-line"><span class="pv-name"><i style="background:' + ac.color + '" aria-hidden="true"></i>' + ac.short + '</span><span class="price">مجاني</span></div>' +
          '<span class="small-meta">' + R.durationText(c) + "</span>" +
        "</div>" +
      "</div></article>";
  };

  /* ---------- قائمة الوحدات المنطوية ---------- */
  R.outline = function (c, cur) {
    cur = cur || {};
    var items = R.items(c), html = '<div class="outline">';
    c.units.forEach(function (u, ui) {
      var its = items.filter(function (x) { return x.u === u; });
      var done = its.filter(function (x) { return x.done; }).length;
      var open = cur.u !== undefined ? String(cur.u) === String(u.id) : ui === 0;
      var label = u.final ? "التقييم النهائي" : "الوحدة " + ar(ui + 1);
      html += '<details class="ol-unit' + (u.final ? " ol-final" : "") + '"' + (open ? " open" : "") + ">" +
        '<summary><span class="ol-num" aria-hidden="true">' + (done === its.length ? ICON.check : u.final ? "★" : ar(ui + 1)) + '</span><span class="ol-title"><small>' + label + "</small>" + (u.final ? "تقييم شامل لكل وحدات الدورة" : u.title) +
        '</span><span class="ol-count">' + ar(done) + "/" + ar(its.length) + '</span><span class="ol-chev" aria-hidden="true"></span></summary><ol>' +
        its.map(function (x) {
          var isCur = String(cur.u) === String(u.id) && String(cur.t) === x.id;
          return '<li class="' + (x.done ? "done " : "") + (isCur ? "current" : "") + " k-" + x.kind + '"><a href="' + x.href + '"' + (isCur ? ' aria-current="page"' : "") + ">" +
            '<span class="ol-ic">' + (x.kind === "video" ? ICON.video : x.kind === "quiz" ? ICON.quiz : x.kind === "activity" ? ICON.pencil : ICON.read) + "</span>" +
            '<span class="ol-t">' + x.title + "</span><small>" + ar(x.minutes) + " د" + (x.done ? " · " + ICON.check : "") + "</small></a></li>";
        }).join("") + "</ol></details>";
    });
    return html + "</div>";
  };

  /* ---------- رسوم مشاهد الفيديو ---------- */
  function vis(v, h) {
    v = v || { type: "title" };
    var t = v.type;
    if (t === "bullets") return '<ul class="v-bullets">' + v.items.map(function (x, i) { return '<li style="--i:' + i + '">' + esc(x) + "</li>"; }).join("") + "</ul>";
    if (t === "steps") return '<ol class="v-steps">' + v.items.map(function (x, i) { return '<li style="--i:' + i + '"><b>' + ar(i + 1) + "</b>" + esc(x) + "</li>"; }).join("") + "</ol>";
    if (t === "compare") return '<div class="v-compare">' + [v.left, v.right].map(function (s, i) { return '<div class="side s' + i + '" style="--i:' + i + '"><b>' + esc(s.h) + "</b>" + s.items.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>"; }).join("") + "</div>";
    if (t === "matrix") return '<div class="v-matrix">' + v.items.map(function (x, i) { return '<div class="q q' + i + '" style="--i:' + i + '">' + esc(x) + "</div>"; }).join("") + "</div>";
    if (t === "mail") return '<div class="v-mail"><div class="mh"><span>إلى: ' + esc(v.to) + "</span><span>الموضوع: <b>" + esc(v.subject) + "</b></span></div>" + v.lines.map(function (x, i) { return '<p style="--i:' + i + '">' + esc(x) + "</p>"; }).join("") + "</div>";
    if (t === "chart") return '<div class="v-chart"><figure style="--i:0"><svg viewBox="0 0 100 70"><rect x="10" y="30" width="16" height="35" /><rect x="34" y="12" width="16" height="53"/><rect x="58" y="40" width="16" height="25"/><rect x="82" y="22" width="12" height="43"/></svg><figcaption>أعمدة: مقارنة</figcaption></figure>' +
      '<figure style="--i:1"><svg viewBox="0 0 100 70"><polyline points="5,55 25,45 45,48 65,30 85,20 95,12" fill="none" stroke-width="4"/></svg><figcaption>خط: عبر الزمن</figcaption></figure>' +
      '<figure style="--i:2"><svg viewBox="0 0 100 70"><circle cx="50" cy="35" r="28" class="pie-a"/><path d="M50 35 L50 7 A28 28 0 0 1 76 45 Z" class="pie-b"/></svg><figcaption>دائري: جزء من كل</figcaption></figure></div>';
    if (t === "sheet") {
      var hl = v.hl || "", hc = hl.replace(/\d+/g, ""), hr = parseInt(hl.replace(/\D+/g, ""), 10);
      return '<div class="v-sheet"><div class="fx"><i>fx</i><span dir="ltr">' + esc(v.formula || "") + "</span></div><table><thead><tr><th></th>" + v.cols.map(function (cc) { return "<th>" + cc + "</th>"; }).join("") + "</tr></thead><tbody>" +
        v.rows.map(function (row, ri) {
          return "<tr><th>" + (ri + 1) + "</th>" + row.map(function (cell, ci) { var on = v.cols[ci] === hc && ri + 1 === hr; return "<td" + (on ? ' class="hl"' : "") + ">" + esc(cell) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
    }
    return '<div class="v-title"><b>' + esc(h) + "</b>" + (v.sub ? '<span dir="auto">' + esc(v.sub) + "</span>" : "") + "</div>";
  }

  /* ---------- مشغّل فيديو الدرس ----------
     الفيديو عرض متحرك من إنتاج المنصة: مشاهد متتابعة، مع ترجمة نصية دائمة،
     وقراءة صوتية اختيارية بصوت المتصفح العربي إن توفر. نص التعليق هو السكربت نفسه. */
  R.player = function (root, topic, ac, onEnd) {
    var scenes = topic.scenes, i = 0, playing = false, timer = null, startAt = 0, elapsedInScene = 0, voice = false;
    var dur = scenes.map(function (s) { return Math.max(6, Math.round(s.t.length * 0.085)); });
    var total = dur.reduce(function (a, b) { return a + b; }, 0);
    var synth = window.speechSynthesis, hasAr = false;
    function fmt(s) { s = Math.max(0, Math.round(s)); return ar(Math.floor(s / 60)) + ":" + ar(("0" + (s % 60)).slice(-2)); }
    root.innerHTML =
      '<div class="vplayer" style="--pv:' + ac.color + '">' +
        '<div class="stage" aria-live="off"><div class="scene"></div>' +
          '<button type="button" class="big-play" aria-label="شغّل فيديو الدرس">' + ICON.play + "</button>" +
          '<div class="brand-bug" aria-hidden="true">المتدرب</div></div>' +
        '<p class="caption" aria-live="polite"></p>' +
        '<div class="controls">' +
          '<button type="button" class="c-play" aria-label="تشغيل">' + ICON.play + "</button>" +
          '<button type="button" class="c-prev" aria-label="المشهد السابق">' + ICON.next + "</button>" +
          '<button type="button" class="c-next" aria-label="المشهد التالي">' + ICON.prev + "</button>" +
          '<div class="track" role="slider" tabindex="0" aria-label="موضع الفيديو" aria-valuemin="0" aria-valuemax="' + total + '"><div class="fill"></div>' +
            scenes.map(function (s, k) { var at = dur.slice(0, k).reduce(function (a, b) { return a + b; }, 0); return '<span class="tick" style="inset-inline-start:' + (at / total * 100) + '%"></span>'; }).join("") + "</div>" +
          '<span class="time">٠:٠٠ / ' + fmt(total) + "</span>" +
          '<button type="button" class="c-voice" aria-pressed="false" hidden>' + ICON.sound + "<span>صوت</span></button>" +
        "</div></div>";
    var stage = root.querySelector(".scene"), cap = root.querySelector(".caption"), fill = root.querySelector(".fill"), time = root.querySelector(".time");
    var bPlay = root.querySelector(".c-play"), big = root.querySelector(".big-play"), bVoice = root.querySelector(".c-voice"), track = root.querySelector(".track");
    function checkVoices() {
      if (!synth) return;
      var vs = synth.getVoices() || [];
      hasAr = vs.some(function (v) { return /^ar/i.test(v.lang); });
      bVoice.hidden = !hasAr;
    }
    if (synth) { checkVoices(); if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", checkVoices); }
    function before(k) { return dur.slice(0, k).reduce(function (a, b) { return a + b; }, 0); }
    function render() {
      var s = scenes[i];
      stage.innerHTML = '<div class="sc sc-' + ((s.v && s.v.type) || "title") + '"><h3>' + esc(s.h) + "</h3>" + vis(s.v, s.h) + "</div>";
      cap.textContent = s.t;
      paint();
    }
    function paint() {
      var at = before(i) + elapsedInScene;
      fill.style.width = (at / total * 100) + "%";
      time.textContent = fmt(at) + " / " + fmt(total);
      track.setAttribute("aria-valuenow", String(Math.round(at)));
      track.setAttribute("aria-valuetext", fmt(at));
    }
    function speak() {
      if (!voice || !synth) return;
      synth.cancel();
      var u = new SpeechSynthesisUtterance(scenes[i].t); u.lang = "ar-SA"; u.rate = 0.95;
      var v = (synth.getVoices() || []).filter(function (x) { return /^ar/i.test(x.lang); })[0]; if (v) u.voice = v;
      u.onend = function () { if (playing && voice) go(i + 1, true); };
      synth.speak(u);
    }
    function tick() {
      if (!playing) return;
      elapsedInScene = Math.min(dur[i], (Date.now() - startAt) / 1000);
      paint();
      if (!voice && elapsedInScene >= dur[i]) { go(i + 1, true); return; }
      timer = setTimeout(tick, 250);
    }
    function go(k, auto) {
      clearTimeout(timer);
      if (k >= scenes.length) { stop(); i = scenes.length - 1; elapsedInScene = dur[i]; paint(); root.querySelector(".vplayer").classList.add("ended"); if (onEnd) onEnd(); return; }
      i = Math.max(0, k); elapsedInScene = 0; startAt = Date.now(); render();
      if (playing) { speak(); tick(); }
    }
    function play() {
      if (root.querySelector(".vplayer").classList.contains("ended")) { root.querySelector(".vplayer").classList.remove("ended"); i = 0; elapsedInScene = 0; render(); }
      playing = true; startAt = Date.now() - elapsedInScene * 1000; big.hidden = true;
      bPlay.innerHTML = ICON.pause; bPlay.setAttribute("aria-label", "إيقاف مؤقت");
      speak(); tick();
    }
    function stop() {
      playing = false; clearTimeout(timer); if (synth) synth.cancel();
      bPlay.innerHTML = ICON.play; bPlay.setAttribute("aria-label", "تشغيل");
    }
    bPlay.addEventListener("click", function () { playing ? stop() : play(); });
    big.addEventListener("click", play);
    root.querySelector(".c-prev").addEventListener("click", function () { go(elapsedInScene > 2 ? i : i - 1); });
    root.querySelector(".c-next").addEventListener("click", function () { go(i + 1); });
    bVoice.addEventListener("click", function () {
      voice = !voice; bVoice.setAttribute("aria-pressed", String(voice));
      if (!voice && synth) { synth.cancel(); if (playing) { startAt = Date.now() - elapsedInScene * 1000; tick(); } }
      else if (playing) { clearTimeout(timer); speak(); }
    });
    track.addEventListener("click", function (e) {
      var r = track.getBoundingClientRect(), x = (r.right - e.clientX) / r.width, at = x * total, k = 0;
      while (k < scenes.length - 1 && before(k + 1) <= at) k++;
      go(k);
    });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(i + 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(i - 1); }
    });
    render();
    return { stop: stop };
  };

  /* ---------- لوحة السكربت ---------- */
  R.scriptPanel = function (c, u, t) {
    var emb = !!t.yt;
    var full = emb ? '<ul class="check-list">' + t.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" +
        '<p class="muted-note">ملاحظات من إعداد فريق المتدرب تساعدك أثناء المشاهدة، وليست تفريغًا لكلام المحاضر.</p>'
      : t.scenes.map(function (s) { return "<h4>" + esc(s.h) + "</h4><p>" + esc(s.t) + "</p>"; }).join("");
    return '<div class="script-wrap">' +
      '<button type="button" class="script-btn" aria-expanded="false" aria-controls="script-panel">' + ICON.notebook + "<span>" + (emb ? "ملاحظات الدرس" : "Script") + "</span><small>" + (emb ? "أهم النقاط مكتوبة" : "النص المكتوب للفيديو") + "</small></button>" +
      '<section class="script-panel" id="script-panel" hidden aria-label="' + (emb ? "ملاحظات الدرس" : "النص المكتوب للفيديو") + '">' +
        '<header><b>' + esc(t.title) + "</b><span>" + esc(c.title) + " · " + esc(u.title) + "</span></header>" +
        full +
        '<footer><a class="btn" href="' + R.scriptPdf(c.id, u.id, t.id) + '" download>تحميل ' + (emb ? "الملاحظات" : "السكربت") + ' PDF</a><a class="btn ghost" href="script.html?c=' + c.id + "&u=" + u.id + "&t=" + t.id + '" target="_blank" rel="noopener">نسخة للطباعة</a></footer>' +
      "</section></div>";
  };
  R.bindScript = function (root) {
    var b = root.querySelector(".script-btn"), p = root.querySelector(".script-panel");
    if (!b) return;
    b.addEventListener("click", function () { var open = p.hidden; p.hidden = !open; b.setAttribute("aria-expanded", String(open)); if (open) p.scrollIntoView({ behavior: R.reducedMotion() ? "auto" : "smooth", block: "nearest" }); });
  };

  /* ترتيب عشوائي لعرض الخيارات: قيمة كل خيار تبقى رقمه الأصلي، فالتصحيح لا يتغير */
  function shuffledIdx(n) {
    var a = []; for (var i = 0; i < n; i++) a.push(i);
    for (var x = n - 1; x > 0; x--) { var y = Math.floor(Math.random() * (x + 1)); var t = a[x]; a[x] = a[y]; a[y] = t; }
    return a;
  }

  /* ---------- محرّك التقييم (دورات الفيديو) ---------- */
  R.quiz = function (root, c, u, onDone) {
    var qs = u.quiz, ratio = u.final ? (D.MASTERY_RATIO || 0.8) : (D.PASS_RATIO || 2 / 3), need = R.need(qs.length, ratio);
    var st = R.getUnit(c.id, u.id);
    function form() {
      root.innerHTML =
        '<div class="rule-box"><strong>شرط النجاح:</strong> ' + ar(need) + " إجابات صحيحة من " + ar(qs.length) + (u.final ? " (معيار الإتقان ٨٠٪)" : " (ثلثا الأسئلة)") + ". يمكنك الإعادة بلا حدود." +
          (st.best !== undefined ? " أفضل نتيجة سابقة: " + ar(st.best) + " من " + ar(qs.length) + "." : "") + "</div>" +
        '<form class="vquiz" novalidate>' + qs.map(function (q, k) {
          return '<fieldset class="vq" data-k="' + k + '"><legend><b>' + ar(k + 1) + ".</b> " + esc(q.q) + "</legend>" +
            shuffledIdx(q.a.length).map(function (j) { return '<label class="opt"><input type="radio" name="q' + k + '" value="' + j + '"><span>' + esc(q.a[j]) + "</span></label>"; }).join("") +
            '<p class="q-err" hidden>اختر إجابة لهذا السؤال.</p><div class="q-fb" hidden></div></fieldset>';
        }).join("") +
        '<div class="btn-row"><button type="submit" class="btn">' + (u.final ? "سلّم التقييم النهائي" : "سلّم تقييم الوحدة") + "</button></div></form>";
      var f = root.querySelector("form");
      f.addEventListener("change", function (e) { var fs = e.target.closest(".vq"); if (fs) fs.querySelector(".q-err").hidden = true; });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var ans = qs.map(function (q, k) { var x = f.querySelector('input[name="q' + k + '"]:checked'); return x ? +x.value : null; });
        var missing = ans.map(function (a, k) { return a === null ? k : -1; }).filter(function (k) { return k >= 0; });
        if (missing.length) {
          missing.forEach(function (k) { f.querySelector('.vq[data-k="' + k + '"] .q-err').hidden = false; });
          f.querySelector('.vq[data-k="' + missing[0] + '"]').scrollIntoView({ block: "center" });
          return;
        }
        var right = ans.filter(function (a, k) { return a === qs[k].c; }).length, passed = right >= need;
        st = R.getUnit(c.id, u.id);
        R.setUnit(c.id, u.id, { last: right, best: Math.max(right, st.best || 0), attempts: (st.attempts || 0) + 1, passed: passed || st.passed === true, read: true });
        result(ans, right, passed);
      });
    }
    function result(ans, right, passed) {
      root.innerHTML =
        '<div class="quiz-result ' + (passed ? "pass" : "fail") + '" tabindex="-1"><b>' + ar(right) + " من " + ar(qs.length) + "</b><p>" +
          (passed ? (u.final ? "أحسنت! حققت معيار الإتقان واكتملت الدورة." : "أحسنت! اكتملت هذه الوحدة.") : "لم تحقق شرط النجاح بعد (" + ar(need) + " من " + ar(qs.length) + "). راجع التغذية الراجعة ثم أعد المحاولة.") + "</p></div>" +
        '<ol class="review-list">' + qs.map(function (q, k) {
          var ok = ans[k] === q.c;
          return '<li class="' + (ok ? "ok" : "bad") + '"><p><b>' + esc(q.q) + "</b></p><p>إجابتك: " + esc(q.a[ans[k]]) + (ok ? " ✓" : " ✗ — الصحيحة: " + esc(q.a[q.c])) + '</p><p class="fb">' + esc(q.fb) + "</p></li>";
        }).join("") + "</ol>" +
        '<div class="btn-row"><button type="button" class="btn ghost" id="retake">أعد التقييم</button></div>';
      root.querySelector("#retake").addEventListener("click", function () { form(); root.scrollIntoView({ block: "start" }); });
      root.querySelector(".quiz-result").focus();
      if (onDone) onDone(passed);
    }
    form();
  };


  /* ---------- النشاط التطبيقي ---------- */
  function normF(x) { return String(x || "").trim().toUpperCase().replace(/\s+/g, "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/؛|;/g, ","); }
  R.activity = function (root, c, u, onDone) {
    var a = u.activity, key = "a:" + c.id + ":" + u.id;
    function sheet() { return a.sheet ? '<div class="act-sheet">' + vis({ type: "sheet", cols: a.sheet.cols, rows: a.sheet.rows, formula: "" }) + "</div>" : ""; }
    root.innerHTML = '<p>' + esc(a.intro) + "</p>" + (a.file ? '<p><a class="btn ghost" href="' + a.file + '" download>' + ICON.read.replace("<svg", '<svg width="20" height="20"') + " تنزيل ملف التمرين (Excel)</a></p>" : "") + sheet() +
      '<form class="act-form" novalidate>' + a.tasks.map(function (t, k) {
        var body = t.type === "choice"
          ? '<div class="act-opts">' + shuffledIdx(t.options.length).map(function (j) { return '<label class="opt"><input type="radio" name="t' + k + '" value="' + j + '"><span>' + esc(t.options[j]) + "</span></label>"; }).join("") + "</div>"
          : '<input class="act-in" type="text" dir="ltr" name="t' + k + '" autocomplete="off" spellcheck="false" aria-label="إجابتك">';
        return '<fieldset class="vq act-q" data-k="' + k + '"><legend><b>' + ar(k + 1) + ".</b> " + esc(t.q) + "</legend>" + body + '<p class="q-err" hidden>أجب عن هذا البند أولًا.</p><div class="act-fb" hidden></div></fieldset>';
      }).join("") + '<div class="btn-row"><button type="submit" class="btn">تحقق من إجاباتي</button></div></form><div class="act-result" tabindex="-1"></div>';
    var f = root.querySelector("form");
    f.addEventListener("input", function (e) { var fs = e.target.closest(".act-q"); if (fs) fs.querySelector(".q-err").hidden = true; });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var right = 0, missing = false;
      a.tasks.forEach(function (t, k) {
        var fs = f.querySelector('.act-q[data-k="' + k + '"]'), fb = fs.querySelector(".act-fb"), ok;
        if (t.type === "choice") { var x = f.querySelector('input[name="t' + k + '"]:checked'); if (!x) { fs.querySelector(".q-err").hidden = false; missing = true; return; } ok = +x.value === t.c; }
        else {
          var v = normF(f.querySelector('input[name="t' + k + '"]').value);
          if (!v) { fs.querySelector(".q-err").hidden = false; missing = true; return; }
          if (t.type === "sum") {
            var m = /^=SUM\(([A-Z]+\d+):([A-Z]+\d+)\)$/.exec(v), parts;
            if (m) ok = m[1] === t.cells[0] && m[2] === t.cells[t.cells.length - 1];
            else { parts = v.replace(/^=/, "").split("+"); ok = v.charAt(0) === "=" && parts.length === t.cells.length && t.cells.every(function (cc) { return parts.indexOf(cc) !== -1; }); }
          } else ok = t.accept.some(function (acc) { return normF(acc) === v; });
        }
        if (ok) right++;
        fb.hidden = false; fb.className = "act-fb " + (ok ? "ok" : "bad"); fb.textContent = (ok ? "✓ " + t.ok : "✗ " + t.no);
      });
      if (missing) return;
      var all = right === a.tasks.length, res = root.querySelector(".act-result");
      res.className = "act-result quiz-result " + (all ? "pass" : "fail");
      res.innerHTML = "<b>" + ar(right) + " من " + ar(a.tasks.length) + "</b><p>" + (all ? "أحسنت! أنجزت النشاط التطبيقي. انتقل الآن إلى تقييم الوحدة." : "راجع الملاحظات تحت البنود الخاطئة، وعدّل إجاباتك ثم تحقق مرة أخرى.") + "</p>";
      res.focus();
      if (all) { R.set(key, 1); R.setUnit(c.id, u.id, { read: true }); if (onDone) onDone(); }
    });
  };

  /* ---------- خريطة الموقع: زر عائم في كل الصفحات ---------- */
  R.sitemapHtml = function () {
    var acs = Object.keys(D.ACADEMIES).map(function (k) {
      var list = D.COURSES.filter(function (c) { return c.academy === k; });
      return '<div class="sm-col"><h3><a href="academies.html#' + k + '">' + D.ACADEMIES[k].name + "</a></h3><ul>" + list.map(function (c) { return '<li><a href="course.html?id=' + c.id + '">' + c.title + "</a></li>"; }).join("") + "</ul></div>";
    }).join("");
    return '<div class="sm-grid"><div class="sm-col"><h3>الصفحات الرئيسة</h3><ul>' +
      [["index.html", "الرئيسة"], ["courses.html", "كل الدورات"], ["academies.html", "الأكاديميات"], ["paths.html", "المسارات"], ["review.html", "المراجعة والمراجع"], ["faq.html", "الأسئلة والملاحظات"], ["index.html#team", "فريق المشروع"], ["sitemap.html", "خريطة الموقع كاملة"]]
        .map(function (x) { return '<li><a href="' + x[0] + '">' + x[1] + "</a></li>"; }).join("") + "</ul>" +
      "<h3>المسارات</h3><ul>" + D.PATHS.map(function (p) { return '<li><a href="paths.html#' + p.id + '">' + p.title + "</a></li>"; }).join("") + "</ul></div>" + acs + "</div>";
  };
  function mountSitemap() {
    if (document.querySelector(".sm-fab") || document.body.classList.contains("no-fab")) return;
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "sm-fab"; btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-controls", "sm-dialog");
    btn.innerHTML = ICON.map + "<span>خريطة الموقع</span>";
    var dlg = document.createElement("div");
    dlg.className = "sm-dialog"; dlg.id = "sm-dialog"; dlg.hidden = true; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-labelledby", "sm-title");
    dlg.innerHTML = '<div class="sm-box"><div class="sm-head"><h2 id="sm-title">خريطة الموقع</h2><button type="button" class="sm-close" aria-label="أغلق خريطة الموقع">×</button></div>' + R.sitemapHtml() + "</div>";
    document.body.appendChild(btn); document.body.appendChild(dlg);
    function open() { dlg.hidden = false; btn.setAttribute("aria-expanded", "true"); dlg.querySelector(".sm-close").focus(); document.addEventListener("keydown", esc_); }
    function close() { dlg.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); document.removeEventListener("keydown", esc_); }
    function esc_(e) { if (e.key === "Escape") close(); }
    btn.addEventListener("click", open);
    dlg.querySelector(".sm-close").addEventListener("click", close);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    var foot = document.getElementById("footer-sitemap");
    if (foot) foot.addEventListener("click", open);
  }
  function mountTabbar() {
    if (document.querySelector(".tabbar")) return;
    var here = location.pathname.split("/").pop() || "index.html";
    var tabs = [
      ["index.html", "الرئيسة", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'],
      ["courses.html", "الدورات", ICON.video],
      ["paths.html", "المسارات", '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="6" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 18H14a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h5.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'],
      ["academies.html", "الأكاديميات", ICON.read],
      ["#map", "الخريطة", ICON.map]
    ];
    var nav = document.createElement("nav");
    nav.className = "tabbar"; nav.setAttribute("aria-label", "التنقل السريع");
    nav.innerHTML = tabs.map(function (t) {
      var cur = t[0] === here || (here === "course.html" || here === "learn.html" || here === "lesson.html") && t[0] === "courses.html";
      return t[0] === "#map" ? '<button type="button" class="tb-map">' + t[2] + "<span>" + t[1] + "</span></button>"
        : '<a href="' + t[0] + '"' + (cur ? ' aria-current="page"' : "") + ">" + t[2] + "<span>" + t[1] + "</span></a>";
    }).join("");
    document.body.appendChild(nav);
    document.body.classList.add("has-tabbar");
    nav.querySelector(".tb-map").addEventListener("click", function () { var b = document.querySelector(".sm-fab"); if (b) b.click(); });
  }
  function mountAll() { mountSitemap(); mountTabbar(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAll); else mountAll();
})();
