import { chromium, expect } from "@playwright/test";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3100";
const output = "test-results/next-rebuild";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const posterPage = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await posterPage.goto(baseURL);
  await expect(posterPage.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 20000 },
  );
  await posterPage.waitForTimeout(2400);
  const captureStyle = await posterPage.addStyleTag({
    content:
      ".hero-identity,.hero-introduction{visibility:hidden!important}body,.kinetic-hero{background:transparent!important}.field-poster{display:none!important}",
  });
  const rendered = await posterPage
    .getByTestId("studio-canvas")
    .screenshot({ omitBackground: true });
  await sharp(rendered)
    .resize({ width: 1600 })
    .webp({ quality: 88 })
    .toFile("public/studio/field-poster.webp");
  const compact = await sharp(rendered)
    .trim({ background: "#00000000", threshold: 20 })
    .resize({ width: 720 })
    .webp({ quality: 86 })
    .toFile("public/studio/field-poster-compact.webp");
  console.log(
    "Exported original scene posters:",
    compact.width,
    compact.height,
  );
  await captureStyle.evaluate((style) => style.remove());
  await posterPage.close();
  for (const [width, height] of process.argv.includes("--assets-only")
    ? []
    : [
        [375, 812],
        [935, 524],
        [1440, 900],
        [1920, 1080],
      ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(baseURL);
    if (width >= 768) {
      await expect(page.getByTestId("studio-surface")).toHaveAttribute(
        "data-scene-state",
        "ready",
        { timeout: 20000 },
      );
      await page.waitForTimeout(2000);
    }
    await page.screenshot({ path: `${output}/hero-${width}.png` });
    console.log(
      JSON.stringify({
        width,
        errors,
        overflow: await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        scene: await page
          .getByTestId("studio-surface")
          .getAttribute("data-scene-state"),
      }),
    );
    if (width === 1440 || width === 375) {
      for (const slug of ["sideout", "draftlens"]) {
        const project = page.getByTestId(`showcase-${slug}`);
        await project.scrollIntoViewIfNeeded();
        await page.waitForTimeout(800);
        await project.screenshot({ path: `${output}/${slug}-${width}.png` });
      }
      await page
        .locator("#universe")
        .screenshot({ path: `${output}/about-${width}.png` });
      await page
        .locator("#contact")
        .screenshot({ path: `${output}/contact-${width}.png` });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
