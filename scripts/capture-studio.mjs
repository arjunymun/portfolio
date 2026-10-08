import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3001";
const browser = await chromium.launch();
await mkdir("public/studio", { recursive: true });
await mkdir("test-results/visual", { recursive: true });
try {
  for (const [name, width, height] of [
    ["wide", 1440, 900],
    ["tablet", 900, 1000],
    ["compact", 900, 1000],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(baseURL);
    if (name === "compact") {
      await page.addStyleTag({
        content: ".studio-surface { height: 525px !important; }",
      });
    }
    await page.getByTestId("studio-surface").waitFor({ state: "visible" });
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-testid="studio-surface"]')
          ?.getAttribute("data-scene-state") === "ready",
    );
    await page.waitForTimeout(2200);
    await page.addStyleTag({
      content:
        ".hero-content { visibility: hidden !important; } nextjs-portal { display: none !important; }",
    });
    const buffer = await page.getByTestId("studio-surface").screenshot();
    await sharp(buffer)
      .resize({
        width: name === "wide" ? 1600 : name === "compact" ? 640 : 1000,
      })
      .webp({ quality: 85 })
      .toFile(`public/studio/poster-${name}.webp`);
    console.log(`Captured ${name} poster from the live Three.js scene.`);
    await page.close();
  }
  for (const width of [375, 768, 1440, 1920]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 375 ? 812 : 900 },
    });
    await page.goto(baseURL);
    if (width >= 768) {
      await page.waitForFunction(
        () =>
          document
            .querySelector('[data-testid="studio-surface"]')
            ?.getAttribute("data-scene-state") === "ready",
      );
      await page.waitForTimeout(2200);
    }
    await page.addStyleTag({
      content: "nextjs-portal { display: none !important; }",
    });
    await page.screenshot({ path: `test-results/visual/hero-${width}.png` });
    await page.addStyleTag({
      content: ".studio-header { visibility: hidden !important; }",
    });
    for (const slug of ["sideout", "draftlens"]) {
      const project = page.getByTestId(`showcase-${slug}`);
      await project.scrollIntoViewIfNeeded();
      await project.screenshot({
        path: `test-results/visual/${slug}-${width}.png`,
      });
      if (slug === "draftlens") {
        await project.getByRole("tab", { name: "Report", exact: true }).click();
        await page.waitForTimeout(800);
        await project
          .getByRole("tabpanel")
          .screenshot({ path: `test-results/visual/report-${width}.png` });
      }
    }
    await page.close();
    const staticPage = await browser.newPage({
      viewport: { width, height: width === 375 ? 812 : 900 },
      reducedMotion: "reduce",
    });
    await staticPage.goto(baseURL);
    await staticPage.screenshot({
      path: `test-results/visual/hero-static-${width}.png`,
    });
    await staticPage.close();
  }
} finally {
  await browser.close();
}
