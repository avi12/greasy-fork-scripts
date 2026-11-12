import { base } from "eslint-config-avi12/base";
import globals from "globals";

export default [
  ...base({
    formatter: "eslint",
    sourceFiles: []
  }),
  {
    files: ["src/**/*.js"],
    languageOptions: {
      globals: {
        ...globals.browser,
        GM: "readonly",
        GM_addStyle: "readonly",
        GM_deleteValue: "readonly",
        GM_getValue: "readonly",
        GM_info: "readonly",
        GM_registerMenuCommand: "readonly",
        GM_setValue: "readonly",
        GM_xmlhttpRequest: "readonly",
        unsafeWindow: "readonly"
      }
    }
  }
];
