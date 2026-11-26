// ==UserScript==
// @name         Tabular Numbers for Claude Usage
// @namespace    http://tampermonkey.net/
// @version      2026-02-27
// @description  Applies tabular-nums to usage percentage numbers for consistent alignment
// @author       Avi (https://avi12.com)
// @copyright    2026 Avi (https://avi12.com)
// @license      MIT
// @match        https://claude.ai/settings/usage
// @icon         https://www.google.com/s2/favicons?sz=64&domain=claude.ai
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const elStyle = document.createElement("style");
  elStyle.textContent = `
    #main-content > main > div > div > div > section div.w-full.flex.flex-row.gap-x-8.gap-y-3.justify-between.items-center.flex-wrap > div.flex-1.flex.items-center.gap-3 > p {
      font-variant-numeric: tabular-nums;
    }
    `;

  document.head.append(elStyle);
})();
