/* Rankholder UI layer (rh-ui.js). Small, dependency-free. Page logic is untouched. */
(function () {
  "use strict";
  var doc = document;

  /* ---- 1. Header: dropdown groups + active state ---------------------------- */
  var groups = [].slice.call(doc.querySelectorAll("header.nav .has-sub"));

  function setOpen(g, on) {
    g.classList.toggle("open", on);
    var b = g.querySelector(":scope > .nl");
    if (b) b.setAttribute("aria-expanded", String(on));
  }
  function closeAll(except) {
    groups.forEach(function (g) { if (g !== except) setOpen(g, false); });
  }

  groups.forEach(function (g) {
    var btn = g.querySelector(":scope > .nl");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var on = !g.classList.contains("open");
      closeAll(g);
      setOpen(g, on);
    });
  });
  doc.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest("header.nav .has-sub")) closeAll();
  });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAll();
  });

  // Mark the current page, and light up the group that contains it.
  (function markCurrent() {
    var cur = doc.body.getAttribute("data-nav") || "";
    if (!cur) return;
    var path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    var links = [].slice.call(doc.querySelectorAll("header.nav nav a[data-nav]"));
    // Prefer an exact file match inside dropdowns (Study Material, Syllabus, MHT-CET...),
    // otherwise fall back to the page's data-nav value.
    var hit = links.filter(function (a) {
      return (a.getAttribute("href") || "").toLowerCase() === path;
    })[0] || links.filter(function (a) { return a.getAttribute("data-nav") === cur; })[0];
    links.forEach(function (a) {
      var on = a === hit;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    groups.forEach(function (g) {
      var trigger = g.querySelector(":scope > .nl");
      if (trigger) trigger.classList.toggle("on", !!g.querySelector("a.on"));
    });
  })();

  /* ---- 2. Availability: "Coming soon" becomes a quiet state ----------------- */
  function rowState(row) {
    var v = row.querySelector(".v");
    if (!v) return;
    var live = !!(v.querySelector("ul, a, .qt, .pdfb"));
    var empty = !live && !!v.querySelector(".soonb");
    row.classList.toggle("is-live", live);
    row.classList.toggle("is-empty", empty);
  }

  function updateBox(box) {
    var rows = [].slice.call(box.querySelectorAll(".sr"));
    if (!rows.length) return;
    rows.forEach(rowState);
    var live = rows.filter(function (r) { return r.classList.contains("is-live"); }).length;
    var total = rows.length;
    var el = box.querySelector(":scope > .avail");
    if (!el) {
      el = doc.createElement("div");
      el.className = "avail";
      el.setAttribute("role", "img");
      var h = box.querySelector(":scope > h3");
      if (h && h.nextSibling) box.insertBefore(el, h.nextSibling); else box.insertBefore(el, box.firstChild);
    }
    el.setAttribute("aria-label", live + " of " + total + " sections available");
    el.innerHTML = '<span><b>' + live + '</b> of ' + total + ' live</span>' +
      '<span class="avail-bar" aria-hidden="true"><i style="--p:' + Math.round(live / total * 100) + '%"></i></span>';
  }

  var boxes = [].slice.call(doc.querySelectorAll(".sbj, .cmc"));
  boxes.forEach(function (box) {
    updateBox(box);
    // Files from the staff panel arrive after load; re-check when rows change.
    if ("MutationObserver" in window) {
      var t;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { updateBox(box); }, 60);
      }).observe(box, { childList: true, subtree: true });
    }
  });

  /* ---- 3. Whole-card "coming soon" cards (Prep, Content) -------------------- */
  [].slice.call(doc.querySelectorAll(".card")).forEach(function (card) {
    var badge = card.querySelector(":scope > .badge");
    if (!badge) return;
    card.classList.add("is-soon");
    // Optional: <button class="card" data-eta="Jan 2027"> shows an expected date.
    var eta = card.getAttribute("data-eta");
    if (eta) badge.lastChild.textContent = "Expected " + eta;
    if (card.tagName === "BUTTON") card.setAttribute("aria-disabled", "true");
  });
})();
