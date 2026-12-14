import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    "./src/entry/client.ts",
    "./src/entry/server.ts",
    "./src/entry/results.ts",
  ],
  outDir: "./dist",
  fixedExtension: false,
  sourcemap: true,
  clean: true,
  target: "es6",
  format: "esm",
  dts: true,
});
