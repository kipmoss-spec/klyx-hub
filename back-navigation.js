(function () {
  "use strict";

  const scriptUrl = document.currentScript.src;
  const siteRoot = new URL(".", scriptUrl);
  const homeUrl = new URL("index.html", siteRoot);

  const isHome =
    window.location.pathname === homeUrl.pathname ||
    window.location.pathname === siteRoot.pathname;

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

    const startedAt = Number(
      sessionStorage.getItem(EXIT_TIME) || 0
    );

    if (
      !startedAt ||
      Date.now() - startedAt > EXIT_TIMEOUT
    ) {
      clearExit();
      return;
    }

    advancing = true;

    let count = Number(
      sessionStorage.getItem(EXIT_COUNT) || 0
    );

    count++;

    if (count > MAX_EXIT_STEPS) {
      clearExit();
      return;
    }

    sessionStorage.setItem(EXIT_COUNT, String(count));

    setTimeout(function () {
      history.back();
    }, 100);
  }

  // If an exit sequence is already running, continue it.
  if (sessionStorage.getItem(EXIT_KEY) === "yes") {
    advanceExit();
    return;
  }

  // Add a controlled history entry for Android Back.
  history.pushState(
    { klyxNavigationGuard: true },
    "",
    window.location.href
  );

  window.addEventListener("popstate", function () {

    // Continue the exit sequence without starting another one.
    if (sessionStorage.getItem(EXIT_KEY) === "yes") {
      advanceExit();
      return;
    }

    // Internal pages always return to the homepage.
    if (!isHome) {
      window.location.replace(homeUrl.href);
      return;
    }

    // Homepage: first Back displays the exit message.
    const now = Date.now();

    if (lastBackPress && now - lastBackPress <= 2000) {
      sessionStorage.setItem(EXIT_KEY, "yes");
      sessionStorage.setItem(EXIT_COUNT, "0");
      sessionStorage.setItem(EXIT_TIME, String(Date.now()));

      advanceExit();
      return;
    }

    lastBackPress = now;

    showExitMessage();

    history.pushState(
      { klyxNavigationGuard: true },
      "",
      window.location.href
    );
  });

})();
