// Page fade transitions + image lightbox, shared across all pages.
// The single-key nav shortcuts were removed; Escape still closes a picture.
(function () {
  // fade the page out, then run the navigation action
  function fadeThen(action) {
    document.body.classList.add("leaving");
    let done = false;
    const finish = function () {
      if (done) return;
      done = true;
      action();
    };
    document.body.addEventListener("transitionend", finish, { once: true });
    setTimeout(finish, 400); // fallback if transitionend doesn't fire
  }
  function go(url) {
    fadeThen(function () { window.location.href = url; });
  }

  // reset fade state on arrival (covers back/forward cache restores)
  window.addEventListener("pageshow", function () {
    document.body.classList.remove("leaving");
  });

  // ---- lightbox helpers (only active on pages that have #lightbox) ----
  function box() {
    return document.getElementById("lightbox");
  }
  function lightboxOpen(tile) {
    const lb = box();
    if (!lb) return false;
    const full = tile.getAttribute("data-full");
    if (!full) return false;
    const label = tile.querySelector(".label");
    const phrase = tile.querySelector(".phrase");
    lb.querySelector("img").src = full;
    lb.querySelector(".lb-title").textContent = label ? label.textContent : "";
    lb.querySelector(".lb-phrase").textContent = phrase ? phrase.textContent : "";
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    return true;
  }
  function lightboxClose() {
    const lb = box();
    if (!lb) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
  }
  function lightboxIsOpen() {
    const lb = box();
    return !!(lb && lb.classList.contains("open"));
  }

  document.addEventListener("DOMContentLoaded", function () {
    // clicking a tile opens the picture instead of navigating
    document.querySelectorAll(".thing[data-full]").forEach(function (tile) {
      tile.addEventListener("click", function (e) {
        if (lightboxOpen(tile)) e.preventDefault();
      });
    });
    // clicking the dark backdrop closes it
    const lb = box();
    if (lb) lb.addEventListener("click", lightboxClose);

    // fade out before following an internal page link
    document.querySelectorAll("a[href]").forEach(function (a) {
      if (a.hasAttribute("data-full")) return;          // tiles open the lightbox
      if (a.target === "_blank") return;                // new-tab links
      const href = a.getAttribute("href");
      if (!href || /^(mailto:|https?:|#)/i.test(href)) return; // external / mail / anchors
      a.addEventListener("click", function (e) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        go(href);
      });
    });
  });

  // Escape closes an open picture; no other key is bound.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightboxIsOpen()) lightboxClose();
  });
})();
