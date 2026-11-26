// ==UserScript==
// @name         Player controls for NVIDIA GTC
// @namespace    http://tampermonkey.net/
// @version      0.0
// @description  Adds keyboard shortcuts for play/pause, seeking, muting, and playback speed
// @author       Avi (https://avi12.com)
// @copyright    2025 Avi (https://avi12.com)
// @license      MIT
// @match        https://register.nvidia.com/flow/nvidia/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=nvidia.com
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const digitKeyCount = 10;

  const observerOptions = {
    childList: true,
    subtree: true
  };

  let elVideo;
  new MutationObserver((_, observer) => {
    elVideo = document.querySelector("video");

    if (!elVideo) {
      return;
    }

    observer.disconnect();

    const elInitialMute = document.querySelector(".playkit-unmute-button");
    if (elInitialMute) {
      elInitialMute.click();
    }
  }).observe(document, observerOptions);

  document.addEventListener("keydown", async event => {
    if (!elVideo) {
      return;
    }

    switch (event.code) {
      // Pause/play
      case "KeyK":
      case "Space":
        event.preventDefault();

        if (elVideo.paused) {
          await elVideo.play();
        } else {
          await elVideo.pause();
        }

        break;

      // Seek backward/forward
      case "KeyJ":
      case "KeyL":
      case "ArrowLeft":
      case "ArrowRight":
        {
          if (document.activeElement.matches(["input", "textarea"])) {
            return;
          }

          const keyToSeekMapper = {
            KeyJ: 10,
            KeyL: 10,
            ArrowLeft: 5,
            ArrowRight: 5
          };

          const secondsToSeek = keyToSeekMapper[event.code];

          const isBackward = /KeyJ|ArrowLeft/.test(event.code);
          if (isBackward) {
            elVideo.currentTime = Math.max(0, elVideo.currentTime - secondsToSeek);
          } else {
            elVideo.currentTime = Math.min(elVideo.duration, elVideo.currentTime + secondsToSeek);
          }
        }
        break;

      // Mute/unmute
      case "KeyM":
        {
          const elMute = document.querySelector(".playkit-volume-control");
          elMute.click();
        }
        break;

      // Playback speed
      case "Comma":
      case "Period":
        {
          if (!event.shiftKey) {
            return;
          }

          const elSettingsButtonContainer = document.querySelector(".playkit-control-settings");
          const elSettingsButton = elSettingsButtonContainer.querySelector("button");

          new MutationObserver((_, observer) => {
            observer.disconnect();

            const elSpeedSetting = document.querySelector("[aria-labelledby*=speedActive]");

            new MutationObserver((_, observer) => {
              observer.disconnect();
              const elSpeedCurrent = elSpeedSetting.querySelector("[role=menuitemradio][aria-checked=true]");
              const keyToElementMapper = {
                Comma: "previousElementSibling",
                Period: "nextElementSibling"
              };
              const elSpeedToChangeTo = elSpeedCurrent[keyToElementMapper[event.code]];
              if (elSpeedToChangeTo) {
                elSpeedToChangeTo.click();
              } else {
                elSpeedCurrent.click();
              }

              elVideo.click();
            }).observe(elSpeedSetting, observerOptions);
            elSpeedSetting.click();
          }).observe(elSettingsButtonContainer, observerOptions);

          elSettingsButton.click();
        }
        break;

      // Seek to start/end
      case "Home":
      case "End":
        {
          const keyToSeekMapper = {
            Home: 0,
            End: elVideo.duration
          };
          elVideo.currentTime = keyToSeekMapper[event.code];
        }
        break;

      // Seek to percentage
      default:
        const isDigitKey = !isNaN(event.key) && !event.ctrlKey;
        if (isDigitKey) {
          elVideo.currentTime = (event.key / digitKeyCount) * elVideo.duration;
        }
    }
  });
})();
