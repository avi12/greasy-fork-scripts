// ==UserScript==
// @name         Auto-Refresh Premium Quota for GitHub Copilot
// @namespace    http://tampermonkey.net/
// @version      2025-08-13
// @description  Automatically refreshes the premium requests quota display every 5 seconds
// @author       Avi (https://avi12.com)
// @copyright    2025 Avi (https://avi12.com)
// @license      MIT
// @match        https://github.com/settings/copilot/features
// @icon         https://www.google.com/s2/favicons?sz=64&domain=github.com
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const reloadIntervalMs = 5000;

  const elProgress = document.querySelector("#copilot_overages_progress_bar .Progress-item");
  const elPercentage = document.querySelector("#copilot-overages-usage .d-inline-flex .d-inline-flex div");

  setInterval(async () => {
    const json = await (
      await fetch("https://github.com/github-copilot/chat/entitlement", {
        headers: {
          Accept: "application/json"
        }
      })
    ).json();

    const consumed = (100 - json.quotas.remaining.premiumInteractionsPercentage).toFixed(1);
    elProgress.style.width = `${consumed}%`;
    elPercentage.textContent = `${consumed}%`;
  }, reloadIntervalMs);
})();
