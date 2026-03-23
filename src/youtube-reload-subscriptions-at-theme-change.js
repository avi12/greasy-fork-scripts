// ==UserScript==
// @name         Auto-Reload Subscriptions at Theme Change for YouTube
// @namespace    http://tampermonkey.net/
// @version      2025-06-07
// @description  Reloads the subscriptions feed when the OS theme changes to fix color issues
// @author       Avi (https://avi12.com)
// @copyright    2025 Avi (https://avi12.com)
// @license      MIT
// @match        https://www.youtube.com/feed/subscriptions
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const darkQuery = matchMedia("(prefers-color-scheme: dark)");
  darkQuery.addEventListener("change", ({ matches }) => {
    const elAShort = document.querySelector(".shortsLockupViewModelHostOutsideMetadataEndpoint");
    const style = getComputedStyle(elAShort);
    const isDark = matches;
    if (!isDark && style.color === "rgb(241, 241, 241)") {
      location.reload();
    } else if (isDark && style.color === "rgb(15, 15, 15)") {
      location.reload();
    }
  });
})();
