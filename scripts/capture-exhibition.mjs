import { chromium, expect } from "@playwright/test";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3101";
const output =
  process.env.EXHIBITION_CAPTURE_DIR ?? "test-results/spatial-exhibition";
const allKinds = [
  "identity",
  "sideout",
  "draftlens",
  "architecture",
  "proof",
  "writing",
  "contact",
];
const requested = process.argv
  .find((argument) => argument.startsWith("--kinds="))
  ?.slice(8)
  .split(",");
if (requested?.some((kind) => !allKinds.includes(kind)))
  throw new Error("Unknown exhibition kind requested for capture.");
const kinds = requested ?? allKinds;
await mkdir(output, { recursive: true });
const hardware =
  process.argv.includes("--hardware") && process.platform === "win32";
const browser = await chromium.launch({
  args: hardware ? ["--use-angle=d3d11"] : [],
});
try {
  if (process.argv.includes("--export")) {
    for (const [width, height, suffix] of [
      [1440, 1000, ""],
      [800, 1100, "-compact"],
    ]) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(baseURL);
      await expect(page.getByTestId("studio-surface")).toHaveAttribute(
        "data-scene-state",
        "ready",
        { timeout: 25000 },
      );
      for (const kind of kinds) {
        const field = page.getByTestId(
          kind === "identity" ? "studio-surface" : `spatial-${kind}`,
        );
        await field.scrollIntoViewIfNeeded();
        await expect(field).toHaveAttribute("data-scene-state", "ready", {
          timeout: 25000,
        });
        await page.waitForTimeout(2200);
        const canvas = page.getByTestId(
          kind === "identity" ? "studio-canvas" : `canvas-${kind}`,
        );
        if (kind === "identity" && !suffix) {
          const renderer = await canvas.evaluate((element) => {
            const gl = element.getContext("webgl2");
            const info = gl?.getExtension("WEBGL_debug_renderer_info");
            return gl && info
              ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
              : "unavailable";
          });
          console.log(`Snapshot renderer: ${renderer}`);
        }
        const frame = await canvas.screenshot({
          path: `${output}/${kind}${suffix}-render.png`,
        });
        const stats = await sharp(frame).stats();
        if (Math.max(...stats.channels.map((channel) => channel.stdev)) < 12)
          throw new Error(`${kind} rendered blank`);
        await sharp(frame)
          .resize({
            width: suffix ? 720 : 1600,
            withoutEnlargement: true,
            kernel: "lanczos2",
          })
          .webp({ quality: suffix ? 82 : 87 })
          .toFile(`public/studio/spatial-${kind}${suffix}.webp`);
        console.log(
          `Exported ${kind}${suffix}; pixel variation ${stats.channels[0].stdev.toFixed(1)}`,
        );
      }
      await page.close();
    }
  }
  if (!process.argv.includes("--assets-only")) {
    for (const [width, height] of [
      [375, 812],
      [935, 524],
      [1440, 900],
      [1920, 1080],
    ]) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(baseURL);
      const field = page.getByTestId("studio-surface");
      if (width >= 768)
        await expect(field).toHaveAttribute("data-scene-state", "ready", {
          timeout: 25000,
        });
      await field
        .locator(".field-poster img")
        .evaluate((image) => image.decode());
      await page.waitForTimeout(2200);
      await page.screenshot({ path: `${output}/hero-${width}.png` });
      console.log(
        JSON.stringify({
          width,
          overflow: await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        }),
      );
      if (width === 1440 || width === 375) {
        for (const kind of kinds.filter((kind) => kind !== "identity")) {
          const chapter = page.getByTestId(`spatial-${kind}`);
          await chapter.scrollIntoViewIfNeeded();
          if (width >= 768)
            await expect(chapter).toHaveAttribute("data-scene-state", "ready", {
              timeout: 25000,
            });
          await chapter
            .locator(".field-poster img")
            .evaluate((image) => image.decode());
          await page.waitForTimeout(1800);
          await page.screenshot({ path: `${output}/${kind}-${width}.png` });
        }
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
}
