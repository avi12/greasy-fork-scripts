// ==UserScript==
// @name         Player controls for Twitch
// @version      0.0.2
// @namespace    http://tampermonkey.net/
// @version      2026-03-19
// @description  Adds keyboard shortcuts for volume, playback speed, and seeking
// @author       Avi (https://avi12.com)
// @copyright    2026 Avi (https://avi12.com)
// @license      MIT
// @match        https://www.twitch.tv/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=twitch.tv
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const digitKeyCount = 10;

  const selectors = {
    settings: "[aria-label=Settings]",
    speedMenuItem: "[data-a-target=player-settings-menu-item-speed]",
    speedActive: "[name=playback-speed][checked]",
    menuContainer: "[data-a-target=player-settings-menu]",
    menuItemRadio: "[role=menuitemradio]",
    speedLabel: "[name=playback-speed] + label",
    seekbar: "[data-test-selector=seekbar-interaction-area__interactionArea]"
  };

  /**
   * @param {string} selector
   * @returns {Promise<HTMLElement>}
   */
  async function elWait(selector) {
    const elExisting = document.querySelector(selector);
    if (elExisting) {
      return elExisting;
    }

    return new Promise(resolve => {
      new MutationObserver((_, observer) => {
        const elFound = document.querySelector(selector);
        if (!elFound) {
          return;
        }

        observer.disconnect();
        resolve(elFound);
      }).observe(document, {
        childList: true,
        subtree: true
      });
    });
  }

  /**
   * @param {string} keyCode
   * @param {HTMLElement} elActiveBefore
   * @returns {Promise<void>}
   */
  async function handlePlaybackSpeed({ keyCode, elActiveBefore }) {
    const elSettings = document.querySelector(selectors.settings);
    const keyToSide = {
      Comma: "previousElementSibling",
      Period: "nextElementSibling"
    };

    elSettings.click();
    await elWait(selectors.menuContainer);

    const elSpeedMenu = document.querySelector(selectors.speedMenuItem);
    if (!elSpeedMenu) {
      elSettings.click();
      elActiveBefore.focus();
      return;
    }

    elSpeedMenu.click();
    const elActiveInput = await elWait(selectors.speedActive);
    const { parentElement: elParent } = elActiveInput.closest(selectors.menuItemRadio);

    elParent[keyToSide[keyCode]]?.querySelector(selectors.speedLabel)?.click();
    elSettings.click();
    elActiveBefore.focus();
  }

  function handleSeek(fraction) {
    const elSeekbar = document.querySelector(selectors.seekbar);
    if (!elSeekbar) {
      return;
    }

    const { left, width } = elSeekbar.getBoundingClientRect();
    const seekbarOffset = fraction * width;
    elSeekbar.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        clientX: left + seekbarOffset
      })
    );
  }

  /**
   * @param {string} keyCode
   */
  function handleVolumeChange(keyCode) {
    const elVideo = document.querySelector("video");
    if (!elVideo) {
      return;
    }

    const mapper = {
      ArrowUp: 1,
      ArrowDown: -1
    };

    const rate = 0.05;
    const volumeDelta = mapper[keyCode] * rate;
    const adjustedVolume = Math.min(1, elVideo.volume + volumeDelta);
    elVideo.volume = Math.max(0, adjustedVolume);
    const elVolume = document.querySelector("[data-a-target=player-volume-slider]");

    elVolume.value = elVideo.volume;
    elVolume.dispatchEvent(new Event("input", { bubbles: true }));
  }

  document.addEventListener("keydown", async event => {
    if (document.activeElement.matches("input, textarea, [role=textbox]")) {
      return;
    }

    switch (event.code) {
      case "Comma":
      case "Period":
        if (event.shiftKey) {
          await handlePlaybackSpeed({
            keyCode: event.code,
            elActiveBefore: document.activeElement
          });
        }

        break;

      case "ArrowUp":
      case "ArrowDown":
        event.preventDefault();
        handleVolumeChange(event.code);
        break;

      case "Home":
        event.preventDefault();
        handleSeek(0);
        break;

      case "End":
        {
          event.preventDefault();
          const elStrongs = document.querySelectorAll("strong");
          const elLive = elStrongs.values().find(elStrong => elStrong.textContent.trim() === "LIVE");
          elLive?.click();
        }
        break;

      default:
        const isDigitKey = !isNaN(event.key) && !event.ctrlKey;
        if (isDigitKey) {
          handleSeek(Number(event.key) / digitKeyCount);
        }
    }
  });
})();
