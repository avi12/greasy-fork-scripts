// ==UserScript==
// @name         Auto-Reload Subscriptions for YouTube
// @namespace    http://tampermonkey.net/
// @version      2025-07-13
// @description  Periodically reloads the subscriptions feed when new content is detected
// @author       Avi (https://avi12.com)
// @copyright    2025 Avi (https://avi12.com)
// @license      MIT
// @match        https://www.youtube.com/feed/subscriptions
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const checkIntervalMs = 5000;

  let lastNonLiveVideoId;
  let lastLiveVideoId;

  setInterval(async () => {
    const body = await (await fetch(location.href, { credentials: "include" })).text();
    const ytInitialData = JSON.parse(body.match(/ytInitialData\s*=\s*({.+?})\s*;/)[1]);

    const contents =
      ytInitialData.contents.twoColumnBrowseResultsRenderer.tabs[0].tabRenderer.content.richGridRenderer.contents;

    for (const contentItem of contents) {
      const videoRenderer = contentItem.richItemRenderer?.content?.videoRenderer;
      const videoId = videoRenderer?.videoId;
      if (!videoId) {
        continue;
      }

      const isLive = videoRenderer.badges?.[0]?.metadataBadgeRenderer?.label === "LIVE";
      if (isLive) {
        if (!lastLiveVideoId) {
          lastLiveVideoId = videoId;
          return;
        }

        if (lastLiveVideoId !== videoId) {
          location.reload();
        }

        return;
      }

      if (!lastNonLiveVideoId) {
        lastNonLiveVideoId = videoId;
        return;
      }

      if (lastNonLiveVideoId !== videoId) {
        location.reload();
      }

      return;
    }
  }, checkIntervalMs);
})();
