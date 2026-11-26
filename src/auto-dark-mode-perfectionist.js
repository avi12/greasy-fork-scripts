// ==UserScript==
// @name         Auto Dark Mode for Perfectionist
// @namespace    http://tampermonkey.net/
// @version      0.1
// @description  Automatically switches the theme based on your OS dark mode preference
// @author       Avi (https://avi12.com)
// @copyright    2026 Avi (https://avi12.com)
// @license      MIT
// @match        https://perfectionist.dev/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=perfectionist.dev
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const darkQuery = matchMedia("(prefers-color-scheme: dark)");

  /**
   * @param {boolean} isDarkTheme
   */
  function setTheme(isDarkTheme) {
    document.documentElement.dataset.theme = isDarkTheme ? "dark" : "light";
  }

  darkQuery.addEventListener("change", event => {
    setTheme(event.matches);
  });

  setTheme(darkQuery.matches);
})();
