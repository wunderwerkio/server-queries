import reacteslint from "@eslint-react/eslint-plugin";
import reacthookseslint from "eslint-plugin-react-hooks";

import base from "./typescript.mjs";

export default [
  ...base,
  reacteslint.configs.recommended,
  reacthookseslint.configs.flat.recommended,
];
