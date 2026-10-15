import { defineConfig } from "@playwright/test";

import config from "./playwright.config";

if (process.platform !== "win32") {
  throw new Error("The native D3D11 verification profile requires Windows.");
}

export default defineConfig({
  ...config,
  outputDir: "test-results/browser-native",
  use: {
    ...config.use,
    launchOptions: { args: ["--use-angle=d3d11"] },
  },
});
