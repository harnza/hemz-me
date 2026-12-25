// Page fade transitions, shared across all pages.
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

  document.addEventListener("DOMContentLoaded", function () {
    // fade out before following an internal page link
    document.querySelectorAll("a[href]").forEach(function (a) {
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
})();
