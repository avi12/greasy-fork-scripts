// ==UserScript==
// @name         Auto Dark Mode for Twitch
// @namespace    http://tampermonkey.net/
// @version      0.4
// @description  Automatically switches the theme based on your OS dark mode preference
// @author       Avi (https://avi12.com)
// @copyright    2025 Avi (https://avi12.com)
// @license      MIT
// @match        https://www.twitch.tv/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=twitch.tv
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  /**
   * @returns {HTMLButtonElement}
   */
  function getElButtonProfile() {
    return document.querySelector("button[data-a-target=user-menu-toggle]");
  }
  const observerOptions = {
    childList: true,
    subtree: true
  };

  function setTheme() {
    const { activeElement } = document;
    const elButtonProfile = getElButtonProfile();
    new MutationObserver((_, observer) => {
      const elDarkToggle = document.querySelector(
        "[data-test-selector=user-menu-dropdown__main-menu] input[type=checkbox]"
      );
      if (!elDarkToggle) {
        return;
      }

      observer.disconnect();
      elDarkToggle.click();
      elButtonProfile.click();
      activeElement.focus();
    }).observe(document, observerOptions);
    elButtonProfile.click();
  }

  const darkQuery = matchMedia("(prefers-color-scheme: dark)");
  new MutationObserver((_, observer) => {
    if (!getElButtonProfile()) {
      return;
    }

    const themeNew = darkQuery.matches ? "dark" : "light";
    const themeCurrent = document.documentElement.classList.value.match(/tw-root--theme-(dark|light)/)[1];
    const isChangeTheme = themeNew !== themeCurrent;
    observer.disconnect();

    if (!isChangeTheme) {
      return;
    }

    setTheme();
  }).observe(document, observerOptions);

  darkQuery.addEventListener("change", setTheme);
})();
