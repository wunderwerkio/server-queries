import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["./src/loader.ts"],
  outDir: "./dist",
  fixedExtension: false,
  sourcemap: true,
  clean: true,
  target: "node16",
  format: "cjs",
  deps: { neverBundle: ["webpack"] },
  outputOptions: { exports: "named" },
  dts: true,
});
