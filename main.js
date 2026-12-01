/* Northfield Community Wellbeing Hub – shared behaviour + page scripts.
   Vanilla JavaScript, no frameworks, so the prototype runs from a folder. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  };

  /* ---------- Display settings: text size + high contrast ---------- */
  function initDisplaySettings() {
    var html = document.documentElement;
    var size = store.get("hub-text") || "normal";
    var contrast = store.get("hub-contrast") === "on";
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
    applySize(size); applyContrast(contrast);
  }

  /* ---------- Mobile navigation (hamburger) ---------- */
  function initNav() {
    var btn = $(".nav-toggle"), nav = $("#primary-nav");
    if (!btn || !nav) return;
    function close(focusBtn) { btn.setAttribute("aria-expanded", "false"); nav.classList.remove("open"); if (focusBtn) btn.focus(); }
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open)); nav.classList.toggle("open", !open);
      if (!open) { var first = $("a", nav); if (first) first.focus(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") close(true); });
  }

  /* ---------- Accordion (WAI-ARIA disclosure pattern) ---------- */
  function wireAccordion(root) {
    $$(".acc-trigger", root).forEach(function (t) {
      t.addEventListener("click", function () {
        var open = t.getAttribute("aria-expanded") === "true";
        t.setAttribute("aria-expanded", String(!open));
        document.getElementById(t.getAttribute("aria-controls")).hidden = open;
        updateToggleAll(root);
      });
    });
    var all = $("[data-toggle-all]", root.parentNode);
    if (all) all.addEventListener("click", function () {
      var anyClosed = $$(".acc-trigger", root).some(function (t) { return t.getAttribute("aria-expanded") === "false"; });
      $$(".acc-trigger", root).forEach(function (t) {
        t.setAttribute("aria-expanded", String(anyClosed));
        document.getElementById(t.getAttribute("aria-controls")).hidden = !anyClosed;
      });
      updateToggleAll(root);
    });
    updateToggleAll(root);
  }
  function updateToggleAll(root) {
    var all = $("[data-toggle-all]", root.parentNode); if (!all) return;
    var anyClosed = $$(".acc-trigger", root).some(function (t) { return t.getAttribute("aria-expanded") === "false"; });
    all.textContent = anyClosed ? "Open all sections" : "Close all sections";
  }

  /* ---------- Shared render helpers ---------- */
  function eventCard(ev, headingLevel) {
    var d = HUB.parseIso(ev.date), h = headingLevel || 3;
    var full = ev.left === 0;
    var spaces = full ? '<span class="spaces low">Fully booked</span>'
      : '<span class="spaces' + (ev.left <= 3 ? " low" : "") + '">' + ev.left + (ev.left === 1 ? " space" : " spaces") + " left</span>";
    return '<li><article class="card">' +
      '<span class="tag" data-cat="' + ev.cat + '">' + esc(HUB.categories[ev.cat].short) + "</span>" +
      "<h" + h + ">" + esc(ev.title) + "</h" + h + ">" +
      '<ul class="meta">' +
        "<li><strong>When:</strong> " + esc(HUB.fmtDate(d)) + ", " + HUB.fmtTime(ev.start) + " to " + HUB.fmtTime(ev.end) + "</li>" +
        "<li><strong>Where:</strong> " + esc(HUB.venues[ev.venue]) + "</li>" +
        "<li><strong>Cost:</strong> " + esc(ev.cost) + "</li>" +
      "</ul>" +
      "<p>" + spaces + "</p>" +
      '<div class="card-actions">' + (full
        ? '<a class="btn btn-secondary" href="contact.html#contact-form">Join the waiting list<span class="visually-hidden"> for ' + esc(ev.title) + "</span></a>"
        : '<a class="btn btn-primary" href="book.html?event=' + encodeURIComponent(ev.id) + '">Book a place<span class="visually-hidden"> on ' + esc(ev.title) + ", " + esc(HUB.fmtDate(d)) + "</span></a>") +
      "</div></article></li>";
  }

  function storyCard(n, h) {
    h = h || 3;
    var d = HUB.parseIso(n.date);
    return '<li><article class="card" id="' + n.id + '">' +
      '<div class="card-illus" aria-hidden="true">' + illustration(n.cat) + "</div>" +
      '<span class="tag ' + n.type + '">' + (n.type === "story" ? "Community story" : "News") + "</span>" +
      "<h" + h + ">" + esc(n.title) + "</h" + h + ">" +
      '<p class="muted"><time datetime="' + n.date + '">' + esc(HUB.fmtDate(d, { day: "numeric", month: "long", year: "numeric" })) + "</time></p>" +
      "<p>" + esc(n.summary) + "</p>" +
      '<div class="story-full" id="' + n.id + '-full" hidden>' + n.body.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
      '<div class="card-actions"><button type="button" class="btn btn-secondary" aria-expanded="false" aria-controls="' + n.id + '-full" data-read-more>' +
      'Read more<span class="visually-hidden">: ' + esc(n.title) + "</span></button></div>" +
      "</article></li>";
  }

  function wireReadMore(root) {
    $$("[data-read-more]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") === "true";
        b.setAttribute("aria-expanded", String(!open));
        document.getElementById(b.getAttribute("aria-controls")).hidden = open;
        b.firstChild.textContent = open ? "Read more" : "Show less";
      });
    });
  }

  /* Simple, decorative SVG illustrations so the prototype has no external images */
  function illustration(cat) {
    var c = { mental: ["#e9e2f5", "#5b3f8c"], active: ["#e1f0dc", "#2b6a2b"], family: ["#dde9f6", "#1d5891"], older: ["#f6e8da", "#7a4517"], money: ["#f6dfe9", "#8a2c55"] }[cat] || ["#e2f0ed", "#0b5d5b"];
    return '<svg viewBox="0 0 320 110" role="presentation"><rect width="320" height="110" fill="' + c[0] + '"/>' +
      '<circle cx="250" cy="30" r="18" fill="#f6c453"/>' +
      '<path d="M0 85 Q80 55 160 80 T320 70 V110 H0Z" fill="' + c[1] + '" opacity=".35"/>' +
      '<circle cx="120" cy="58" r="10" fill="' + c[1] + '"/><rect x="111" y="70" width="18" height="28" rx="8" fill="' + c[1] + '"/>' +
      '<circle cx="155" cy="62" r="8" fill="' + c[1] + '" opacity=".8"/><rect x="148" y="72" width="14" height="24" rx="7" fill="' + c[1] + '" opacity=".8"/></svg>';
  }

  /* ================= PAGE: HOME ================= */
  function initHome() {
    var list = $("#home-events");
    if (list) {
      var upcoming = HUB.events.filter(function (e) { return e.left > 0; }).slice(0, 3);
      list.innerHTML = upcoming.map(function (e) { return eventCard(e, 3); }).join("");
    }
    var stories = $("#home-stories");
    if (stories) {
      stories.innerHTML = HUB.news.filter(function (n) { return n.type === "story"; }).slice(0, 3).map(function (n) { return storyCard(n, 3); }).join("");
      wireReadMore(stories);
    }
  }

  /* ================= PAGE: SERVICES ================= */
  function initServices() {
    var acc = $("#service-accordion"); if (!acc) return;
    var search = $("#service-search"), catSel = $("#service-cat"), count = $("#service-count");

    function serviceHtml(s) {
      var bookable = /book a place/i.test(s.access);
      return '<article class="service" data-cat="' + s.cat + '" id="svc-' + s.id + '">' +
        "<h3>" + esc(s.name) + "</h3><p>" + esc(s.summary) + "</p>" +
        "<dl><dt>Who it is for</dt><dd>" + esc(s.who) + "</dd>" +
        "<dt>When</dt><dd>" + esc(s.when) + "</dd>" +
        "<dt>Where</dt><dd>" + esc(HUB.venues[s.where]) + "</dd>" +
        "<dt>Cost</dt><dd>" + esc(s.cost) + "</dd>" +
        "<dt>How to join</dt><dd>" + esc(s.access) + "</dd></dl>" +
        '<div class="btn-row" style="margin-top:.5rem">' +
        (bookable ? '<a class="btn btn-primary" href="events.html?service=' + s.id + '">See dates and book<span class="visually-hidden"> for ' + esc(s.name) + "</span></a>" : "") +
        '<a class="btn btn-secondary" href="contact.html?about=' + encodeURIComponent(s.name) + '#contact-form">Ask a question<span class="visually-hidden"> about ' + esc(s.name) + "</span></a>" +
        "</div></article>";
    }

    function render() {
      var q = (search.value || "").trim().toLowerCase();
      var cat = catSel.value;
      var total = 0, html = "";
      Object.keys(HUB.categories).forEach(function (key) {
        if (cat !== "all" && cat !== key) return;
        var items = HUB.services.filter(function (s) {
          if (s.cat !== key) return false;
          if (!q) return true;
          return (s.name + " " + s.summary + " " + s.who + " " + s.keywords).toLowerCase().indexOf(q) !== -1;
        });
        if (!items.length) return;
        total += items.length;
        var open = !!q || cat !== "all";
        html += '<section class="acc-section">' +
          '<h2 class="acc-heading"><button type="button" class="acc-trigger" aria-expanded="' + open + '" aria-controls="panel-' + key + '" id="trigger-' + key + '">' +
          '<span class="chev" aria-hidden="true"></span>' +
          '<span class="cat-dot" style="background:var(--cat-' + key + ')" aria-hidden="true"></span>' +
          esc(HUB.categories[key].name) +
          '<span class="count">' + items.length + (items.length === 1 ? " service" : " services") + "</span></button></h2>" +
          '<div class="acc-panel" id="panel-' + key + '" role="region" aria-labelledby="trigger-' + key + '"' + (open ? "" : " hidden") + ">" +
          items.map(serviceHtml).join("") + "</div></section>";
      });
      acc.innerHTML = html || '<p class="panel">No services match <strong>“' + esc(q) + '”</strong>. Try a different word, choose “All types”, or <a href="contact.html">ask us and we will help you find the right support</a>.</p>';
      count.textContent = total + (total === 1 ? " service found" : " services found");
      wireAccordion(acc);
    }

    var params = new URLSearchParams(location.search);
    if (params.get("cat") && HUB.categories[params.get("cat")]) catSel.value = params.get("cat");
    if (params.get("q")) search.value = params.get("q");

    var timer;
    search.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(render, 250); });
    catSel.addEventListener("change", render);
    $("#service-filter").addEventListener("submit", function (e) { e.preventDefault(); render(); });
    render();
  }

  /* ================= PAGE: EVENTS (list + calendar date-picker) ================= */
  function initEvents() {
    var root = $("#events-app"); if (!root) return;
    var listView = $("#list-view"), calView = $("#cal-view"), catSel = $("#event-cat"), count = $("#event-count");
    var params = new URLSearchParams(location.search);
    var serviceFilter = params.get("service");
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    var selected = null;

    if (serviceFilter) {
      var svc = HUB.serviceById(serviceFilter);
      if (svc) {
        catSel.value = svc.cat;
        $("#service-note").innerHTML = 'Showing dates for <strong>' + esc(svc.name) + '</strong>. <a href="events.html">Show all events</a>';
        $("#service-note").hidden = false;
      }
    }

    function filtered() {
      return HUB.events.filter(function (e) {
        if (serviceFilter && e.service !== serviceFilter) return false;
        return catSel.value === "all" || e.cat === catSel.value;
      });
    }

    function renderList() {
      var evs = filtered(), groups = {}, order = [];
      evs.slice(0, 40).forEach(function (e) { if (!groups[e.date]) { groups[e.date] = []; order.push(e.date); } groups[e.date].push(e); });
      count.textContent = evs.length + (evs.length === 1 ? " event" : " events") + " in the next 10 weeks";
      $("#event-list").innerHTML = order.length ? order.map(function (d) {
        return '<section class="date-group"><h3>' + esc(HUB.fmtDate(HUB.parseIso(d))) + '</h3><ul class="card-grid three">' +
          groups[d].map(function (e) { return eventCard(e, 4); }).join("") + "</ul></section>";
      }).join("") : '<p class="panel">There are no events of this type coming up. Try “All types”.</p>';
    }

    function renderCalendar() {
      var evs = filtered(), byDate = {};
      evs.forEach(function (e) { (byDate[e.date] = byDate[e.date] || []).push(e); });
      var y = viewMonth.getFullYear(), m = viewMonth.getMonth();
      $("#cal-title").textContent = viewMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
      $("#cal-prev").disabled = (y === today.getFullYear() && m === today.getMonth());
      var lastDate = HUB.parseIso(HUB.events[HUB.events.length - 1].date);
      $("#cal-next").disabled = (y > lastDate.getFullYear() || (y === lastDate.getFullYear() && m >= lastDate.getMonth()));

      var first = new Date(y, m, 1), startOffset = (first.getDay() + 6) % 7; // Monday first
      var days = new Date(y, m + 1, 0).getDate();
      var html = "", day = 1 - startOffset;
      for (var row = 0; row < 6 && day <= days; row++) {
        html += "<tr>";
        for (var col = 0; col < 7; col++, day++) {
          if (day < 1 || day > days) { html += "<td></td>"; continue; }
          var d = new Date(y, m, day), iso = HUB.iso(d), list = byDate[iso] || [];
          var label = HUB.fmtDate(d) + (list.length ? ", " + list.length + (list.length === 1 ? " event" : " events") : ", no events");
          var cls = "cal-day" + (list.length ? " has-events" : "") + (iso === HUB.iso(today) ? " today" : "") + (d < today ? " past" : "");
          html += '<td><button type="button" class="' + cls + '" data-date="' + iso + '" tabindex="-1" aria-label="' + esc(label) + '"' +
            ' aria-selected="' + (selected === iso) + '">' + day +
            (list.length ? '<span class="dots" aria-hidden="true">' + list.slice(0, 3).map(function () { return "<i></i>"; }).join("") + "</span>" : "") +
            "</button></td>";
        }
        html += "</tr>";
      }
      $("#cal-body").innerHTML = html;
      // roving tabindex: one day in the grid is tabbable
      var btns = $$(".cal-day", calView);
      var focusable = btns.find(function (b) { return b.dataset.date === selected; }) ||
        btns.find(function (b) { return b.classList.contains("has-events") && !b.classList.contains("past"); }) || btns[0];
      if (focusable) focusable.tabIndex = 0;
      renderDay();
    }

    function renderDay() {
      var out = $("#day-events");
      if (!selected) { out.innerHTML = '<p class="muted">Choose a date in the calendar to see what is on. Dates with events are shaded.</p>'; return; }
      var evs = filtered().filter(function (e) { return e.date === selected; });
      out.innerHTML = "<h3>" + esc(HUB.fmtDate(HUB.parseIso(selected))) + "</h3>" + (evs.length
        ? '<ul class="card-grid">' + evs.map(function (e) { return eventCard(e, 4); }).join("") + "</ul>"
        : "<p>No events on this day. Try a shaded date.</p>");
    }

    $("#cal-body").addEventListener("click", function (e) {
      var b = e.target.closest(".cal-day"); if (!b) return;
      selected = b.dataset.date; renderCalendar();
      var nb = $('.cal-day[data-date="' + selected + '"]'); if (nb) nb.focus();
    });
    $("#cal-body").addEventListener("keydown", function (e) {
      var b = e.target.closest(".cal-day"); if (!b) return;
      var moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (!(e.key in moves)) return;
      e.preventDefault();
      var d = HUB.parseIso(b.dataset.date); d.setDate(d.getDate() + moves[e.key]);
      if (d.getMonth() !== viewMonth.getMonth()) {
        if (d < today && d.getMonth() < today.getMonth() && d.getFullYear() <= today.getFullYear()) return;
        viewMonth = new Date(d.getFullYear(), d.getMonth(), 1); renderCalendar();
      }
      var target = $('.cal-day[data-date="' + HUB.iso(d) + '"]');
      if (target) { $$(".cal-day").forEach(function (x) { x.tabIndex = -1; }); target.tabIndex = 0; target.focus(); }
    });
    $("#cal-prev").addEventListener("click", function () { viewMonth.setMonth(viewMonth.getMonth() - 1); renderCalendar(); });
    $("#cal-next").addEventListener("click", function () { viewMonth.setMonth(viewMonth.getMonth() + 1); renderCalendar(); });

    function setView(v) {
      $$("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === v)); });
      listView.hidden = v !== "list"; calView.hidden = v !== "calendar";
      store.set("hub-events-view", v);
    }
    $$("[data-view]").forEach(function (b) { b.addEventListener("click", function () { setView(b.dataset.view); }); });
    catSel.addEventListener("change", function () { renderList(); renderCalendar(); });

    renderList(); renderCalendar();
    setView(params.get("view") === "calendar" ? "calendar" : "list");
  }

  /* ================= PAGE: BOOKING WIZARD ================= */
  function initBooking() {
    var form = $("#booking-form"); if (!form) return;
    var steps = $$(".wizard-step", form), current = 0;
    var evSel = $("#b-event");
    var upcoming = HUB.events.filter(function (e) { return e.left > 0; }).slice(0, 60);

    // Build event options grouped by date (native <select> is the most accessible choice)
    var groups = {};
    upcoming.forEach(function (e) { (groups[e.date] = groups[e.date] || []).push(e); });
    evSel.innerHTML = '<option value="">Choose an event</option>' + Object.keys(groups).map(function (d) {
      return '<optgroup label="' + esc(HUB.fmtDate(HUB.parseIso(d))) + '">' + groups[d].map(function (e) {
        return '<option value="' + e.id + '">' + esc(HUB.fmtTime(e.start) + " – " + e.title) + "</option>";
      }).join("") + "</optgroup>";
    }).join("");

    var pre = new URLSearchParams(location.search).get("event");
    if (pre && HUB.eventById(pre) && HUB.eventById(pre).left > 0) evSel.value = pre;

    function showSummary() {
      var e = HUB.eventById(evSel.value), box = $("#event-summary");
      if (!e) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = '<p><strong>' + esc(e.title) + "</strong></p><p>" + esc(HUB.fmtDate(HUB.parseIso(e.date))) + ", " + HUB.fmtTime(e.start) + " to " + HUB.fmtTime(e.end) +
        "</p><p>" + esc(HUB.venues[e.venue]) + "</p><p>" + esc(e.cost) + " · <span class=\"spaces" + (e.left <= 3 ? " low" : "") + "\">" + e.left + " spaces left</span></p>";
      var places = $("#b-places"), max = Math.min(4, e.left), cur = places.value || "1";
      places.innerHTML = ""; for (var i = 1; i <= max; i++) places.innerHTML += '<option value="' + i + '">' + i + "</option>";
      places.value = Math.min(+cur, max);
    }
    evSel.addEventListener("change", showSummary);
    showSummary();

    // Show the right contact field for the chosen method
    function syncContact() {
      var method = (form.querySelector('input[name="method"]:checked') || {}).value;
      $("#email-field").classList.toggle("is-required", method === "email");
      $("#phone-field").classList.toggle("is-required", method === "phone" || method === "text");
      $("#email-label-opt").textContent = method === "email" ? "" : " (optional)";
      $("#phone-label-opt").textContent = (method === "phone" || method === "text") ? "" : " (optional)";
    }
    $$('input[name="method"]', form).forEach(function (r) { r.addEventListener("change", syncContact); });
    syncContact();

    function validate(stepIndex) {
      var errs = [];
      var val = function (id) { return ($("#" + id).value || "").trim(); };
      if (stepIndex === 0) {
        if (!val("b-event")) errs.push(["b-event", "Choose the event you want to book"]);
      }
      if (stepIndex === 1) {
        if (!val("b-name")) errs.push(["b-name", "Enter your full name"]);
        var method = (form.querySelector('input[name="method"]:checked') || {}).value;
        if (!method) errs.push(["m-email", "Choose how we should contact you"]);
        var email = val("b-email"), phone = val("b-phone").replace(/\s/g, "");
        if (method === "email" && !email) errs.push(["b-email", "Enter your email address so we can send your booking"]);
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push(["b-email", "Enter an email address in the right format, like name@example.com"]);
        if ((method === "phone" || method === "text") && !phone) errs.push(["b-phone", "Enter your phone number so we can contact you"]);
        if (phone && !/^(\+44|0)\d{9,10}$/.test(phone)) errs.push(["b-phone", "Enter a UK phone number, like 07700 900 123"]);
      }
      if (stepIndex === 2) {
        if (!$("#b-consent").checked) errs.push(["b-consent", "Tick the box to agree that we can store your details for this booking"]);
      }
      showErrors(errs);
      return errs.length === 0;
    }

    function showErrors(errs) {
      $$(".field-error", form).forEach(function (f) { f.classList.remove("field-error"); });
      $$(".error-msg", form).forEach(function (m) { m.remove(); });
      $$("[aria-invalid]", form).forEach(function (i) { i.removeAttribute("aria-invalid"); });
      var box = $("#error-summary");
      if (!errs.length) { box.hidden = true; box.innerHTML = ""; return; }
      box.innerHTML = '<h2 id="error-summary-title">There is a problem</h2><ul>' +
        errs.map(function (e) { return '<li><a href="#' + e[0] + '">' + esc(e[1]) + "</a></li>"; }).join("") + "</ul>";
      box.hidden = false;
      errs.forEach(function (e) {
        var input = $("#" + e[0]), field = input.closest(".field") || input.closest("fieldset");
        field.classList.add("field-error");
        var msgId = e[0] + "-error";
        if (!$("#" + msgId)) {
          var msg = document.createElement("span"); msg.className = "error-msg"; msg.id = msgId;
          msg.innerHTML = '<span class="visually-hidden">Error: </span>' + esc(e[1]);
          var anchor = $(".hint", field) || $("label, legend", field);
          anchor.insertAdjacentElement("afterend", msg);
        }
        input.setAttribute("aria-invalid", "true");
        var described = (input.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && x.indexOf("-error") === -1; });
        described.push(msgId); input.setAttribute("aria-describedby", described.join(" "));
      });
      box.focus();
      $$("a", box).forEach(function (a) {
        a.addEventListener("click", function (ev) { ev.preventDefault(); var t = $(a.getAttribute("href")); t.focus(); t.scrollIntoView({ block: "center" }); });
      });
    }

    function go(i) {
      current = i;
      steps.forEach(function (s, n) { s.hidden = n !== i; });
      $$(".steps li").forEach(function (li, n) {
        li.classList.toggle("done", n < i);
        if (n === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
      $("#step-count").textContent = "Step " + (i + 1) + " of " + steps.length;
      if (i === 3) buildCheck();
      var h = $("h2", steps[i]); h.setAttribute("tabindex", "-1"); h.focus();
      document.title = $("h2", steps[i]).textContent + " – Book a place – Northfield Wellbeing Hub";
    }

    function buildCheck() {
      var e = HUB.eventById(evSel.value);
      var method = (form.querySelector('input[name="method"]:checked') || {}).value;
      var needs = $$('input[name="needs"]:checked', form).map(function (c) { return c.parentNode.querySelector("label").textContent; });
      var other = $("#b-other").value.trim(); if (other) needs.push(other);
      var rows = [
        ["Event", e.title + " – " + HUB.fmtDate(HUB.parseIso(e.date)) + ", " + HUB.fmtTime(e.start), 0],
        ["Where", HUB.venues[e.venue], 0],
        ["Places", $("#b-places").value, 0],
        ["Name", $("#b-name").value, 1],
        ["Contact by", { email: "Email", phone: "Phone call", text: "Text message" }[method], 1],
        ["Email", $("#b-email").value || "Not given", 1],
        ["Phone", $("#b-phone").value || "Not given", 1],
        ["Support needs", needs.length ? needs.join(", ") : "None", 2]
      ];
      $("#check-list").innerHTML = rows.map(function (r) {
        return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + '</dd><dd><button type="button" class="btn-link" data-goto="' + r[2] + '">Change<span class="visually-hidden"> ' + esc(r[0].toLowerCase()) + "</span></button></dd></div>";
      }).join("");
      $$("[data-goto]", form).forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.goto); }); });
    }

    $$("[data-next]", form).forEach(function (b) { b.addEventListener("click", function () { if (validate(current)) go(current + 1); }); });
    $$("[data-back]", form).forEach(function (b) { b.addEventListener("click", function () { showErrors([]); go(current - 1); }); });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (current !== 3) { if (validate(current)) go(current + 1); return; }
      var e = HUB.eventById(evSel.value);
      var ref = "NWH-" + Math.random().toString(36).slice(2, 7).toUpperCase();
      var method = (form.querySelector('input[name="method"]:checked') || {}).value;
      var done = $("#booking-done");
      form.hidden = true; $(".steps").hidden = true; $("#step-count").hidden = true;
      done.hidden = false;
      $("#done-ref").textContent = ref;
      $("#done-event").textContent = e.title + ", " + HUB.fmtDate(HUB.parseIso(e.date)) + " at " + HUB.fmtTime(e.start);
      $("#done-where").textContent = HUB.venues[e.venue];
      $("#done-contact").textContent = method === "email" ? "We have sent a confirmation email to " + $("#b-email").value + "." :
        "We will " + (method === "text" ? "text" : "call") + " you on " + $("#b-phone").value + " to confirm.";
      // Add-to-calendar (.ics) file
      var dt = e.date.replace(/-/g, ""), ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Northfield Hub//Prototype//EN", "BEGIN:VEVENT",
        "UID:" + ref + "@northfield-hub.example", "DTSTART:" + dt + "T" + e.start.replace(":", "") + "00",
        "DTEND:" + dt + "T" + e.end.replace(":", "") + "00", "SUMMARY:" + e.title, "LOCATION:" + HUB.venues[e.venue].replace(/,/g, "\\,"),
        "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      $("#ics-link").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      var h = $("h2", done); h.setAttribute("tabindex", "-1"); h.focus();
      document.title = "Booking confirmed – Northfield Wellbeing Hub";
    });

    go(evSel.value ? 0 : 0);
    // Don't steal focus on first load
    window.scrollTo(0, 0); document.activeElement.blur();
    document.title = "Book a place – Northfield Wellbeing Hub";
  }

  /* ================= PAGE: NEWS ================= */
  function initNews() {
    var grid = $("#news-grid"); if (!grid) return;
    function render(type) {
      var items = HUB.news.filter(function (n) { return type === "all" || n.type === type; });
      grid.innerHTML = items.map(function (n) { return storyCard(n, 2); }).join("");
      $("#news-count").textContent = "Showing " + items.length + (items.length === 1 ? " item" : " items");
      wireReadMore(grid);
    }
    $$("[data-news]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-news]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        render(b.dataset.news);
      });
    });
    render("all");
  }

  /* ================= PAGE: CONTACT ================= */
  function initContact() {
    var form = $("#contact-form-el"); if (!form) return;
    var about = new URLSearchParams(location.search).get("about");
    if (about) { $("#c-topic").value = "service"; $("#c-message").value = "I have a question about " + about + ": "; }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var errs = [];
      $$(".field-error", form).forEach(function (f) { f.classList.remove("field-error"); });
      $$(".error-msg", form).forEach(function (m) { m.remove(); });
      $$("[aria-invalid]", form).forEach(function (i) { i.removeAttribute("aria-invalid"); });
      if (!$("#c-name").value.trim()) errs.push(["c-name", "Enter your name"]);
      var email = $("#c-email").value.trim(), phone = $("#c-phone").value.trim();
      if (!email && !phone) errs.push(["c-email", "Enter an email address or a phone number so we can reply"]);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push(["c-email", "Enter an email address in the right format, like name@example.com"]);
      if (!$("#c-topic").value) errs.push(["c-topic", "Choose what your message is about"]);
      if (!$("#c-message").value.trim()) errs.push(["c-message", "Enter your message"]);
      var box = $("#c-error-summary");
      if (errs.length) {
        box.innerHTML = '<h2>There is a problem</h2><ul>' + errs.map(function (e) { return '<li><a href="#' + e[0] + '">' + esc(e[1]) + "</a></li>"; }).join("") + "</ul>";
        box.hidden = false;
        errs.forEach(function (e) {
          var input = $("#" + e[0]), field = input.closest(".field");
          field.classList.add("field-error");
          var msg = document.createElement("span"); msg.className = "error-msg"; msg.id = e[0] + "-error";
          msg.innerHTML = '<span class="visually-hidden">Error: </span>' + esc(e[1]);
          ($(".hint", field) || $("label", field)).insertAdjacentElement("afterend", msg);
          input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", msg.id);
        });
        box.focus();
        return;
      }
      box.hidden = true;
      form.hidden = true;
      var ok = $("#contact-done"); ok.hidden = false;
      $("#contact-done-name").textContent = $("#c-name").value.trim().split(" ")[0];
      var h = $("h2", ok); h.setAttribute("tabindex", "-1"); h.focus();
    });
    var faq = $("#faq"); if (faq) wireAccordion(faq);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDisplaySettings(); initNav();
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    var page = document.body.dataset.page;
    ({ home: initHome, services: initServices, events: initEvents, book: initBooking, news: initNews, contact: initContact }[page] || function () {})();
  });
})();
