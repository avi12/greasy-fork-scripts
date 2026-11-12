import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const SCRIPT_PATH = new URL("../src/reload-usage-openai.js", import.meta.url);
const UNUSED_RESULT = "unused";
const USED_PERCENT = 25;
const REMAINING_PERCENT = 75;
const OVER_LIMIT_PERCENT = 130;
const NEGATIVE_PERCENT = -5;
const FULL_PERCENT = 100;
const FIRST_RESET = 1;

function ignore() {
  return UNUSED_RESULT;
}

class FakeObserver {
  disconnect() {
    return ignore();
  }
}

function loadScript() {
  const sandbox = {
    location: {
      hash: "",
      pathname: "/"
    },
    document: {
      hidden: true,
      addEventListener: ignore
    },
    window: {
      addEventListener: ignore
    },
    setInterval: ignore
  };
  sandbox.MutationObserver = FakeObserver;
  runInNewContext(readFileSync(SCRIPT_PATH, "utf8"), sandbox);
  return sandbox;
}

const script = loadScript();

function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

test("toRemainingPercent inverts and clamps to 0-100", () => {
  assert.equal(script.toRemainingPercent(USED_PERCENT), REMAINING_PERCENT);
  assert.equal(script.toRemainingPercent(OVER_LIMIT_PERCENT), 0);
  assert.equal(script.toRemainingPercent(NEGATIVE_PERCENT), FULL_PERCENT);
});

test("parseAccessToken accepts only a non-empty string token", () => {
  assert.equal(script.parseAccessToken({ accessToken: "abc" }), "abc");
  assert.equal(script.parseAccessToken({ accessToken: "" }), null);
  assert.equal(script.parseAccessToken({ accessToken: FULL_PERCENT }), null);
  assert.equal(script.parseAccessToken({}), null);
  assert.equal(script.parseAccessToken(null), null);
});

test("parseUsageWindows returns the present windows in order", () => {
  const primary = {
    used_percent: USED_PERCENT,
    reset_at: FIRST_RESET
  };
  const secondary = { used_percent: FIRST_RESET };
  const both = {
    rate_limit: {
      primary_window: primary,
      secondary_window: secondary
    }
  };
  const onlySecondary = {
    rate_limit: {
      primary_window: null,
      secondary_window: secondary
    }
  };
  assert.deepEqual(toPlain(script.parseUsageWindows(both)), [primary, secondary]);
  assert.deepEqual(toPlain(script.parseUsageWindows(onlySecondary)), [secondary]);
});

test("parseUsageWindows treats a missing rate limit as no windows", () => {
  assert.deepEqual(toPlain(script.parseUsageWindows({})), []);
  assert.deepEqual(toPlain(script.parseUsageWindows({ rate_limit: null })), []);
});

test("parseUsageWindows rejects malformed bodies", () => {
  const stringPercent = {
    rate_limit: {
      primary_window: {
        used_percent: "40"
      }
    }
  };
  const stringReset = {
    rate_limit: {
      primary_window: {
        used_percent: FIRST_RESET,
        reset_at: "later"
      }
    }
  };
  assert.equal(script.parseUsageWindows(null), null);
  assert.equal(script.parseUsageWindows({ rate_limit: FIRST_RESET }), null);
  assert.equal(script.parseUsageWindows(stringPercent), null);
  assert.equal(script.parseUsageWindows(stringReset), null);
});
