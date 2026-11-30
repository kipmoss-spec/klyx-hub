
(function () {
  "use strict";

  const scriptUrl = document.currentScript.src;
  const siteRoot = new URL(".", scriptUrl);
  const homeUrl = new URL("index.html", siteRoot);

  const isHome =
    location.pathname === homeUrl.pathname ||
    location.pathname === siteRoot.pathname;

  const EXTERNAL_URL_KEY = "klyx_external_return_url";

  let lastBackPress = 0;

  // Remember the external page from which KLYX HUB was opened.
  // Keep it while navigating between KLYX pages.
  if (!sessionStorage.getItem(EXTERNAL_URL_KEY)) {
    try {
      const referrer = document.referrer;

      if (referrer) {
        const referrerUrl = new URL(referrer);

        if (referrerUrl.origin !== location.origin) {
          sessionStorage.setItem(
            EXTERNAL_URL_KEY,
            referrerUrl.href
          );
        }
      }
    } catch (error) {
      console.warn("Could not read the previous page.", error);
    }
  }

  // Clear flags left by the older navigation scripts.
  sessionStorage.removeItem("klyx_exit_requested");
  sessionStorage.removeItem("klyx_exit_count");
  sessionStorage.removeItem("klyx_exit_started_at");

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

  function returnToPreviousWebsite() {
    const externalUrl = sessionStorage.getItem(EXTERNAL_URL_KEY);

    if (externalUrl) {
      location.replace(externalUrl);
      return;
    }

    // Fallback when KLYX HUB was opened without an external referrer.
    history.back();
  }

  if (!isHome) {
    // Internal pages use one guard.
    history.pushState(
      { klyxNavigationGuard: "internal" },
      "",
      location.href
    );

    window.addEventListener("popstate", function () {
      location.replace(homeUrl.href);
    });

    return;
  }

  // Homepage uses two history guards.
  // The second guard lets hash navigation be backed out of
  // without triggering the exit message.
  history.pushState(
    { klyxNavigationGuard: "home-first" },
    "",
    location.href
  );

  history.pushState(
    { klyxNavigationGuard: "home-second" },
    "",
    location.href
  );

  window.addEventListener("popstate", function (event) {
    // Back from #apps or another hash entry.
    // This is normal navigation, not an exit attempt.
    if (
      event.state &&
      event.state.klyxNavigationGuard === "home-second"
    ) {
      return;
    }

    // First Back press on the homepage.
    if (
      event.state &&
      event.state.klyxNavigationGuard === "home-first"
    ) {
      const now = Date.now();

      // Second Back within two seconds.
      if (lastBackPress && now - lastBackPress <= 2000) {
        returnToPreviousWebsite();
        return;
      }

      lastBackPress = now;
      showExitMessage();

      // Restore the second guard so the next Back is detectable.
      history.pushState(
        { klyxNavigationGuard: "home-second" },
        "",
        location.href
      );

      return;
    }

    // Any unexpected same-document history change is not an exit.
    history.pushState(
      { klyxNavigationGuard: "home-second" },
      "",
      location.href
    );
  });
})();
