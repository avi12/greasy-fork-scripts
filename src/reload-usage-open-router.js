// ==UserScript==
// @name         Auto-Refresh Credits for OpenRouter
// @namespace    http://tampermonkey.net/
// @version      2025-06-27
// @description  Automatically refreshes credits balance and transaction history every 5 seconds
// @author       Avi (https://avi12.com)
// @copyright    2025 Avi (https://avi12.com)
// @license      MIT
// @match        https://openrouter.ai/settings/credits
// @icon         https://www.google.com/s2/favicons?sz=64&domain=openrouter.ai
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const reloadIntervalMs = 5000;

  function getRelativeTime(dateString) {
    const now = new Date();
    const pastDate = new Date(dateString);
    const diffMs = pastDate.getTime() - now.getTime();

    const second = 1000;
    const minute = 60 * second;
    const hour = 60 * minute;
    const day = 24 * hour;
    const approxMonthMs = 30 * day;

    const rtfAlways = new Intl.RelativeTimeFormat("en", { numeric: "always" });

    const absDiffMs = Math.abs(diffMs);
    if (absDiffMs < minute) {
      const diffSeconds = Math.round(diffMs / second);
      return rtfAlways.format(diffSeconds, "second");
    }

    if (absDiffMs < hour) {
      const diffMinutes = Math.round(diffMs / minute);
      return rtfAlways.format(diffMinutes, "minute");
    }

    if (absDiffMs < day) {
      const diffHours = Math.round(diffMs / hour);
      return rtfAlways.format(diffHours, "hour");
    }

    if (absDiffMs < approxMonthMs) {
      const diffDays = Math.round(diffMs / day);
      return rtfAlways.format(diffDays, "day");
    }

    const diffMonths = (pastDate.getFullYear() - now.getFullYear()) * 12 + (pastDate.getMonth() - now.getMonth());
    return rtfAlways.format(diffMonths, "month");
  }

  setInterval(async () => {
    const body = await (await fetch("https://openrouter.ai/settings/credits", { credentials: "include" })).text();
    const creditsAmount = body.match(/\\"value\\":(\d+\.\d+)/)[1];
    document.querySelectorAll("[aria-label*='Remaining'] span")[1].textContent = Number(creditsAmount).toFixed(2);

    const elTable = document.querySelector("table");
    const elPaymentHistory = elTable.parentElement.previousElementSibling.querySelector("button");

    let elTranactionsAmount = elPaymentHistory.previousElementSibling;
    if (!elTranactionsAmount) {
      elPaymentHistory.insertAdjacentHTML("beforebegin", `<span class="transactions-amount"></span>`);
      elTranactionsAmount = elPaymentHistory.previousElementSibling;
    }

    const credits = JSON.parse(body.match(/credits\\":(\[[^\]]+\])/)[1].replaceAll("\\", ""));

    const trs = elTable.querySelectorAll("tbody tr");
    elTranactionsAmount.textContent = `${credits.length} in total`;
    for (const [index, credit] of credits.entries()) {
      const { amount, created_at: createdAt } = credit;
      const date = new Date(createdAt);
      trs[index].children[0].textContent = getRelativeTime(date);
      trs[index].children[0].title = date.toString();
      trs[index].children[1].textContent = Number(amount).toFixed(2);
    }
  }, reloadIntervalMs);
})();
