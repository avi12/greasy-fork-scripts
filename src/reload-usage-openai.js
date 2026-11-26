// ==UserScript==
// @name         Reload OpenAI Usage
// @namespace    http://tampermonkey.net/
// @version      2026-11-12
// @description  Automatically reloads the OpenAI usage panel on the ChatGPT settings page every 20 seconds
// @author       Avi (https://avi12.com)
// @copyright    2026 Avi (https://avi12.com)
// @license      GPL-3.0-or-later
// @match        https://chatgpt.com/*
// @match        https://chat.openai.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=chatgpt.com
// @grant        none
// @run-at       document-idle
// ==/UserScript==

"use strict";

const SESSION_ENDPOINT = "/api/auth/session";
const USAGE_ENDPOINT = "/backend-api/wham/usage";
const UNAUTHORIZED_STATUS = 401;
const REFRESH_INTERVAL_SECONDS = 20;
const TICK_INTERVAL_MILLISECONDS = 1000;
const MILLISECONDS_PER_SECOND = 1000;
const PERCENT_SCALE = 100;
const MAX_WIDGET_CONTAINER_DEPTH = 5;
const USAGE_VIEW_PATH = "settings/usage";
const REMAINING_PATTERN = /^\d+%\s*remaining$/i;
const RESET_PATTERN = /^resets\b/i;
const FILL_SELECTOR = "div[style*='width:']";

const PERCENT_FORMATTER = new Intl.NumberFormat(undefined, {
  style: "percent",
  maximumFractionDigits: 0
});
const DATE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric"
});
const TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit"
});

const state = {
  cachedToken: null,
  secondsLeft: REFRESH_INTERVAL_SECONDS,
  usageWindows: null,
  isBusy: false
};

