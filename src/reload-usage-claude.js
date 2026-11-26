// ==UserScript==
// @name         Auto-Reload Usage for Claude
// @namespace    http://tampermonkey.net/
// @version      2026-03-03
// @description  Automatically reloads the premium usage stats every 5 seconds
// @author       Avi (https://avi12.com)
// @copyright    2026 Avi (https://avi12.com)
// @license      MIT
// @match        https://claude.ai/settings/usage
// @icon         https://www.google.com/s2/favicons?sz=64&domain=claude.ai
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const reloadIntervalMs = 5000;

  new MutationObserver((_, observer) => {
    const elReloadUsage = document.querySelector("[aria-label*=Refresh]");
    if (!elReloadUsage) {
      return;
    }

    observer.disconnect();
    setInterval(() => {
      elReloadUsage.click();
    }, reloadIntervalMs);
  }).observe(document, {
    childList: true,
    subtree: true
  });
})();
