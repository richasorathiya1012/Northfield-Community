/* Northfield Wellbeing Hub — "The Noticeboard"
   Shared behaviour and page scripts. Plain JavaScript, no frameworks. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var paperOf = function (cat) { return HUB.paper[cat]; };

  /* ---------- Live announcer for screen readers ---------- */
  function announce(msg) {
    var el = $("#announcer"); if (!el) return;
    el.textContent = ""; setTimeout(function () { el.textContent = msg; }, 50);
  }

  /* ---------- Display settings ---------- */
  function initDisplaySettings() {
    var html = document.documentElement;
    function applySize(s) {
      html.classList.remove("text-lg", "text-xl");
      if (s === "lg") html.classList.add("text-lg");
      if (s === "xl") html.classList.add("text-xl");
      $$("[data-text-size]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.textSize === s)); });
      store.set("hub-text", s);
    }
    function applyContrast(on) {
      html.classList.toggle("contrast", on);
      var b = $("[data-contrast]"); if (b) b.setAttribute("aria-pressed", String(on));
      store.set("hub-contrast", on ? "on" : "off");
    }
    $$("[data-text-size]").forEach(function (b) { b.addEventListener("click", function () { applySize(b.dataset.textSize); }); });
    var cb = $("[data-contrast]"); if (cb) cb.addEventListener("click", function () { applyContrast(!html.classList.contains("contrast")); });
    applySize(store.get("hub-text") || "normal"); applyContrast(store.get("hub-contrast") === "on");
  }

  /* ---------- Read aloud (Web Speech API) ---------- */
  function initReadAloud() {
    var btn = $("[data-read-aloud]");
    if (!btn) return;
    if (!("speechSynthesis" in window)) { btn.hidden = true; return; }
    btn.hidden = false;
    function stop() { window.speechSynthesis.cancel(); btn.setAttribute("aria-pressed", "false"); btn.innerHTML = 'Listen<span class="long"> to this page</span>'; }
    btn.addEventListener("click", function () {
      if (btn.getAttribute("aria-pressed") === "true") { stop(); return; }
      var main = $("#main").cloneNode(true);
      $$("[aria-hidden='true'], .visually-hidden, script, [hidden]", main).forEach(function (n) { n.remove(); });
      var text = main.innerText || main.textContent;
      var u = new SpeechSynthesisUtterance(text.replace(/\s+/g, " ").trim());
      u.lang = "en-GB"; u.rate = 0.95;
      u.onend = stop;
      window.speechSynthesis.speak(u);
      btn.setAttribute("aria-pressed", "true"); btn.textContent = "Stop";
    });
    window.addEventListener("pagehide", function () { window.speechSynthesis.cancel(); });
  }

  /* ---------- Navigation ---------- */
  function initNav() {
    var btn = $(".nav-toggle"), nav = $("#primary-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open)); nav.classList.toggle("open", !open);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { btn.setAttribute("aria-expanded", "false"); nav.classList.remove("open"); btn.focus(); }
    });
  }

  /* ---------- "Need help now?" tab ---------- */
  function initHelpNow() {
    var b = $(".help-now > button"), p = $("#help-panel");
    if (!b) return;
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open)); p.hidden = open;
      if (!open) $("h2", p).focus();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && b.getAttribute("aria-expanded") === "true") { b.setAttribute("aria-expanded", "false"); p.hidden = true; b.focus(); }
    });
  }

  /* ---------- Leave this site quickly (GOV.UK "exit this page" idea) ---------- */
  function initQuickExit() {
    var btn = $("[data-quick-exit]"); if (!btn) return;
    function leave() { try { document.body.innerHTML = ""; } catch (e) {} window.location.replace("https://www.bbc.co.uk/weather"); }
    btn.addEventListener("click", leave);
    var presses = 0, timer;
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Shift") return;
      presses++; clearTimeout(timer); timer = setTimeout(function () { presses = 0; }, 1000);
      if (presses >= 3) leave();
    });
  }

  /* ---------- My tabs (saved events and services) ---------- */
  var Tabs = {
    list: function () { try { return JSON.parse(store.get("hub-tabs") || "[]"); } catch (e) { return []; } },
    save: function (l) { store.set("hub-tabs", JSON.stringify(l)); Tabs.updateCount(); },
    has: function (id) { return Tabs.list().indexOf(id) !== -1; },
    toggle: function (id) { var l = Tabs.list(), i = l.indexOf(id); if (i === -1) l.push(id); else l.splice(i, 1); Tabs.save(l); return i === -1; },
    updateCount: function () { var n = Tabs.list().length; $$("[data-tabs-count]").forEach(function (c) { c.textContent = n; }); var lk = $(".tabs-link"); if (lk) lk.setAttribute("aria-label", "My tabs, " + n + (n === 1 ? " saved item" : " saved items")); }
  };
  function wireTearOffs(root) {
    $$("[data-tear]", root).forEach(function (b) {
      var id = b.dataset.tear;
      var sync = function () { var on = Tabs.has(id); b.setAttribute("aria-pressed", String(on)); b.querySelector(".lbl").textContent = on ? "Kept in my tabs" : "Keep this"; };
      sync();
      b.addEventListener("click", function () {
        var added = Tabs.toggle(id); sync();
        if (added && !reduceMotion) { b.classList.remove("just-torn"); void b.offsetWidth; b.classList.add("just-torn"); }
        announce(added ? "Added to My tabs." : "Removed from My tabs.");
      });
    });
  }

  /* ---------- Shared renderers ---------- */
  function badgesFor(venue) {
    var v = HUB.venueInfo[venue] || {}, out = [];
    if (v.stepFree) out.push(v.stepFree);
    if (v.loop) out.push(v.loop);
    if (v.noise) out.push(v.noise);
    return '<ul class="badges" aria-label="Access">' + out.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }
  function flyer(ev, h) {
    h = h || 3;
    var d = HUB.parseIso(ev.date), full = ev.left === 0;
    var scrawl = full ? '<p class="scrawl full">Full – ask about the waiting list</p>'
      : '<p class="scrawl">' + (ev.left <= 3 ? "Only " : "") + ev.left + (ev.left === 1 ? " place" : " places") + " left" + (/^free/i.test(ev.cost) ? ", free" : "") + "</p>";
    return '<li><article class="flyer" data-paper="' + paperOf(ev.cat) + '">' +
      '<span class="pin" aria-hidden="true"></span>' +
      '<div class="flyer-body"><p class="kind">' + esc(HUB.categories[ev.cat].short) + "</p>" +
      "<h" + h + ">" + esc(ev.title) + "</h" + h + ">" +
      "<dl><dt>When</dt><dd>" + esc(HUB.fmtDate(d)) + ", " + HUB.fmtTime(ev.start) + " to " + HUB.fmtTime(ev.end) + "</dd>" +
      "<dt>Where</dt><dd>" + esc(HUB.venues[ev.venue]) + "</dd>" +
      "<dt>Cost</dt><dd>" + esc(ev.cost) + "</dd></dl>" + scrawl + badgesFor(ev.venue) + "</div>" +
      '<div class="tab-tear">' +
        (full ? '<a href="contact.html?about=' + encodeURIComponent("the waiting list for " + ev.title) + '#message">Waiting list<span class="visually-hidden"> for ' + esc(ev.title) + "</span></a>"
              : '<a class="book" href="book.html?event=' + encodeURIComponent(ev.id) + '">Book a place<span class="visually-hidden"> on ' + esc(ev.title) + ", " + esc(HUB.fmtDate(d)) + "</span></a>") +
        '<button type="button" data-tear="ev:' + ev.id + '" aria-pressed="false"><span class="lbl">Keep this</span><span class="visually-hidden"> – ' + esc(ev.title) + ", " + esc(HUB.fmtDate(d)) + "</span></button>" +
      "</div></article></li>";
  }
  function indexCard(s, h) {
    h = h || 3;
    var bookable = /book a place/i.test(s.access), v = HUB.venueInfo[s.where] || {};
    var access = [v.stepFree, v.loop, v.toilet, v.noise, v.travel].filter(Boolean).join(". ") + ".";
    return '<article class="index-card" data-paper="' + paperOf(s.cat) + '" id="svc-' + s.id + '">' +
      "<h" + h + ">" + esc(s.name) + "</h" + h + "><p>" + esc(s.summary) + "</p>" +
      '<dl class="facts"><dt>Who it is for</dt><dd>' + esc(s.who) + "</dd><dt>When</dt><dd>" + esc(s.when) + "</dd>" +
      "<dt>Where</dt><dd>" + esc(HUB.venues[s.where]) + "</dd><dt>Cost</dt><dd>" + esc(s.cost) + "</dd>" +
      "<dt>How to join</dt><dd>" + esc(s.access) + "</dd><dt>Access</dt><dd>" + esc(access) + "</dd></dl>" +
      '<details class="first-visit"><summary>What happens on your first visit</summary><ol>' +
      HUB.firstVisitFor(s).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol></details>" +
      '<div class="btn-row" style="margin-top:.5rem">' +
      (bookable ? '<a class="btn" href="events.html?service=' + s.id + '">See dates<span class="visually-hidden"> for ' + esc(s.name) + "</span></a>" : "") +
      '<button type="button" class="btn btn-ghost" data-tear="svc:' + s.id + '" aria-pressed="false"><span class="lbl">Keep this</span><span class="visually-hidden"> – ' + esc(s.name) + "</span></button>" +
      '<a class="btn-quiet" href="contact.html?about=' + encodeURIComponent(s.name) + '#message">Ask a question<span class="visually-hidden"> about ' + esc(s.name) + "</span></a>" +
      "</div></article>";
  }
  function note(n, h) {
    h = h || 3;
    var d = HUB.parseIso(n.date), quote = n.type === "story" ? (n.body.find(function (p) { return /^“/.test(p); }) || "") : "";
    var shortQuote = quote ? quote.split("”")[0].replace("“", "") : "";
    return '<li><article class="note' + (n.type === "story" ? " story" : "") + '" id="' + n.id + '">' +
      '<span class="tape" aria-hidden="true"></span>' +
      '<p class="when">' + (n.type === "story" ? "Community story" : "News") + ', <time datetime="' + n.date + '">' + esc(HUB.fmtDate(d, { day: "numeric", month: "long", year: "numeric" })) + "</time></p>" +
      "<h" + h + ">" + esc(n.title) + "</h" + h + ">" +
      (shortQuote && n.type === "story" ? "<blockquote><p>" + esc(shortQuote) + "</p></blockquote>" : "") +
      "<p>" + esc(n.summary) + "</p>" +
      '<div class="full" id="' + n.id + '-full" hidden>' + n.body.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
      '<div class="actions"><button type="button" class="btn btn-ghost" aria-expanded="false" aria-controls="' + n.id + '-full" data-read-more><span class="lbl">Read the full ' + (n.type === "story" ? "story" : "notice") + '</span><span class="visually-hidden">: ' + esc(n.title) + "</span></button></div>" +
      "</article></li>";
  }
  function wireReadMore(root) {
    $$("[data-read-more]", root).forEach(function (b) {
      var lbl = $(".lbl", b), orig = lbl.textContent;
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") === "true";
        b.setAttribute("aria-expanded", String(!open)); document.getElementById(b.getAttribute("aria-controls")).hidden = open;
        lbl.textContent = open ? orig : "Show less";
      });
    });
  }
  function wireDrawer(root) {
    $$(".drawer-tab", root).forEach(function (t) {
      t.addEventListener("click", function () {
        var open = t.getAttribute("aria-expanded") === "true";
        t.setAttribute("aria-expanded", String(!open)); document.getElementById(t.getAttribute("aria-controls")).hidden = open;
        syncAll(root);
      });
    });
    var all = $("[data-toggle-all]");
    if (all && !all.dataset.wired) {
      all.dataset.wired = "1";
      all.addEventListener("click", function () {
        var r = $("#service-drawer"), anyClosed = $$(".drawer-tab", r).some(function (t) { return t.getAttribute("aria-expanded") === "false"; });
        $$(".drawer-tab", r).forEach(function (t) { t.setAttribute("aria-expanded", String(anyClosed)); document.getElementById(t.getAttribute("aria-controls")).hidden = !anyClosed; });
        syncAll(r);
      });
    }
    syncAll(root);
  }
  function syncAll(root) {
    var all = $("[data-toggle-all]"); if (!all) return;
    var anyClosed = $$(".drawer-tab", root).some(function (t) { return t.getAttribute("aria-expanded") === "false"; });
    all.textContent = anyClosed ? "Open all drawers" : "Close all drawers";
  }

  /* ================= HOME ================= */
  function initHome() {
    var grid = $("#need-grid");
    if (grid) {
      grid.innerHTML = HUB.needs.map(function (n) {
        return '<li><a class="need" data-paper="' + n.paper + '" href="need.html?n=' + n.id + '"><span class="pin" aria-hidden="true"></span><strong>' + esc(n.label) + '</strong><span class="sub">' + esc(n.sub) + "</span></a></li>";
      }).join("") + '<li><a class="need urgent" href="#" data-open-help><span class="pin" aria-hidden="true"></span><strong>I need help right now</strong><span class="sub">Numbers to call, day or night</span></a></li>';
      var u = $("[data-open-help]");
      u.addEventListener("click", function (e) { e.preventDefault(); var b = $(".help-now > button"); if (b.getAttribute("aria-expanded") !== "true") b.click(); });
    }
    var list = $("#home-events");
    if (list) { list.innerHTML = HUB.events.filter(function (e) { return e.left > 0; }).slice(0, 3).map(function (e) { return flyer(e, 3); }).join(""); wireTearOffs(list); }
    var st = $("#home-stories");
    if (st) { st.innerHTML = HUB.news.filter(function (n) { return n.type === "story"; }).slice(0, 3).map(function (n) { return note(n, 3); }).join(""); wireReadMore(st); }
  }

  /* ================= NEED PAGE ================= */
  function initNeed() {
    var root = $("#need-app"); if (!root) return;
    var n = HUB.needById(new URLSearchParams(location.search).get("n"));
    if (!n) { root.innerHTML = '<p class="panel">Choose what you need on the <a href="index.html">homepage</a>, or <a href="services.html">see all support</a>.</p>'; return; }
    document.title = n.label + " – Northfield Wellbeing Hub";
    $("#need-said").textContent = "“" + n.label + "”";
    $("#need-crumb").textContent = n.label;
    var svcs = n.services.map(HUB.serviceById);
    $("#need-services").innerHTML = svcs.map(function (s) { return indexCard(s, 3); }).join("");
    var evs = HUB.events.filter(function (e) { return n.services.indexOf(e.service) !== -1 && e.left > 0; }).slice(0, 6);
    $("#need-events").innerHTML = evs.length ? evs.map(function (e) { return flyer(e, 3); }).join("") : "<li><p class=\"panel\">No dates coming up. Call us and we will find something.</p></li>";
    $("#need-count").textContent = svcs.length + " kinds of support and " + evs.length + " dates coming up";
    if (n.id === "mind") $("#need-urgent").hidden = false;
    wireTearOffs(root);
  }

  /* ================= SERVICES ================= */
  function initServices() {
    var drawer = $("#service-drawer"); if (!drawer) return;
    var search = $("#service-search"), catSel = $("#service-cat"), count = $("#service-count");
    function render() {
      var q = (search.value || "").trim().toLowerCase(), cat = catSel.value, total = 0, html = "";
      Object.keys(HUB.categories).forEach(function (key) {
        if (cat !== "all" && cat !== key) return;
        var items = HUB.services.filter(function (s) {
          return s.cat === key && (!q || (s.name + " " + s.summary + " " + s.who + " " + s.keywords).toLowerCase().indexOf(q) !== -1);
        });
        if (!items.length) return;
        total += items.length;
        var open = !!q || cat !== "all";
        html += '<section class="drawer-sec"><h2><button type="button" class="drawer-tab" data-paper="' + paperOf(key) + '" aria-expanded="' + open + '" aria-controls="drawer-' + key + '" id="dt-' + key + '">' +
          '<span class="sign" aria-hidden="true"></span>' + esc(HUB.categories[key].name) +
          '<span class="count">' + items.length + (items.length === 1 ? " service" : " services") + "</span></button></h2>" +
          '<div class="drawer-panel" id="drawer-' + key + '" role="region" aria-labelledby="dt-' + key + '"' + (open ? "" : " hidden") + ">" + items.map(function (s) { return indexCard(s, 3); }).join("") + "</div></section>";
      });
      drawer.innerHTML = html || '<p class="panel" style="margin:0">Nothing matches <strong>“' + esc(q) + '”</strong>. Try another word, choose “All types”, or <a href="contact.html">ask us and we will find the right support</a>.</p>';
      count.textContent = total + (total === 1 ? " service found" : " services found");
      wireDrawer(drawer); wireTearOffs(drawer);
    }
    var params = new URLSearchParams(location.search);
    if (params.get("cat") && HUB.categories[params.get("cat")]) catSel.value = params.get("cat");
    var timer;
    search.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(render, 250); });
    catSel.addEventListener("change", render);
    $("#service-filter").addEventListener("submit", function (e) { e.preventDefault(); render(); });
    render();
  }

  /* ================= WHAT'S ON: week strip + month calendar ================= */
  function initEvents() {
    var root = $("#events-app"); if (!root) return;
    var params = new URLSearchParams(location.search), serviceFilter = params.get("service");
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var state = { cat: "all", time: "any", freeOnly: false, view: params.get("view") === "month" ? "month" : "week", selected: null, month: new Date(today.getFullYear(), today.getMonth(), 1) };
    if (serviceFilter && HUB.serviceById(serviceFilter)) {
      var svc = HUB.serviceById(serviceFilter);
      $("#service-note").innerHTML = "Showing dates for <strong>" + esc(svc.name) + '</strong>. <a href="events.html">Show everything</a>';
      $("#service-note").hidden = false;
    }
    function hour(t) { return +t.split(":")[0]; }
    function filtered() {
      return HUB.events.filter(function (e) {
        if (serviceFilter && e.service !== serviceFilter) return false;
        if (state.cat !== "all" && e.cat !== state.cat) return false;
        if (state.freeOnly && !/^free/i.test(e.cost)) return false;
        if (state.time === "morning" && hour(e.start) >= 12) return false;
        if (state.time === "afternoon" && (hour(e.start) < 12 || hour(e.start) >= 17)) return false;
        if (state.time === "evening" && hour(e.start) < 17) return false;
        return true;
      });
    }
    function firstDate() { var f = filtered(); return f.length ? f[0].date : HUB.iso(today); }

    function renderStrip() {
      var evs = filtered(), counts = {};
      evs.forEach(function (e) { counts[e.date] = (counts[e.date] || 0) + 1; });
      var html = "";
      for (var i = 0; i < 21; i++) {
        var d = new Date(today); d.setDate(today.getDate() + i);
        var iso = HUB.iso(d), n = counts[iso] || 0;
        html += '<li><button type="button" class="day-btn' + (n ? "" : " empty") + '" data-date="' + iso + '" aria-pressed="' + (state.selected === iso) + '"' + (i === 0 ? ' aria-current="date"' : "") + ">" +
          '<span class="dow">' + (i === 0 ? "Today" : i === 1 ? "Tmrw" : d.toLocaleDateString("en-GB", { weekday: "short" })) + '</span><span class="num">' + d.getDate() + '</span><span class="n">' + (n ? n + (n === 1 ? " event" : " events") : "nothing on") + "</span>" +
          '<span class="visually-hidden">, ' + esc(HUB.fmtDate(d)) + "</span></button></li>";
      }
      $("#week-strip").innerHTML = html;
      var sel = $('.day-btn[aria-pressed="true"]');
      var strip = $("#week-strip"); if (sel && strip) { var li = sel.parentNode; if (li.offsetLeft < strip.scrollLeft || li.offsetLeft + li.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = li.offsetLeft - 8; }
    }
    function renderMonth() {
      var evs = filtered(), byDate = {};
      evs.forEach(function (e) { (byDate[e.date] = byDate[e.date] || []).push(e); });
      var y = state.month.getFullYear(), m = state.month.getMonth();
      $("#cal-title").textContent = state.month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
      $("#cal-prev").disabled = (y === today.getFullYear() && m === today.getMonth());
      var last = HUB.parseIso(HUB.events[HUB.events.length - 1].date);
      $("#cal-next").disabled = (y > last.getFullYear() || (y === last.getFullYear() && m >= last.getMonth()));
      var start = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), day = 1 - start, html = "";
      for (var row = 0; row < 6 && day <= days; row++) {
        html += "<tr>";
        for (var c = 0; c < 7; c++, day++) {
          if (day < 1 || day > days) { html += "<td></td>"; continue; }
          var d = new Date(y, m, day), iso = HUB.iso(d), list = byDate[iso] || [];
          if (d < today) { html += '<td><span class="cal-day past" aria-hidden="true">' + day + '</span><span class="visually-hidden">' + esc(HUB.fmtDate(d)) + ", past</span></td>"; continue; }
          html += '<td><button type="button" class="cal-day' + (list.length ? " has-events" : "") + (iso === HUB.iso(today) ? " today" : "") + '" data-date="' + iso + '" tabindex="-1" aria-pressed="' + (state.selected === iso) + '"' + (iso === HUB.iso(today) ? ' aria-current="date"' : "") +
            ' aria-label="' + esc(HUB.fmtDate(d) + (list.length ? ", " + list.length + (list.length === 1 ? " event" : " events") : ", nothing on")) + '">' + day + "</button></td>";
        }
        html += "</tr>";
      }
      $("#cal-body").innerHTML = html;
      var btns = $$("button.cal-day", root);
      var f = btns.find(function (b) { return b.dataset.date === state.selected; }) || btns.find(function (b) { return b.classList.contains("has-events"); }) || btns[0];
      if (f) f.tabIndex = 0;
    }
    function renderDay() {
      var evs = filtered().filter(function (e) { return e.date === state.selected; });
      $("#day-title").textContent = HUB.fmtDate(HUB.parseIso(state.selected));
      $("#day-events").innerHTML = evs.length ? evs.map(function (e) { return flyer(e, 3); }).join("")
        : '<li><p class="panel" style="margin:0">Nothing on this day with these filters. Days with events have a solid border.</p></li>';
      $("#event-count").textContent = evs.length + (evs.length === 1 ? " event" : " events") + " on " + HUB.fmtDate(HUB.parseIso(state.selected));
      wireTearOffs($("#day-events"));
    }
    function renderAll() { renderStrip(); renderMonth(); renderDay(); }
    function choose(iso, focusSel) {
      state.selected = iso;
      var d = HUB.parseIso(iso); state.month = new Date(d.getFullYear(), d.getMonth(), 1);
      renderAll();
      if (focusSel) { var b = $(focusSel + '[data-date="' + iso + '"]'); if (b) b.focus(); }
    }
    $("#week-strip").addEventListener("click", function (e) { var b = e.target.closest(".day-btn"); if (b) choose(b.dataset.date, ".day-btn"); });
    $("#cal-body").addEventListener("click", function (e) { var b = e.target.closest("button.cal-day"); if (b) choose(b.dataset.date, "button.cal-day"); });
    $("#cal-body").addEventListener("keydown", function (e) {
      var b = e.target.closest("button.cal-day"); if (!b) return;
      var mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!mv) return;
      e.preventDefault();
      var d = HUB.parseIso(b.dataset.date); d.setDate(d.getDate() + mv);
      if (d < today) return;
      if (d.getMonth() !== state.month.getMonth()) { state.month = new Date(d.getFullYear(), d.getMonth(), 1); renderMonth(); }
      var t = $('button.cal-day[data-date="' + HUB.iso(d) + '"]');
      if (t) { $$("button.cal-day", root).forEach(function (x) { x.tabIndex = -1; }); t.tabIndex = 0; t.focus(); }
    });
    $("#cal-prev").addEventListener("click", function () { state.month.setMonth(state.month.getMonth() - 1); renderMonth(); });
    $("#cal-next").addEventListener("click", function () { state.month.setMonth(state.month.getMonth() + 1); renderMonth(); });
    function setView(v) {
      state.view = v;
      $$("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === v)); });
      $("#strip-view").hidden = v !== "week"; $("#month-view").hidden = v !== "month";
    }
    $$("[data-view]").forEach(function (b) { b.addEventListener("click", function () { setView(b.dataset.view); }); });
    $("#event-cat").addEventListener("change", function (e) { state.cat = e.target.value; choose(firstDate()); });
    $$("[data-time]").forEach(function (b) {
      b.addEventListener("click", function () { state.time = b.dataset.time; $$("[data-time]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); choose(firstDate()); });
    });
    $("#free-only").addEventListener("change", function (e) { state.freeOnly = e.target.checked; choose(firstDate()); });
    setView(state.view);
    choose(firstDate());
  }

  /* ================= BOOKING ================= */
  function initBooking() {
    var form = $("#booking-form"); if (!form) return;
    var steps = $$(".wizard-step", form), current = 0, evSel = $("#b-event");
    var names = ["Choose event", "Your details", "Make it easier", "Check and confirm"];
    var groups = {};
    HUB.events.filter(function (e) { return e.left > 0; }).slice(0, 60).forEach(function (e) { (groups[e.date] = groups[e.date] || []).push(e); });
    evSel.innerHTML = '<option value="">Choose an event</option>' + Object.keys(groups).map(function (d) {
      return '<optgroup label="' + esc(HUB.fmtDate(HUB.parseIso(d))) + '">' + groups[d].map(function (e) { return '<option value="' + e.id + '">' + esc(HUB.fmtTime(e.start) + " – " + e.title) + "</option>"; }).join("") + "</optgroup>";
    }).join("");
    var pre = new URLSearchParams(location.search).get("event");
    if (pre && HUB.eventById(pre) && HUB.eventById(pre).left > 0) evSel.value = pre;

    function showSummary() {
      var e = HUB.eventById(evSel.value), box = $("#event-summary");
      if (!e) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = "<p><strong>" + esc(e.title) + "</strong></p><p>" + esc(HUB.fmtDate(HUB.parseIso(e.date))) + ", " + HUB.fmtTime(e.start) + " to " + HUB.fmtTime(e.end) + "</p><p>" + esc(HUB.venues[e.venue]) + "</p><p>" + esc(e.cost) + ". " + e.left + " places left.</p>";
      var p = $("#b-places"), max = Math.min(4, e.left), cur = p.value || "1";
      p.innerHTML = ""; for (var i = 1; i <= max; i++) p.innerHTML += '<option value="' + i + '">' + i + "</option>";
      p.value = Math.min(+cur, max);
    }
    evSel.addEventListener("change", showSummary); showSummary();

    function syncWho() { $("#other-person").hidden = !$("#who-other").checked; }
    $$('input[name="who"]', form).forEach(function (r) { r.addEventListener("change", syncWho); }); syncWho();
    function syncContact() {
      var m = (form.querySelector('input[name="method"]:checked') || {}).value;
      $("#email-opt").textContent = m === "email" ? "" : " (optional)";
      $("#phone-opt").textContent = (m === "phone" || m === "text") ? "" : " (optional)";
    }
    $$('input[name="method"]', form).forEach(function (r) { r.addEventListener("change", syncContact); }); syncContact();

    function v(id) { return ($("#" + id).value || "").trim(); }
    function validate(i) {
      var errs = [];
      if (i === 0 && !v("b-event")) errs.push(["b-event", "Choose the event you want to book"]);
      if (i === 1) {
        if (!form.querySelector('input[name="who"]:checked')) errs.push(["who-me", "Choose who the booking is for"]);
        if ($("#who-other").checked && !v("b-guest")) errs.push(["b-guest", "Enter the name of the person who is coming"]);
        if (!v("b-name")) errs.push(["b-name", "Enter your full name"]);
        var m = (form.querySelector('input[name="method"]:checked') || {}).value, email = v("b-email"), phone = v("b-phone").replace(/\s/g, "");
        if (!m) errs.push(["m-email", "Choose how we should contact you"]);
        if (m === "email" && !email) errs.push(["b-email", "Enter your email address so we can send your booking"]);
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push(["b-email", "Enter an email address like name@example.com"]);
        if ((m === "phone" || m === "text") && !phone) errs.push(["b-phone", "Enter your phone number so we can contact you"]);
        if (phone && !/^(\+44|0)\d{9,10}$/.test(phone)) errs.push(["b-phone", "Enter a UK phone number, like 07700 900 123"]);
      }
      if (i === 2 && !$("#b-consent").checked) errs.push(["b-consent", "Tick the box to agree that we can keep your details for this booking"]);
      showErrors(errs); return !errs.length;
    }
    function showErrors(errs) {
      $$(".field-error", form).forEach(function (f) { f.classList.remove("field-error"); });
      $$(".error-msg", form).forEach(function (m) { m.remove(); });
      $$("[aria-invalid]", form).forEach(function (i) { i.removeAttribute("aria-invalid"); });
      var box = $("#error-summary");
      if (!errs.length) { box.hidden = true; box.innerHTML = ""; return; }
      box.innerHTML = '<h2 id="es-title">There is a problem</h2><ul>' + errs.map(function (e) { return '<li><a href="#' + e[0] + '">' + esc(e[1]) + "</a></li>"; }).join("") + "</ul>";
      box.hidden = false;
      errs.forEach(function (e) {
        var input = $("#" + e[0]), field = input.closest(".field") || input.closest("fieldset");
        field.classList.add("field-error");
        var id = e[0] + "-error";
        if (!$("#" + id)) {
          var msg = document.createElement("span"); msg.className = "error-msg"; msg.id = id;
          msg.innerHTML = '<span class="visually-hidden">Error: </span>' + esc(e[1]);
          ($(".hint", field) || $("label, legend, .label", field)).insertAdjacentElement("afterend", msg);
        }
        input.setAttribute("aria-invalid", "true");
        var d = (input.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && x.indexOf("-error") === -1; }); d.push(id);
        input.setAttribute("aria-describedby", d.join(" "));
      });
      box.focus();
      $$("a", box).forEach(function (a) { a.addEventListener("click", function (ev) { ev.preventDefault(); var t = $(a.getAttribute("href")); t.focus(); t.scrollIntoView({ block: "center" }); }); });
    }
    function go(i, focus) {
      current = i;
      steps.forEach(function (s, n) { s.hidden = n !== i; });
      $$(".steps li").forEach(function (li, n) { li.classList.toggle("done", n < i); if (n === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
      $("#step-count").textContent = "Step " + (i + 1) + " of 4: " + names[i];
      if (i === 3) buildCheck();
      if (focus !== false) { var h = $("h2", steps[i]); h.setAttribute("tabindex", "-1"); h.focus(); }
      document.title = names[i] + " – Book a place – Northfield Wellbeing Hub";
    }
    function buildCheck() {
      var e = HUB.eventById(evSel.value), m = (form.querySelector('input[name="method"]:checked') || {}).value;
      var helps = $$('input[name="needs"]:checked', form).map(function (c) { return $("label[for='" + c.id + "']").textContent; });
      if (v("b-other")) helps.push(v("b-other"));
      var rows = [
        ["Event", e.title + ", " + HUB.fmtDate(HUB.parseIso(e.date)) + " at " + HUB.fmtTime(e.start), 0],
        ["Places", $("#b-places").value, 0],
        ["Who is coming", $("#who-other").checked ? v("b-guest") + " (booked by you)" : "You", 1],
        ["Your name", v("b-name"), 1],
        ["Contact by", { email: "Email", phone: "Phone call", text: "Text message" }[m] + ": " + (m === "email" ? v("b-email") : v("b-phone")), 1],
        ["Meet at the door", $("#b-buddy").checked ? "Yes, a volunteer will meet you" : "No", 2],
        ["Other help", helps.length ? helps.join(", ") : "None", 2]
      ];
      $("#check-list").innerHTML = rows.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + '</dd><dd><button type="button" class="btn-quiet" data-goto="' + r[2] + '">Change<span class="visually-hidden"> ' + esc(r[0].toLowerCase()) + "</span></button></dd></div>"; }).join("");
      $$("[data-goto]", form).forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.goto); }); });
    }
    var dirty = false, submitted = false;
    form.addEventListener("input", function () { dirty = true; });
    window.addEventListener("beforeunload", function (e) { if (dirty && !submitted) { e.preventDefault(); e.returnValue = ""; } });
    $$("[data-next]", form).forEach(function (b) { b.addEventListener("click", function () { if (validate(current)) go(current + 1); }); });
    $$("[data-back]", form).forEach(function (b) { b.addEventListener("click", function () { showErrors([]); go(current - 1); }); });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (current !== 3) { if (validate(current)) go(current + 1); return; }
      submitted = true;
      var e = HUB.eventById(evSel.value), m = (form.querySelector('input[name="method"]:checked') || {}).value;
      var ref = "NWH-" + Math.random().toString(36).slice(2, 7).toUpperCase();
      form.hidden = true; $(".steps").hidden = true; $("#step-count").hidden = true;
      var done = $("#booking-done"); done.hidden = false;
      $("#done-ref").textContent = ref;
      $("#done-event").textContent = e.title;
      $("#done-when").textContent = HUB.fmtDate(HUB.parseIso(e.date)) + ", " + HUB.fmtTime(e.start) + " to " + HUB.fmtTime(e.end);
      $("#done-where").textContent = HUB.venues[e.venue];
      $("#done-contact").textContent = m === "email" ? "We have emailed your booking to " + v("b-email") + "." : "We will " + (m === "text" ? "text" : "call") + " you on " + v("b-phone") + " to confirm.";
      $("#done-buddy").hidden = !$("#b-buddy").checked;
      var dt = e.date.replace(/-/g, "");
      var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Northfield Hub//Prototype//EN", "BEGIN:VEVENT", "UID:" + ref + "@northfield-hub.example",
        "DTSTART:" + dt + "T" + e.start.replace(":", "") + "00", "DTEND:" + dt + "T" + e.end.replace(":", "") + "00", "SUMMARY:" + e.title,
        "LOCATION:" + HUB.venues[e.venue].replace(/,/g, "\\,"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      $("#ics-link").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      if (!Tabs.has("ev:" + e.id)) Tabs.toggle("ev:" + e.id);
      var h = $("h2", done); h.setAttribute("tabindex", "-1"); h.focus();
      document.title = "Booking confirmed – Northfield Wellbeing Hub";
    });
    go(0, false);
  }

  /* ================= MY TABS ================= */
  function initTabs() {
    var root = $("#tabs-app"); if (!root) return;
    function render() {
      var ids = Tabs.list(), items = [];
      ids.forEach(function (id) {
        var kind = id.split(":")[0], key = id.slice(kind.length + 1);
        if (kind === "ev") { var e = HUB.eventById(key); if (e) items.push({ id: id, paper: paperOf(e.cat), title: e.title, line1: HUB.fmtDate(HUB.parseIso(e.date)) + ", " + HUB.fmtTime(e.start) + " to " + HUB.fmtTime(e.end), line2: HUB.venues[e.venue], link: e.left > 0 ? "book.html?event=" + encodeURIComponent(e.id) : null, sort: e.date + e.start }); }
        if (kind === "svc") { var s = HUB.serviceById(key); if (s) items.push({ id: id, paper: paperOf(s.cat), title: s.name, line1: s.when, line2: HUB.venues[s.where] + ". " + s.access + ".", link: "services.html#svc-" + s.id, sort: "z" + s.name }); }
      });
      items.sort(function (a, b) { return a.sort.localeCompare(b.sort); });
      $("#tabs-count-text").textContent = items.length ? "You have kept " + items.length + (items.length === 1 ? " item." : " items.") : "";
      $("#print-btn").hidden = !items.length;
      $("#tab-list").innerHTML = items.length ? items.map(function (it) {
        return '<li class="tab-item" data-paper="' + it.paper + '"><div><h2>' + esc(it.title) + "</h2><p>" + esc(it.line1) + '</p><p class="muted">' + esc(it.line2) + "</p></div>" +
          '<div class="no-print btn-row" style="margin:0">' + (it.link ? '<a class="btn" href="' + it.link + '">' + (it.id.indexOf("ev:") === 0 ? "Book" : "Details") + '<span class="visually-hidden"> – ' + esc(it.title) + "</span></a>" : "") +
          '<button type="button" class="btn btn-ghost" data-remove="' + it.id + '">Remove<span class="visually-hidden"> ' + esc(it.title) + "</span></button></div></li>";
      }).join("") : '<li class="panel empty-tabs"><p><strong>Nothing kept yet.</strong></p><p style="margin:0">When you see something you like, press <strong>Keep this</strong> on its tear-off tab. It will wait for you here, even if you close the page. <a href="events.html">See what’s on</a> or <a href="services.html">find support</a>.</p></li>';
      $$("[data-remove]", root).forEach(function (b) { b.addEventListener("click", function () { Tabs.toggle(b.dataset.remove); render(); announce("Removed."); var h = $("h1"); h.setAttribute("tabindex", "-1"); h.focus(); }); });
    }
    $("#print-btn").addEventListener("click", function () { window.print(); });
    render();
  }

  /* ================= NOTICEBOARD (news) ================= */
  function initNews() {
    var grid = $("#news-grid"); if (!grid) return;
    function render(type) {
      var items = HUB.news.filter(function (n) { return type === "all" || n.type === type; });
      grid.innerHTML = items.map(function (n) { return note(n, 2); }).join("");
      $("#news-count").textContent = "Showing " + items.length + (items.length === 1 ? " note" : " notes");
      wireReadMore(grid);
    }
    $$("[data-news]").forEach(function (b) { b.addEventListener("click", function () { $$("[data-news]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); render(b.dataset.news); }); });
    var f = $("#thanks-form");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = $("#thanks-text"), field = t.closest(".field");
      $$(".error-msg", f).forEach(function (m) { m.remove(); }); field.classList.remove("field-error"); t.removeAttribute("aria-invalid");
      if (!t.value.trim()) {
        field.classList.add("field-error"); t.setAttribute("aria-invalid", "true");
        var m = document.createElement("span"); m.className = "error-msg"; m.id = "thanks-error"; m.innerHTML = '<span class="visually-hidden">Error: </span>Write your thank-you message';
        $(".hint", field).insertAdjacentElement("afterend", m); t.setAttribute("aria-describedby", "thanks-hint thanks-error"); t.focus(); return;
      }
      f.hidden = true; $("#thanks-done").hidden = false; $("#thanks-done").focus();
    });
    render("all");
  }

  /* ================= TALK TO US ================= */
  function initContact() {
    var about = new URLSearchParams(location.search).get("about");
    if (about) { $("#c-message").value = "I have a question about " + about + ": "; }
    function simpleForm(formSel, rules, doneSel, summarySel) {
      var form = $(formSel); if (!form) return;
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        $$(".field-error", form).forEach(function (f) { f.classList.remove("field-error"); });
        $$(".error-msg", form).forEach(function (m) { m.remove(); });
        $$("[aria-invalid]", form).forEach(function (i) { i.removeAttribute("aria-invalid"); });
        var errs = rules().filter(Boolean), box = $(summarySel);
        if (errs.length) {
          box.innerHTML = "<h2>There is a problem</h2><ul>" + errs.map(function (e) { return '<li><a href="#' + e[0] + '">' + esc(e[1]) + "</a></li>"; }).join("") + "</ul>";
          box.hidden = false;
          errs.forEach(function (e) {
            var input = $("#" + e[0]), field = input.closest(".field") || input.closest("fieldset");
            field.classList.add("field-error");
            var msg = document.createElement("span"); msg.className = "error-msg"; msg.id = e[0] + "-error"; msg.innerHTML = '<span class="visually-hidden">Error: </span>' + esc(e[1]);
            ($(".hint", field) || $("label, legend", field)).insertAdjacentElement("afterend", msg);
            input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", msg.id);
          });
          box.focus(); return;
        }
        box.hidden = true; form.hidden = true;
        var ok = $(doneSel); ok.hidden = false; var h = $("h3", ok); h.setAttribute("tabindex", "-1"); h.focus();
      });
    }
    simpleForm("#callback-form", function () {
      var phone = $("#cb-phone").value.replace(/\s/g, "");
      return [
        !$("#cb-name").value.trim() && ["cb-name", "Enter your first name"],
        !phone ? ["cb-phone", "Enter the number we should call"] : (!/^(\+44|0)\d{9,10}$/.test(phone) && ["cb-phone", "Enter a UK phone number, like 07700 900 123"]),
        !document.querySelector('input[name="cb-time"]:checked') && ["cbt-morning", "Choose a time for us to call"]
      ];
    }, "#callback-done", "#cb-errors");
    simpleForm("#message-form", function () {
      var email = $("#c-email").value.trim();
      return [
        !$("#c-name").value.trim() && ["c-name", "Enter your name"],
        !email ? ["c-email", "Enter your email address so we can reply"] : (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && ["c-email", "Enter an email address like name@example.com"]),
        !$("#c-message").value.trim() && ["c-message", "Write your message"]
      ];
    }, "#message-done", "#c-errors");
    $$("details.faq").forEach(function () {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDisplaySettings(); initNav(); initHelpNow(); initReadAloud(); initQuickExit(); Tabs.updateCount();
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    ({ home: initHome, need: initNeed, services: initServices, events: initEvents, book: initBooking, tabs: initTabs, news: initNews, contact: initContact }[document.body.dataset.page] || function () {})();
  });
})();
