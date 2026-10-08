/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";
import path from "node:path";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setPublicDir(path.resolve(process.cwd(), "../public"));
// The web player and Studio share the composition and its React context.
Config.overrideRspackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: {
      ...config.resolve?.alias,
      react: path.resolve(process.cwd(), "../node_modules/react"),
      "react-dom": path.resolve(process.cwd(), "../node_modules/react-dom"),
      remotion: path.resolve(process.cwd(), "../node_modules/remotion"),
    },
  },
}));