function isRecord(value) {
  return typeof value === "object" && value !== null;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isMissing(value) {
  return value == null;
}

function isRateWindow(value) {
  if (!isRecord(value)) {
    return false;
  }

  const isResetValid = isMissing(value.reset_at) || isFiniteNumber(value.reset_at);
  return isFiniteNumber(value.used_percent) && isResetValid;
}

function isOptionalRateWindow(value) {
  return isMissing(value) || isRateWindow(value);
}

function parseAccessToken(session) {
  if (!isRecord(session)) {
    return null;
  }

  const isTokenUsable = typeof session.accessToken === "string" && session.accessToken !== "";
  if (!isTokenUsable) {
    return null;
  }

  return session.accessToken;
}

function parseUsageWindows(body) {
  if (!isRecord(body)) {
    return null;
  }

  if (isMissing(body.rate_limit)) {
    return [];
  }

  const rateLimit = body.rate_limit;
  if (!isRecord(rateLimit)) {
    return null;
  }

  const candidates = [rateLimit.primary_window, rateLimit.secondary_window];
  if (!candidates.every(isOptionalRateWindow)) {
    return null;
  }

  return candidates.filter(isRateWindow);
}

function toRemainingPercent(usedPercent) {
  return Math.max(0, Math.min(PERCENT_SCALE, Math.round(PERCENT_SCALE - usedPercent)));
}

function formatReset(resetAtSeconds) {
  const resetDate = new Date(resetAtSeconds * MILLISECONDS_PER_SECOND);
  return `${DATE_FORMATTER.format(resetDate)} ${TIME_FORMATTER.format(resetDate)}`;
}

async function getAccessToken({ isForced = false } = {}) {
  const isCacheUsable = state.cachedToken && !isForced;
  if (isCacheUsable) {
    return state.cachedToken;
  }

  try {
    const response = await fetch(SESSION_ENDPOINT, { credentials: "include" });
    state.cachedToken = parseAccessToken(await response.json());
  } catch {
    state.cachedToken = null;
  }

  return state.cachedToken;
}

function requestUsage(bearerToken) {
  return fetch(USAGE_ENDPOINT, {
    credentials: "include",
    headers: {
      Authorization: `Bearer ${bearerToken}`
    }
  });
}

async function requestUsageWithRetry() {
  const token = await getAccessToken();
  if (!token) {
    return null;
  }

  const response = await requestUsage(token);
  const isUnauthorized = response.status === UNAUTHORIZED_STATUS;
  if (!isUnauthorized) {
    return response;
  }

  const freshToken = await getAccessToken({ isForced: true });
  if (!freshToken) {
    return null;
  }

  return requestUsage(freshToken);
}

async function fetchUsageWindows() {
  try {
    const response = await requestUsageWithRetry();
    if (!response?.ok) {
      return null;
    }

    return parseUsageWindows(await response.json());
  } catch {
    return null;
  }
}

function isLeafDiv({ element, pattern }) {
  const isLeaf = element.childElementCount === 0;
  return isLeaf && pattern.test((element.textContent ?? "").trim());
}

function findLeafDivs({ root, pattern }) {
  return [...root.querySelectorAll("div")].filter(element =>
    isLeafDiv({
      element,
      pattern
    })
  );
}

function findWidgetContainer(elPercentage) {
  let elContainer = elPercentage;

  for (let i = 0; i < MAX_WIDGET_CONTAINER_DEPTH && elContainer.parentElement; i++) {
    elContainer = elContainer.parentElement;

    if (elContainer.querySelector(FILL_SELECTOR)) {
      break;
    }
  }

  return elContainer;
}

function findUsageWidgets() {
  const elRoot = document.querySelector("[role=dialog]") ?? document.body;

  return findLeafDivs({
    root: elRoot,
    pattern: REMAINING_PATTERN
  }).map(elPercentage => {
    const elContainer = findWidgetContainer(elPercentage);

    return {
      elPercentage,
      elFill: elContainer.querySelector(FILL_SELECTOR),
      elReset: findLeafDivs({
        root: elContainer,
        pattern: RESET_PATTERN
      })[0]
    };
  });
}

function setTextIfChanged({ element, text }) {
  const isStale = element.textContent !== text;
  if (isStale) {
    element.textContent = text;
  }
}

function applyFill({ elFill, remaining }) {
  if (!elFill) {
    return;
  }

  const width = `${remaining}%`;
  const isStale = elFill.style.width !== width;
  if (isStale) {
    elFill.style.width = width;
  }
}

function applyReset({ elReset, resetAt }) {
  const isResetUnavailable = !elReset || isMissing(resetAt);
  if (isResetUnavailable) {
    return;
  }

  setTextIfChanged({
    element: elReset,
    text: `Resets ${formatReset(resetAt)}`
  });
}

function applyWindow({ widget, usageWindow }) {
  const remaining = toRemainingPercent(usageWindow.used_percent);

  setTextIfChanged({
    element: widget.elPercentage,
    text: `${PERCENT_FORMATTER.format(remaining / PERCENT_SCALE)} remaining`
  });
  applyFill({
    elFill: widget.elFill,
    remaining
  });
  applyReset({
    elReset: widget.elReset,
    resetAt: usageWindow.reset_at
  });
}

function applyUsage(usageWindows) {
  const widgets = findUsageWidgets();

  for (const [i, usageWindow] of usageWindows.entries()) {
    const widget = widgets[i];
    if (widget) {
      applyWindow({
        widget,
        usageWindow
      });
    }
  }
}

function isUsageView() {
  return `${location.hash} ${location.pathname}`.toLowerCase().includes(USAGE_VIEW_PATH);
}

function isActiveUsageView() {
  return !document.hidden && isUsageView();
}

function render(usageWindows) {
  observer.disconnect();
  applyUsage(usageWindows);

  if (isUsageView()) {
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
}

function handleMutation() {
  const canRender = state.usageWindows && isUsageView();
  if (canRender) {
    render(state.usageWindows);
  }
}

async function refresh() {
  const isSkipped = state.isBusy || !isActiveUsageView();
  if (isSkipped) {
    return;
  }

  state.isBusy = true;
  const usageWindows = await fetchUsageWindows();
  state.isBusy = false;
  state.secondsLeft = REFRESH_INTERVAL_SECONDS;

  if (usageWindows) {
    state.usageWindows = usageWindows;
    render(usageWindows);
  }
}

function tick() {
  if (!isActiveUsageView()) {
    return;
  }

  state.secondsLeft--;
  const isDue = state.secondsLeft <= 0;
  if (isDue) {
    void refresh();
  }
}

function handleActivation() {
  if (!isActiveUsageView()) {
    observer.disconnect();
    return;
  }

  state.secondsLeft = REFRESH_INTERVAL_SECONDS;
  void refresh();
}

const observer = new MutationObserver(handleMutation);

setInterval(tick, TICK_INTERVAL_MILLISECONDS);
window.addEventListener("hashchange", handleActivation);
document.addEventListener("visibilitychange", handleActivation);
handleActivation();
