import { expect, test } from "@playwright/test";
import sharp from "sharp";

const kinds = [
  "sideout",
  "draftlens",
  "architecture",
  "proof",
  "writing",
  "contact",
];

test("distant chapter contexts are explicitly released", async ({ page }) => {
  await page.addInitScript(() => {
    let released = 0;
    Object.defineProperty(window, "releasedExhibitionContexts", {
      get: () => released,
    });
    const getExtension = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (
      this: WebGL2RenderingContext,
      name: string,
    ) {
      const extension = Reflect.apply(getExtension, this, [name]);
      if (name === "WEBGL_lose_context" && extension) {
        const lose = extension.loseContext.bind(extension);
        extension.loseContext = () => {
          released++;
          lose();
        };
      }
      return extension;
    } as typeof getExtension;
  });
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  for (const kind of ["sideout", "contact"]) {
    const field = page.getByTestId(`spatial-${kind}`);
    await field.scrollIntoViewIfNeeded();
    await expect(field).toHaveAttribute("data-scene-state", "ready", {
      timeout: 15000,
    });
  }
  expect(
    await page.evaluate(
      () =>
        (window as typeof window & { releasedExhibitionContexts: number })
          .releasedExhibitionContexts,
    ),
  ).toBeGreaterThan(0);
  await expect(page.getByTestId("studio-surface")).not.toHaveAttribute(
    "data-scene-state",
    "unavailable",
  );
});

test("every chapter renders distinct moving 3D pixels and releases distant canvases", async ({
  page,
}, testInfo) => {
  // Six scene initializations and twelve pixel readbacks on the software GPU.
  test.setTimeout(180000);
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  for (const kind of kinds) {
    const field = page.getByTestId(`spatial-${kind}`);
    await field.scrollIntoViewIfNeeded();
    await expect(field).toHaveAttribute("data-scene-state", "ready", {
      timeout: 15000,
    });
    const canvas = page.getByTestId(`canvas-${kind}`);
    await page.waitForTimeout(1800);
    const before = await canvas.screenshot({
      path: testInfo.outputPath(`${kind}-before.png`),
    });
    const stats = await sharp(before).stats();
    expect(
      Math.max(...stats.channels.map((channel) => channel.stdev)),
    ).toBeGreaterThan(12);
    if (kind === "architecture" || kind === "sideout") {
      expect(Number(await canvas.getAttribute("data-draw-calls"))).toBeLessThan(
        100,
      );
    }
    await page.mouse.move(1380, 190);
    await page.waitForTimeout(700);
    const after = await canvas.screenshot({
      path: testInfo.outputPath(`${kind}-after.png`),
    });
    const first = await sharp(before).removeAlpha().raw().toBuffer();
    const second = await sharp(after).removeAlpha().raw().toBuffer();
    let changed = 0;
    for (let i = 0; i < first.length; i += 3)
      if (Math.abs(first[i] - second[i]) > 8) changed++;
    expect(changed).toBeGreaterThan(1000);
    expect(await page.locator("canvas[data-kind]").count()).toBeLessThanOrEqual(
      3,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBe(0);
  }
  await expect(page.getByTestId("canvas-sideout")).toHaveCount(0);
  await page.getByTestId("spatial-sideout").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("spatial-sideout")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("canvas-contact")).toHaveCount(0);
});

test("the hero artwork occupies substantial space without blown-out highlights", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await page.waitForTimeout(2300);
  const frame = await page.getByTestId("studio-canvas").screenshot();
  const { data, info } = await sharp(frame)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let minX = info.width,
    maxX = 0,
    bright = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const offset = (y * info.width + x) * 3;
      if (
        data[offset] > 245 &&
        data[offset + 1] > 245 &&
        data[offset + 2] > 245
      )
        bright++;
      if (data[offset] > 65 || data[offset + 1] > 65 || data[offset + 2] > 65) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
      }
    }
  expect(maxX - minX).toBeGreaterThan(info.width * 0.5);
  expect(bright / (info.width * info.height)).toBeLessThan(0.2);
});

test("global pause removes every renderer while preserving all chapter stills", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await page.getByTestId("spatial-contact").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("spatial-contact")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.locator("canvas[data-kind]")).toHaveCount(0);
  for (const kind of kinds) {
    const field = page.getByTestId(`spatial-${kind}`);
    await expect(field).toHaveAttribute("data-scene-state", "static");
    await field.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        field
          .locator("img")
          .evaluate(
            (image: HTMLImageElement) =>
              image.complete && image.naturalWidth > 0,
          ),
      )
      .toBe(true);
  }
  await page.locator("#hero").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Resume motion" }).click();
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
});

test("a failed 3D module retains the artwork and working project controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "static",
  );
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "unavailable",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("studio-poster")).toBeVisible();
  const sideout = page.getByTestId("showcase-sideout");
  await sideout.getByRole("tab", { name: "Wallet", exact: true }).click();
  await expect(sideout.getByRole("tabpanel")).toContainText("Wallet");
  await expect(page.locator("canvas[data-kind]")).toHaveCount(0);
});

test("phone and reduced-motion visitors retain every spatial chapter without WebGL", async ({
  page,
}) => {
  for (const phone of [true, false]) {
    await page.setViewportSize({ width: phone ? 375 : 1440, height: 900 });
    await page.emulateMedia({
      reducedMotion: phone ? "no-preference" : "reduce",
    });
    await page.goto("/");
    for (const kind of kinds) {
      const field = page.getByTestId(`spatial-${kind}`);
      await field.scrollIntoViewIfNeeded();
      await expect(field).toHaveAttribute("data-scene-state", "static");
      await expect
        .poll(() =>
          field
            .locator("img")
            .evaluate(
              (image: HTMLImageElement) =>
                image.complete && image.naturalWidth > 0,
            ),
        )
        .toBe(true);
      await expect(field.locator("img")).toHaveCSS("object-fit", "contain");
    }
    await expect(page.locator("canvas[data-kind]")).toHaveCount(0);
  }
});
