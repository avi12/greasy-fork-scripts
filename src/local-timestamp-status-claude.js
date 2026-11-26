// ==UserScript==
// @name         Convert to local time zone
// @namespace    http://tampermonkey.net/
// @version      2026-05-22
// @description  Make it readable
// @author       Avi
// @match        https://status.claude.com/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=claude.com
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const tickIntervalMs = 1000;

  function updateRelativeText(elDate) {
    const elTicker = elDate.querySelector(".relative-ticker");
    if (elTicker) {
      const date = new Date(parseInt(elDate.dataset.timestamp, 10));
      elTicker.textContent = getRelativeTime(date);
    }
  }

  function convertToLocalTime() {
    for (const elDate of document.querySelectorAll(".update small:not([data-timestamp])")) {
      const dateStr = elDate.textContent.replace("-", "").split("(").shift();
      const date = new Date(dateStr);
      date.setFullYear(new Date().getFullYear());

      elDate.dataset.timestamp = date.getTime();

      const absoluteTime = date.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "medium",
        hour12: false
      });

      const elRelative = document.createElement("span");
      elRelative.className = "relative-ticker";

      elDate.replaceChildren(absoluteTime, " (", elRelative, ")");
      updateRelativeText(elDate);
    }
  }

  function getRelativeTime(date) {
    const diffInSeconds = Math.round((date - new Date()) / 1000);

    const units = [
      {
        unit: "year",
        seconds: 31536000
      },
      {
        unit: "month",
        seconds: 2592000
      },
      {
        unit: "week",
        seconds: 604800
      },
      {
        unit: "day",
        seconds: 86400
      },
      {
        unit: "hour",
        seconds: 3600
      },
      {
        unit: "minute",
        seconds: 60
      },
      {
        unit: "second",
        seconds: 1
      }
    ];

    for (const { unit, seconds } of units) {
      const isFittingUnit = Math.abs(diffInSeconds) >= seconds || unit === "second";
      if (isFittingUnit) {
        const value = Math.round(diffInSeconds / seconds);
        return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(value, unit);
      }
    }
  }

  new MutationObserver(() => {
    convertToLocalTime();
  }).observe(document, {
    childList: true,
    subtree: true
  });

  setInterval(() => {
    for (const elDate of document.querySelectorAll(".update small[data-timestamp]")) {
      updateRelativeText(elDate);
    }
  }, tickIntervalMs);
})();
