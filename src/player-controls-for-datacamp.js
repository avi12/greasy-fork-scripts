// ==UserScript==
// @name         Player controls for DataCamp
// @namespace    http://tampermonkey.net/
// @version      0.0
// @description  Adds keyboard shortcuts: seek to start/end, change playback speed
// @author       Avi (https://avi12.com)
// @copyright    2025 Avi (https://avi12.com)
// @license      MIT
// @match        https://projector.datacamp.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=datacamp.com
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  document.addEventListener("keydown", event => {
    const elPlaybackRateCurrent = document.querySelector(".vjs-menu-item[aria-checked=true]");
    const elVideo = document.querySelector("video");

    switch (event.code) {
      case "Home":
        elVideo.currentTime = 0;
        break;

      case "End":
        elVideo.currentTime = elVideo.duration;
        break;

      case "Comma":
        if (!event.shiftKey) {
          return;
        }

        elPlaybackRateCurrent.nextElementSibling?.click();
        elVideo.focus();
        break;

      case "Period":
        if (!event.shiftKey) {
          return;
        }

        elPlaybackRateCurrent.previousElementSibling?.click();
        elVideo.focus();
        break;
    }
  });
})();
