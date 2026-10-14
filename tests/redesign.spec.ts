import { expect, test } from "@playwright/test";

test("mobile identity entrance never crosses the availability line", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const overlaps = await page.evaluate(async () => {
    const collisions: number[] = [];
    for (let frame = 0; frame < 16; frame++) {
      const title = document
        .querySelector(".hero-identity h1 > span:last-child")!
        .getBoundingClientRect();
      const status = document
        .querySelector(".hero-availability")!
        .getBoundingClientRect();
      if (title.bottom > status.top) collisions.push(frame);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    return collisions;
  });
  expect(overlaps).toEqual([]);
});

test("marked 935px viewport has a single-row header and visible motion artwork", async ({
  page,
}) => {
  await page.setViewportSize({ width: 935, height: 524 });
  await page.goto("/");
  expect(
    await page
      .locator(".studio-header")
      .evaluate((node) => node.getBoundingClientRect().height),
  ).toBeLessThanOrEqual(90);
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("studio-canvas")).toBeInViewport();
  expect(
    await page
      .locator(".work-introduction h2")
      .evaluate((node) => node.getBoundingClientRect().top),
  ).toBeLessThan(524);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBe(0);
});

test("enlarged text and static artwork retain separate layout space", async ({
  page,
}) => {
  await page.setViewportSize({ width: 935, height: 524 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const layout = await page.evaluate(() => {
    const title = document
      .querySelector(".hero-identity")!
      .getBoundingClientRect();
    const art = document.querySelector(".field-shell")!.getBoundingClientRect();
    const actions = document
      .querySelector(".hero-introduction")!
      .getBoundingClientRect();
    return {
      titleBottom: title.bottom,
      artTop: art.top,
      artBottom: art.bottom,
      actionsTop: actions.top,
      artHeight: art.height,
    };
  });
  expect(layout.artHeight).toBeGreaterThanOrEqual(180);
  expect(layout.titleBottom).toBeLessThanOrEqual(layout.artTop);
  expect(layout.artBottom).toBeLessThanOrEqual(layout.actionsTop);
});

test("mobile navigation has native controls, Escape dismissal, and focus restoration", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.getByLabel("Navigation menu", { exact: true });
  await menu.focus();
  await menu.press("Enter");
  await expect(page.locator(".mobile-disclosure")).toHaveAttribute("open", "");
  await expect(
    page
      .locator("#mobile-navigation")
      .getByRole("link", { name: "Work", exact: true }),
  ).toBeVisible();
  await menu.press("Escape");
  await expect(page.locator(".mobile-disclosure")).not.toHaveAttribute("open");
  await expect(menu).toBeFocused();
});

test("mobile navigation works with JavaScript disabled", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  try {
    const page = await context.newPage();
    await page.goto(baseURL ?? "http://127.0.0.1:3100");
    await page.getByLabel("Navigation menu", { exact: true }).click();
    await page
      .locator("#mobile-navigation")
      .getByRole("link", { name: "Writing", exact: true })
      .click();
    await expect(page).toHaveURL(/\/blog$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  } finally {
    await context.close();
  }
});

test("capability disclosures expose actual engineering content", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.locator(".capability-rows details").first();
  await section.locator("summary").click();
  await expect(section).toHaveAttribute("open", "");
  await expect(section.locator(".capability-content")).toContainText(
    "TypeScript",
  );
  await section.locator("summary").press("Enter");
  await expect(section).not.toHaveAttribute("open");
});

test("the brand returns directly to the hero from the bottom of the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 935, height: 524 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: "Arjun Yadav", exact: true }).click();
  await expect(page).toHaveURL(/\/#hero$/);
  await expect(page.locator("#hero")).toBeInViewport({ ratio: 0.5 });
});
