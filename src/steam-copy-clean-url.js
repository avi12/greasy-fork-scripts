// ==UserScript==
// @name         Steam: Copy clean URL
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Right-click a Steam page → Tampermonkey → "Steam: Copy clean URL" copies the URL trimmed to the app/sub/bundle id.
// @author       Avi (https://avi12.com)
// @copyright    2026 Avi (https://avi12.com)
// @license      MIT
// @match        https://store.steampowered.com/*
// @match        https://steamcommunity.com/*
// @run-at       context-menu
// @grant        GM_setClipboard
// @grant        GM_notification
// @icon         https://www.google.com/s2/favicons?sz=64&domain=steampowered.com
// @noframes
// ==/UserScript==

// `@run-at context-menu` makes Tampermonkey list this script in the page's
// right-click menu (Chromium browsers) and run it only when that item is clicked.
(function () {
  "use strict";

  const notificationTimeoutMs = 3000;

  // e.g. https://store.steampowered.com/app/440/Team_Fortress_2/?snr=1_7_7_230_150_1
  //   -> https://store.steampowered.com/app/440
  const idPath = /^\/(app|sub|bundle)\/(\d+)/;

  const match = location.pathname.match(idPath);
  if (!match) {
    GM_notification({
      title: "Steam: Copy clean URL",
      text: "No app / sub / bundle id in this URL.",
      timeout: notificationTimeoutMs
    });
    return;
  }

  const [, kind, id] = match;
  GM_setClipboard(`${location.origin}/${kind}/${id}`, "text");
})();
