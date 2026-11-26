// ==UserScript==
// @name         Auto Dark Mode for Google Keep
// @namespace    http://tampermonkey.net/
// @version      2026-03-22
// @description  Automatically switches the theme based on your OS dark mode preference
// @author       Avi (https://avi12.com)
// @copyright    2026 Avi (https://avi12.com)
// @license      MIT
// @match        https://keep.google.com/
// @icon         https://www.gstatic.com/images/branding/product/1x/keep_2020q4_48dp.png
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const systemDarkModeQuery = matchMedia("(prefers-color-scheme: dark)");

  /**
   * @returns {string}
   */
  function getCurrentAppTheme() {
    const themeStylesheets = Array.from(document.querySelectorAll("link[href*='am=AAAY']"));
    if (themeStylesheets.length === 0) {
      return "light";
    }

    const activeStylesheet = themeStylesheets[themeStylesheets.length - 1];
    return activeStylesheet.href.includes("AAAYBA") ? "dark" : "light";
  }

  function isThemeAlreadySet(targetTheme) {
    return getCurrentAppTheme() === targetTheme;
  }

  function simulateMouseClick(element) {
    const mouseEventOptions = { bubbles: true };
    element.dispatchEvent(new MouseEvent("mousedown", mouseEventOptions));
    element.dispatchEvent(new MouseEvent("mouseup", mouseEventOptions));
  }

  function restoreUserFocus(elementToFocus) {
    if (elementToFocus) {
      elementToFocus.focus();
    }
  }

  /**
   * @returns {HTMLDivElement}
   */
  function getThemeToggleItem() {
    return document.querySelector("[role=menuitem][aria-hidden=false]");
  }

  function waitForThemeToggleItem({ targetContainer, observerOptions }) {
    return new Promise(resolve => {
      const initialCheck = getThemeToggleItem();
      if (initialCheck) {
        return resolve(initialCheck);
      }

      new MutationObserver((_, observerInstance) => {
        const elThemeToggleItem = getThemeToggleItem();
        if (elThemeToggleItem) {
          observerInstance.disconnect();
          resolve(elThemeToggleItem);
        }
      }).observe(targetContainer, observerOptions);
    });
  }

  async function openMenuAndToggleTheme({ elSettings, activeElement }) {
    const elMenu = document.querySelector("[aria-haspopup][aria-hidden]");

    simulateMouseClick(elSettings);

    const targetContainer = elMenu || document;
    const observerOptions = elMenu
      ? {
          attributes: true,
          attributeFilter: ["aria-hidden"]
        }
      : {
          childList: true,
          subtree: true
        };

    const themeToggleItem = await waitForThemeToggleItem({
      targetContainer,
      observerOptions
    });

    simulateMouseClick(themeToggleItem);
    restoreUserFocus(activeElement);
  }

  async function syncAppThemeWithSystemTheme(targetTheme) {
    if (isThemeAlreadySet(targetTheme)) {
      return;
    }

    const elSettings = document.querySelector("[aria-label=Settings]");
    if (!elSettings) {
      return;
    }

    await openMenuAndToggleTheme({
      elSettings,
      activeElement: document.activeElement
    });
  }

  function handleSystemThemeChange(mediaQueryEvent) {
    const targetTheme = mediaQueryEvent.matches ? "dark" : "light";
    syncAppThemeWithSystemTheme(targetTheme);
  }

  const initialTheme = systemDarkModeQuery.matches ? "dark" : "light";
  syncAppThemeWithSystemTheme(initialTheme);

  systemDarkModeQuery.addEventListener("change", handleSystemThemeChange);
})();
