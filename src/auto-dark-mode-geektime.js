// ==UserScript==
// @name         Auto Dark Mode for Geektime
// @namespace    http://tampermonkey.net/
// @version      0.2
// @description  Automatically switches the theme based on your OS dark mode preference, on desktop and mobile
// @author       Avi (https://avi12.com)
// @copyright    2026 Avi (https://avi12.com)
// @license      MIT
// @match        https://www.geektime.co.il/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=geektime.co.il
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const darkQuery = matchMedia("(prefers-color-scheme: dark)");

  /**
   * Compares the OS preference with the theme this page is actually showing.
   * The saved setting in localStorage can't be trusted: it is shared by every
   * Geektime tab, so once one tab flips it, the others would think they're
   * already in sync and stay on the old theme.
   */
  function syncTheme() {
    const isPageDark = document.body.classList.contains("dark_mode");
    const isInSync = isPageDark === darkQuery.matches;
    if (isInSync) {
      return;
    }

    document.querySelector(".header__btn__switch .click-hidden")?.click();
  }

  darkQuery.addEventListener("change", syncTheme);

  // Background tabs can miss the change event, so re-check when the tab comes back
  addEventListener("focus", syncTheme);
  addEventListener("pageshow", syncTheme);
  document.addEventListener("visibilitychange", () => {
    const isVisible = document.visibilityState === "visible";
    if (isVisible) {
      syncTheme();
    }
  });

  syncTheme();
})();
