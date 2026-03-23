// ==UserScript==
// @name         Auto Dark Mode for Geektime
// @namespace    http://tampermonkey.net/
// @version      0.1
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

  const elThemeMenuToggle = document.querySelector(".click-hidden[title*='דארק מוד']");

  /**
   * @param {boolean} isOsDark
   * @returns {boolean}
   */
  function isChangeTheme(isOsDark) {
    const userSettings = JSON.parse(localStorage.getItem("userSettings") || "{}");
    const isUserDark = userSettings.style === "dark";
    return isUserDark !== isOsDark;
  }

  darkQuery.addEventListener("change", e => {
    if (isChangeTheme(e.matches) && elThemeMenuToggle) {
      elThemeMenuToggle.click();
    }
  });

  if (isChangeTheme(darkQuery.matches)) {
    elThemeMenuToggle.click();
  }
})();
