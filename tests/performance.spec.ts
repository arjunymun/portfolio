import { expect, test } from "@playwright/test";

test("the critical phone poster decodes with the initial paint without 3D lighting", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const lighting: string[] = [];
  const widePosters: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("studio-environment.exr"))
      lighting.push(request.url());
    if (/\/spatial-identity\.(webp|avif)$/.test(request.url()))
      widePosters.push(request.url());
  });
  await page.goto("/");
  const poster = page.getByTestId("studio-poster").locator("img");
  await expect(poster).toHaveAttribute("loading", "eager");
  await expect(poster).toHaveAttribute("fetchpriority", "high");
  await expect(poster).toHaveAttribute("decoding", "sync");
  await expect(
    page.locator(
      'head link[as="image"][type="image/avif"][href="/studio/spatial-identity-compact.avif"]',
    ),
  ).toHaveCount(1);
  await poster.evaluate((image: HTMLImageElement) => image.decode());
  expect(
    await poster.evaluate((image: HTMLImageElement) => image.currentSrc),
  ).toMatch(/spatial-identity-compact\.avif$/);
  await expect(
    page.locator('head link[as="image"][href$=".webp"]'),
  ).toHaveCount(0);
  expect(lighting).toEqual([]);
  expect(widePosters).toEqual([]);
  await expect(page.locator("canvas[data-kind]")).toHaveCount(0);
});

test("static hero retains modern and legacy artwork at phone and desktop sizes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const poster = page.getByTestId("studio-poster").locator("img");
    await poster.evaluate((image: HTMLImageElement) => image.decode());
    const modern = await poster.evaluate(
      (image: HTMLImageElement) => image.currentSrc,
    );
    expect(modern).toMatch(
      width === 375
        ? /spatial-identity-compact\.avif$/
        : /spatial-identity\.avif$/,
    );
    // Emulate picture's unsupported-format choice without removing the fallback.
    await page
      .getByTestId("studio-poster")
      .locator('source[type="image/avif"]')
      .evaluateAll((sources) => sources.forEach((source) => source.remove()));
    await expect
      .poll(() =>
        poster.evaluate((image: HTMLImageElement) => image.currentSrc),
      )
      .toMatch(
        width === 375
          ? /spatial-identity-compact\.webp$/
          : /spatial-identity\.webp$/,
      );
    await poster.evaluate((image: HTMLImageElement) => image.decode());
    await expect(poster).toBeVisible();
    await expect(page.locator("canvas[data-kind]")).toHaveCount(0);
  }
});

test("prefiltered studio lighting is fetched once across chapter reinitialization", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("studio-environment.exr"))
      requests.push(request.url());
  });
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  expect(requests).toHaveLength(1);
  for (const kind of ["sideout", "contact"]) {
    const chapter = page.getByTestId(`spatial-${kind}`);
    await chapter.scrollIntoViewIfNeeded();
    await expect(chapter).toHaveAttribute("data-scene-state", "ready", {
      timeout: 15000,
    });
  }
  await page.locator("#hero").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  expect(requests).toHaveLength(1);
});

test("failed baked lighting retains the poster and usable project controls", async ({
  page,
}) => {
  await page.route("**/studio/studio-environment.exr", (route) =>
    route.abort(),
  );
  await page.goto("/");
  const field = page.getByTestId("studio-surface");
  await expect(field).toHaveAttribute("data-scene-state", "unavailable", {
    timeout: 15000,
  });
  await field
    .locator("img")
    .evaluate((image: HTMLImageElement) => image.decode());
  await expect(page.locator("canvas[data-kind]")).toHaveCount(0);
  const project = page.getByTestId("showcase-sideout");
  await project.getByRole("tab", { name: "Wallet", exact: true }).click();
  await expect(
    project.getByRole("tab", { name: "Wallet", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    project.getByRole("tabpanel").locator(".showcase-image img"),
  ).toHaveAttribute("src", /sideout-wallet/);
});

test("sustained slow frames resize only the drawing buffer and retain live 3D", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    let offset = 0;
    window.requestAnimationFrame = (callback) =>
      request((time) => callback(time + (offset += 120)));
  });
  await page.goto("/");
  const canvas = page.getByTestId("studio-canvas");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await expect(canvas).toHaveAttribute("data-pixel-ratio", "0.60");
  const size = await canvas.evaluate((element: HTMLCanvasElement) => {
    const box = element.getBoundingClientRect();
    return {
      width: element.width,
      height: element.height,
      cssWidth: box.width,
      cssHeight: box.height,
      frame: Number(element.dataset.frame),
    };
  });
  expect(size.cssWidth).toBeGreaterThan(1000);
  expect(Math.abs(size.width - size.cssWidth * 0.6)).toBeLessThanOrEqual(1);
  expect(Math.abs(size.height - size.cssHeight * 0.6)).toBeLessThanOrEqual(1);
  await page.waitForTimeout(250);
  expect(Number(await canvas.getAttribute("data-frame"))).toBeGreaterThan(
    size.frame,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBe(0);
});
