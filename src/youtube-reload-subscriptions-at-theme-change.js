// ==UserScript==
// @name         Reload subscriptions at theme change
// @namespace    http://tampermonkey.net/
// @version      2025-06-07
// @description  Reload subscriptions at theme change
// @author       Avi
// @match        https://www.youtube.com/feed/subscriptions
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// ==/UserScript==

(function() {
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
