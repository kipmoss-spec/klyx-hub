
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

  let lastBackPress = 0;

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

  function continueExit() {
    if (sessionStorage.getItem(EXIT_KEY) !== "yes") {
      return;
    }

    let count = Number(sessionStorage.getItem(EXIT_COUNT) || 0);
    count++;

    sessionStorage.setItem(EXIT_COUNT, String(count));

    if (count > 100) {
      sessionStorage.removeItem(EXIT_KEY);
      sessionStorage.removeItem(EXIT_COUNT);
      return;
    }

    setTimeout(function () {
      history.back();
    }, 80);
  }

  // Continue an exit sequence when a previous KLYX page
  // is restored from Chrome's back-forward cache.
  window.addEventListener("pageshow", function () {
    continueExit();
  });

  // If the user is already exiting, keep moving backwards.
  if (sessionStorage.getItem(EXIT_KEY) === "yes") {
    continueExit();
    return;
  }

  // Add a controlled history entry for Android Back.
  history.pushState(
    { klyxNavigationGuard: true },
    "",
    window.location.href
  );

  window.addEventListener("popstate", function () {

    // Second Back press: leave all KLYX history entries.
    if (sessionStorage.getItem(EXIT_KEY) === "yes") {
      continueExit();
      return;
    }

    // Internal pages always return to the homepage.
    if (!isHome) {
      window.location.replace(homeUrl.href);
      return;
    }

    // Homepage: first Back press displays the exit message.
    const now = Date.now();

    if (lastBackPress && now - lastBackPress <= 2000) {
      sessionStorage.setItem(EXIT_KEY, "yes");
      sessionStorage.setItem(EXIT_COUNT, "0");

      history.back();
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
    
