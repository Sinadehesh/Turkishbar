(function () {
  "use strict";

  var dataEl = document.getElementById("bar-data");
  if (!dataEl) return;
  var data = JSON.parse(dataEl.textContent);
  var lang = data.lang;
  var S = data.status;

  // ---- Opening hours, always in Turin time ----
  // data.week[0] is Monday. Each day is a list of [opensMinute, closesMinute];
  // a close above 1440 means after midnight.
  function romeNow() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Rome",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    var get = function (type) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
      return "";
    };
    var day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
    return { day: day, min: parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10) };
  }

  function fmt(min) {
    min = min % 1440;
    var h = Math.floor(min / 60);
    var m = min % 60;
    if (lang === "en") {
      var hh = h % 12 === 0 ? 12 : h % 12;
      return hh + (m ? ":" + (m < 10 ? "0" : "") + m : "") + (h < 12 ? "am" : "pm");
    }
    return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }

  function fill(tpl, vars) {
    return tpl.replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] == null ? "" : vars[k];
    });
  }

  function status() {
    var now = romeNow();
    if (now.day < 0) return null;
    var week = data.week;
    var today = week[now.day] || [];
    var yesterday = week[(now.day + 6) % 7] || [];
    var i, slot;
    for (i = 0; i < today.length; i++) {
      slot = today[i];
      if (now.min >= slot[0] && now.min < slot[1]) return { open: true, text: fill(S.open, { t: fmt(slot[1]) }) };
    }
    for (i = 0; i < yesterday.length; i++) {
      slot = yesterday[i];
      if (slot[1] > 1440 && now.min < slot[1] - 1440) return { open: true, text: fill(S.open, { t: fmt(slot[1]) }) };
    }
    for (i = 0; i < today.length; i++) {
      if (today[i][0] > now.min) return { open: false, text: fill(S.opensToday, { t: fmt(today[i][0]) }) };
    }
    for (var k = 1; k <= 7; k++) {
      var d = (now.day + k) % 7;
      var slots = week[d] || [];
      if (slots.length) {
        var t = fmt(slots[0][0]);
        if (k === 1) return { open: false, text: fill(S.opensTomorrow, { t: t }) };
        return { open: false, text: fill(S.opensDay, { t: t, day: data.dayNames[d].toLowerCase() }) };
      }
    }
    return null;
  }

  function paintStatus() {
    var s;
    try {
      s = status();
    } catch (e) {
      s = null;
    }
    var now = romeNow();
    var rows = document.querySelectorAll("[data-day]");
    for (var r = 0; r < rows.length; r++) {
      rows[r].classList.toggle("is-today", Number(rows[r].getAttribute("data-day")) === now.day);
    }
    paintStudy(s);
    if (!s) return;
    var els = document.querySelectorAll("[data-status]");
    for (var j = 0; j < els.length; j++) {
      els[j].setAttribute("data-state", s.open ? "open" : "closed");
      var label = els[j].querySelector("[data-status-text]");
      if (label) label.textContent = s.text;
    }
  }
  // ---- Study card: today's hours as a line, with a dot for "now" ----
  var tl = document.querySelector("[data-tl]");
  var studyText = document.querySelector("[data-study-text]");
  function paintStudy(s) {
    if (!tl || !data.study) return;
    var now = romeNow();
    if (now.day < 0) return;
    var today = data.week[now.day] || [];
    var yesterday = data.week[(now.day + 6) % 7] || [];
    var segs = [];
    var i;
    for (i = 0; i < yesterday.length; i++) if (yesterday[i][1] > 1440) segs.push([0, yesterday[i][1] - 1440]);
    for (i = 0; i < today.length; i++) segs.push([today[i][0], Math.min(today[i][1], 1440)]);
    var track = tl.querySelector("[data-tl-track]");
    var old = track.querySelectorAll(".tl-seg");
    for (i = 0; i < old.length; i++) old[i].remove();
    for (i = 0; i < segs.length; i++) {
      var seg = document.createElement("span");
      seg.className = "tl-seg";
      seg.style.left = (segs[i][0] / 14.4).toFixed(2) + "%";
      seg.style.width = ((segs[i][1] - segs[i][0]) / 14.4).toFixed(2) + "%";
      track.insertBefore(seg, track.firstChild);
    }
    tl.querySelector("[data-tl-now]").style.left = (now.min / 14.4).toFixed(2) + "%";
    var scale = tl.querySelector("[data-tl-scale]");
    if (!scale.childNodes.length) {
      for (var h = 0; h <= 24; h += 6) {
        var lab = document.createElement("span");
        lab.textContent = h === 24 && lang !== "en" ? "24:00" : fmt(h * 60);
        scale.appendChild(lab);
      }
    }
    tl.hidden = false;
    if (!s || !studyText) return;
    if (s.open) {
      var left = 0;
      for (i = 0; i < segs.length; i++) if (now.min >= segs[i][0] && now.min < segs[i][1]) left = segs[i][1] - now.min;
      for (i = 0; i < today.length; i++) if (now.min >= today[i][0] && now.min < today[i][1]) left = today[i][1] - now.min;
      var hh = Math.floor(left / 60);
      var mm = left % 60;
      var time = (hh ? hh + " " + data.study.h + " " : "") + mm + " min";
      studyText.textContent = fill(data.study.open, { time: time });
    } else {
      studyText.textContent = fill(data.study.closed, { status: s.text });
    }
  }

  paintStatus();
  setInterval(paintStatus, 60000);

  // ---- Header: solid once the page scrolls, menu on small screens ----
  var header = document.querySelector(".site-header");
  var menuBtn = document.querySelector(".menu-btn");
  var bar = document.querySelector(".mobile-bar");
  var hero = document.querySelector(".hero");
  function onScroll() {
    if (header) header.classList.toggle("is-solid", window.scrollY > 24);
    if (bar && hero) {
      var past = window.scrollY > hero.offsetHeight - 120;
      var nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 40;
      bar.classList.toggle("is-on", past && !nearEnd);
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenu(open) {
    if (!header || !menuBtn) return;
    header.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? data.menu.close : data.menu.open);
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      setMenu(!header.classList.contains("is-open"));
    });
    var panelLinks = document.querySelectorAll(".mobile-panel a");
    for (var p = 0; p < panelLinks.length; p++) {
      panelLinks[p].addEventListener("click", function () {
        setMenu(false);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  // ---- Hero: lights that brighten near the pointer, a ripple of light on tap, a little depth ----
  var heroEl = document.querySelector("[data-hero]");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (heroEl && !still) {
    var bulbEls = heroEl.querySelectorAll(".hero-lights .bulb");
    var spots = [];
    var measure = function () {
      var hr = heroEl.getBoundingClientRect();
      spots = [];
      for (var b = 0; b < bulbEls.length; b++) {
        var core = bulbEls[b].querySelector(".bulb-core");
        if (!core) continue;
        var r = core.getBoundingClientRect();
        spots.push({ el: bulbEls[b], x: r.left + r.width / 2 - hr.left, y: r.top + r.height / 2 - hr.top });
      }
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    var px = 0;
    var py = 0;
    var inside = false;
    var raf = 0;
    var frame = function () {
      raf = 0;
      var w = heroEl.clientWidth || 1;
      var h = heroEl.clientHeight || 1;
      heroEl.style.setProperty("--px", inside ? ((px / w) * 2 - 1).toFixed(3) : "0");
      heroEl.style.setProperty("--py", inside ? ((py / h) * 2 - 1).toFixed(3) : "0");
      for (var k = 0; k < spots.length; k++) {
        var d = Math.sqrt(Math.pow(spots[k].x - px, 2) + Math.pow(spots[k].y - py, 2));
        spots[k].el.style.setProperty("--near", inside ? Math.max(0, 1 - d / 230).toFixed(2) : "0");
      }
    };
    heroEl.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var hr = heroEl.getBoundingClientRect();
      px = e.clientX - hr.left;
      py = e.clientY - hr.top;
      inside = true;
      if (!raf) raf = requestAnimationFrame(frame);
    });
    heroEl.addEventListener("pointerleave", function () {
      inside = false;
      if (!raf) raf = requestAnimationFrame(frame);
    });
    var waveTimer = 0;
    heroEl.addEventListener("pointerdown", function (e) {
      var x = e.clientX - heroEl.getBoundingClientRect().left;
      for (var k = 0; k < spots.length; k++) {
        spots[k].el.classList.remove("is-wave");
        spots[k].el.style.setProperty("--wd", (Math.abs(spots[k].x - x) / 1100).toFixed(2) + "s");
      }
      void heroEl.offsetWidth;
      for (k = 0; k < spots.length; k++) spots[k].el.classList.add("is-wave");
      clearTimeout(waveTimer);
      waveTimer = setTimeout(function () {
        for (var j = 0; j < spots.length; j++) spots[j].el.classList.remove("is-wave");
      }, 2800);
    });
  }

  // ---- Map: only loads Google when the visitor asks for it ----
  var mapBtn = document.querySelector("[data-load-map]");
  if (mapBtn) {
    mapBtn.addEventListener("click", function () {
      var card = mapBtn.closest(".map-card");
      var frame = document.createElement("iframe");
      frame.src = mapBtn.getAttribute("data-load-map");
      frame.title = mapBtn.getAttribute("data-title") || "";
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer-when-downgrade";
      frame.allowFullscreen = true;
      card.appendChild(frame);
      var inner = card.querySelector(".map-inner");
      if (inner) inner.remove();
    });
  }

  // ---- Group message: builds a WhatsApp message the visitor sends ----
  var form = document.getElementById("group-form");
  if (form) {
    var dateInput = form.querySelector('input[type="date"]');
    if (dateInput) {
      var n = new Date();
      dateInput.min = n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2);
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var G = data.group;
      var name = form.elements.name.value.trim();
      var people = form.elements.people.value;
      var notes = form.elements.notes.value.trim();
      var when = "";
      if (form.elements.date.value) {
        var d = new Date(form.elements.date.value + "T12:00:00");
        when = fill(G.msgDate, {
          date: new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "it-IT", {
            weekday: "long",
            day: "numeric",
            month: "long",
          }).format(d),
        });
      }
      var text = fill(G.msg, { name: name, people: people.toLowerCase(), date: when });
      if (notes) text += "\n" + fill(G.msgNotes, { notes: notes });
      var url = "https://wa.me/" + data.whatsapp + "?text=" + encodeURIComponent(text);
      var win = window.open(url, "_blank", "noopener");
      if (!win) window.location.href = url;
    });
  }

  // Liquid layer behind the page. Computers with a mouse: after the page has loaded.
  // Phones and tablets: once the visitor starts scrolling. Never for visitors who
  // asked for less motion or to save data.
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var touchy = !fine && ("ontouchstart" in window || navigator.maxTouchPoints > 0);
  var saveData = navigator.connection && navigator.connection.saveData;
  if ((fine || touchy) && !still && !saveData && window.WebGL2RenderingContext) {
    var addLiquid = function () {
      var s = document.createElement("script");
      s.src = "/liquid/liquid.js";
      s.async = true;
      document.head.appendChild(s);
    };
    var whenReady = function () {
      if (fine) return setTimeout(addLiquid, 400);
      window.addEventListener("scroll", addLiquid, { once: true, passive: true });
    };
    if (document.readyState === "complete") whenReady();
    else window.addEventListener("load", whenReady, { once: true });
  }
})();
