// ==UserScript==
// @name         Player controls for Coursera
// @namespace    http://tampermonkey.net/
// @version      0.0
// @description  Adds keyboard shortcuts for play/pause, seeking, volume, subtitles, playback speed, and lesson navigation
// @author       Avi (https://avi12.com)
// @copyright    2025 Avi (https://avi12.com)
// @license      MIT
// @match        https://www.coursera.org/learn/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=coursera.org
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const digitKeyCount = 10;

  const observerOptions = {
    childList: true,
    subtree: true
  };

  let elVideoContainer;
  let elVideo;

  const observerVideoControls = new MutationObserver(async (_, observer) => {
    elVideo = document.querySelector(".item-page-content video");

    if (!elVideo?.id) {
      return;
    }

    elVideoContainer = document.querySelector("#persistent_fullscreen");
    addIdleListener();
    observer.disconnect();
  });
  observerVideoControls.observe(document, observerOptions);

  new MutationObserver(() => {
    observerVideoControls.observe(document, observerOptions);
  }).observe(document.querySelector("title"), observerOptions);

  document.addEventListener("click", () => {
    const isElementVideoDiv = document.activeElement === document.querySelector(".video-js");
    if (isElementVideoDiv) {
      elVideo?.focus();
    }
  });

  addEventListener("focus", () => {
    if (!elVideo) {
      return;
    }

    if (document.webkitIsFullScreen) {
      elVideoContainer.focus();
    }
  });

  function clickPlay() {
    const elPlayToggle = document.querySelector(".rc-PlayToggle");
    elPlayToggle.click();
  }

  document.addEventListener("keydown", event => {
    if (event.target.matches("input, textarea")) {
      return;
    }

    switch (event.code) {
      case "KeyP":
      case "KeyN": {
        if (!event.shiftKey) {
          return;
        }

        const [elButtonPrevious, elButtonNext] = [...document.querySelectorAll(".rc-PreviousAndNextItem a")];
        if (event.code === "KeyP") {
          elButtonPrevious.click();
          return;
        }

        elButtonNext.click();
        return;
      }
    }

    if (!elVideo) {
      return;
    }

    switch (event.code) {
      case "KeyK":
      case "Space":
        event.preventDefault();
        clickPlay();
        break;

      case "KeyJ":
      case "KeyL":
      case "ArrowLeft":
      case "ArrowRight":
        {
          const seekMapping = {
            KeyJ: 10,
            KeyL: 10,
            ArrowLeft: 5,
            ArrowRight: 5
          };

          const secondsToSeek = seekMapping[event.code];

          const isBackward = /KeyJ|ArrowLeft/.test(event.code);
          if (isBackward) {
            elVideo.currentTime = Math.max(0, elVideo.currentTime - secondsToSeek);
          } else {
            elVideo.currentTime = Math.min(elVideo.duration, elVideo.currentTime + secondsToSeek);
          }
        }
        break;

      case "ArrowUp":
      case "ArrowDown": {
        event.preventDefault();

        const volumeChangeRate = 0.05;
        const volumeMapping = {
          ArrowUp: Math.min(1, elVideo.volume + volumeChangeRate),
          ArrowDown: Math.max(0, elVideo.volume - volumeChangeRate)
        };
        elVideo.volume = volumeMapping[event.code];
        return;
      }

      case "KeyM": {
        const elMute = document.querySelector(".rc-VolumeMenu button");
        elMute.click();
        return;
      }

      case "KeyC": {
        const elSubtitles = [...document.querySelectorAll(".subtitle-button")];
        const elCheckbox = elSubtitles[0].querySelector(".c-subtitles-menu-item-selected-icon");
        const isSubtitlesOn =
          elCheckbox && getComputedStyle(elCheckbox, "::before").getPropertyValue("content") === "none";
        if (isSubtitlesOn) {
          elSubtitles[0].click();
          return;
        }

        const elEnglishSubtitle = elSubtitles.find(elSubtitle => elSubtitle.textContent.includes("English"));
        elEnglishSubtitle.click();
        return;
      }

      case "Comma":
      case "Period": {
        if (!event.shiftKey) {
          return;
        }

        const keyToButtons = {
          Comma: "minus",
          Period: "plus"
        };

        const elPlaybackButton = document.querySelector(
          `.playback-rate-change-controls button:has(.cif-${keyToButtons[event.code]})`
        );
        elPlaybackButton.click();
        return;
      }

      case "Home":
      case "End": {
        const homeEndMapping = {
          Home: 0,
          End: elVideo.duration
        };
        elVideo.currentTime = homeEndMapping[event.code];
        return;
      }

      default:
        const isDigitKey = !isNaN(event.key) && !event.ctrlKey && !document.activeElement.matches("input, textarea");
        if (isDigitKey) {
          elVideo.currentTime = (event.key / digitKeyCount) * elVideo.duration;
        }
    }
  });

  function getIsPaused() {
    return Boolean(document.querySelector(".rc-PlayToggle .cif-play"));
  }

  function addIdleListener() {
    let timeoutMouseMove;

    const msBeforeHidingControls = 1000;

    function onMouseMoveOrSeeked() {
      clearTimeout(timeoutMouseMove);
      timeoutMouseMove = setTimeout(() => {
        const isFullscreenPlaying = document.webkitIsFullScreen && !getIsPaused();
        if (isFullscreenPlaying) {
          hidePlayerControls();
        }
      }, msBeforeHidingControls);
    }
    elVideoContainer.addEventListener("mousemove", onMouseMoveOrSeeked);

    elVideo.addEventListener("pause", () => {
      clearTimeout(timeoutMouseMove);
    });

    elVideo.addEventListener("seeked", onMouseMoveOrSeeked);
  }

  async function hidePlayerControls() {
    const elPlayToggle = document.querySelector(".rc-PlayToggle");
    elPlayToggle.click();
    await elVideo.play();
  }
})();
