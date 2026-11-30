
(function () {
  "use strict";

  const scriptUrl = document.currentScript.src;
  const siteRoot = new URL(".", scriptUrl);
  const homeUrl = new URL("index.html", siteRoot);

  const isHome =
    location.pathname === homeUrl.pathname ||
    location.pathname === siteRoot.pathname;

  const EXIT_KEY = "klyx_exit_requested";
  const EXIT_COUNT = "klyx_exit_count";
  const EXIT_TIME = "klyx_exit_started_at";

  const EXIT_TIMEOUT = 12000;
  const MAX_EXIT_STEPS = 100;

  let lastBackPress = 0;
  let advancing = false;

  function clearExit() {
    sessionStorage.removeItem(EXIT_KEY);
    sessionStorage.removeItem(EXIT_COUNT);
    sessionStorage.removeItem(EXIT_TIME);
  }

  function showExitMessage() {
    let toast = document.getElementById("klyx-exit-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "klyx-exit-toast";

      Object.assign(toast.style, {
        position: "fixed",
        bottom: "30px",
        left: "50%",
        transform: "translateX(-50%)",
        background: "#121915",
        color: "#f4f4ed",
        border: "1px solid #d4af37",
        padding: "13px 20px",
        borderRadius: "10px",
        fontSize: "14px",
        textAlign: "center",
        zIndex: "999999",
        width: "max-content",
        maxWidth: "90%",
        boxShadow: "0 5px 20px rgba(0,0,0,.4)"
      });

      document.body.appendChild(toast);
    }

    toast.textContent = "Press back again to exit KLYX HUB.";

    clearTimeout(toast.hideTimer);
    toast.hideTimer = setTimeout(function () {
      toast.remove();
    }, 2200);
  }

  function advanceExit() {
    if (advancing) return;

    const started = Number(sessionStorage.getItem(EXIT_TIME) || 0);

    if (!started || Date.now() - started > EXIT_TIMEOUT) {
      clearExit();
      return;
    }

    let count = Number(sessionStorage.getItem(EXIT_COUNT) || 0);
    count++;

    if (count > MAX_EXIT_STEPS) {
      clearExit();
      return;
    }

    sessionStorage.setItem(EXIT_COUNT, String(count));
    advancing = true;

    setTimeout(function () {
      history.back();
    }, 100);
  }

  // Continue an active exit sequence.
  if (sessionStorage.getItem(EXIT_KEY) === "yes") {
    advanceExit();
    return;
  }

  // Install the Back guard.
  history.pushState(
    { klyxNavigationGuard: true },
    "",
    location.href
  );

  window.addEventListener("popstate", function (event) {

    // An active exit sequence must keep moving backwards.
    if (sessionStorage.getItem(EXIT_KEY) === "yes") {
      advanceExit();
      return;
    }

    // Internal pages return directly to the homepage.
    if (!isHome) {
      location.replace(homeUrl.href);
      return;
    }

    // Ignore navigation caused by hash changes such as #apps.
    if (location.hash) {
      history.pushState(
        { klyxNavigationGuard: true },
        "",
        location.href
      );
      return;
    }

    const now = Date.now();

    if (lastBackPress && now - lastBackPress <= 2000) {
      sessionStorage.setItem(EXIT_KEY, "yes");
      sessionStorage.setItem(EXIT_COUNT, "0");
      sessionStorage.setItem(EXIT_TIME, String(now));
      advanceExit();
      return;
    }

    lastBackPress = now;
    showExitMessage();

    history.pushState(
      { klyxNavigationGuard: true },
      "",
      location.href
    );
  });

})();
