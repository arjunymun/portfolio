import { expect, test } from "@playwright/test";
import sharp from "sharp";

test("3D pixels render, respond to the pointer, and recover from context loss", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await page.waitForTimeout(2400);
  const canvas = page.getByTestId("studio-canvas");
  const before = await canvas.screenshot({
    path: testInfo.outputPath("scene-before.png"),
  });
  const beforePixels = await sharp(before).ensureAlpha().raw().toBuffer();
  const stats = await sharp(before).stats();
  expect(stats.channels[0].stdev).toBeGreaterThan(15);
  await page.mouse.move(1380, 220);
  await page.waitForTimeout(900);
  const after = await canvas.screenshot({
    path: testInfo.outputPath("scene-after.png"),
  });
  const afterPixels = await sharp(after).ensureAlpha().raw().toBuffer();
  let changed = 0;
  for (let i = 0; i < beforePixels.length; i += 4) {
    if (Math.abs(beforePixels[i] - afterPixels[i]) > 8) changed += 1;
  }
  expect(changed).toBeGreaterThan(1000);
  await canvas.evaluate((element: HTMLCanvasElement) => {
    element
      .getContext("webgl2")
      ?.getExtension("WEBGL_lose_context")
      ?.loseContext();
  });
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "unavailable",
  );
  await expect(page.getByTestId("studio-poster")).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "unavailable",
  );
  await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
});

test("identity, authentic screenshot states, and preserved routes", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Arjun Yadav",
  );
  const sideout = page.getByTestId("showcase-sideout");
  await sideout.getByRole("tab", { name: "Wallet", exact: true }).click();
  await expect(
    sideout.getByRole("tab", { name: "Wallet", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(sideout.getByRole("tabpanel")).toContainText("Wallet");
  await sideout
    .getByRole("tab", { name: "Wallet", exact: true })
    .press("ArrowRight");
  await expect(
    sideout.getByRole("tab", { name: "Operator", exact: true }),
  ).toBeFocused();
  await expect(
    sideout.getByRole("tab", { name: "Operator", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  const draftlens = page.getByTestId("showcase-draftlens");
  await draftlens.getByRole("tab", { name: "Report", exact: true }).click();
  await expect(draftlens.getByRole("tabpanel")).toContainText("Report");
  await expect(draftlens.locator(".showcase-detail").last()).toContainText(
    "Citation confidence",
  );
  await expect(
    draftlens.locator(".showcase-detail img").last(),
  ).toHaveAttribute("src", /draftlens-confidence/);
  await sideout.getByRole("link", { name: "Read case study" }).click();
  await expect(page).toHaveURL(/\/projects\/sideout$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sideout");
  await page.goto("/projects/draftlens");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("DraftLens");
  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const resume = await page.request.get("/resume.pdf");
  expect(resume.ok()).toBeTruthy();
  expect(resume.headers()["content-type"]).toContain("application/pdf");
});

test("themes persist, anchors work, and no runtime errors occur", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  const dark = await page
    .locator("html")
    .evaluate((element) => element.classList.contains("dark"));
  await page.reload();
  await expect(page.locator("html")).toHaveClass(dark ? /dark/ : /^(?!.*dark)/);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Work", exact: true })
    .click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator("#work")).toBeInViewport();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Contact", exact: true })
    .click();
  await expect(page.locator("#contact")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("reduced motion and phones use a static composition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("studio-poster")).toBeVisible();
  await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
  await page
    .getByTestId("showcase-sideout")
    .getByRole("tab", { name: "Wallet", exact: true })
    .click();
  await expect(
    page.getByTestId("showcase-sideout").getByRole("tabpanel"),
  ).toContainText("Wallet");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const sideout = page.getByTestId("showcase-sideout");
  await sideout.getByRole("tab", { name: "Wallet", exact: true }).click();
  const incoming = sideout.locator(".showcase-image").last();
  expect(
    await incoming.evaluate((element) => getComputedStyle(element).opacity),
  ).toBe("1");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator("#hero").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
});

test("WebGL initialization failure retains the poster and useful content", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type === "webgl" || type === "webgl2") return null;
      return Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "unavailable",
  );
  await expect(page.getByTestId("studio-poster")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Arjun Yadav",
  );
  const sideout = page.getByTestId("showcase-sideout");
  await sideout.getByRole("tab", { name: "Wallet", exact: true }).click();
  expect(
    await sideout
      .locator(".showcase-image")
      .last()
      .evaluate((element) => getComputedStyle(element).opacity),
  ).toBe("1");
});

test("motion can be paused without losing content and resumed", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "static",
  );
  await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Resume motion" }),
  ).toHaveAttribute("aria-pressed", "true");
  const sideout = page.getByTestId("showcase-sideout");
  await sideout.getByRole("tab", { name: "Wallet", exact: true }).click();
  expect(
    await sideout
      .locator(".showcase-image")
      .last()
      .evaluate((element) => getComputedStyle(element).opacity),
  ).toBe("1");
  await page.getByRole("button", { name: "Resume motion" }).click();
  await page.locator("#hero").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Pause motion" })).toHaveCount(
    0,
  );
  await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
});

test("the Three.js scene stops rendering offscreen or hidden and wakes on return", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const state = window as typeof window & {
      studioDrawCalls: number;
      studioHidden: boolean;
    };
    state.studioDrawCalls = 0;
    state.studioHidden = false;
    // Headless pages stay visible; exercise the browser visibility event explicitly.
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => state.studioHidden,
    });
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      state.studioDrawCalls += 1;
      return Reflect.apply(draw, this, args);
    };
  });
  const calls = () =>
    page.evaluate(
      () =>
        (window as typeof window & { studioDrawCalls: number }).studioDrawCalls,
    );
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await page.waitForTimeout(2300);
  expect(await calls()).toBeGreaterThan(0);
  await page.evaluate(() => {
    (window as typeof window & { studioHidden: boolean }).studioHidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const hidden = await calls();
  await page.mouse.move(1200, 180);
  await page.waitForTimeout(400);
  expect(await calls()).toBe(hidden);
  await page.evaluate(() => {
    (window as typeof window & { studioHidden: boolean }).studioHidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect.poll(calls).toBeGreaterThan(hidden);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const heroCanvas = page.getByTestId("studio-canvas");
  const offscreen = Number(await heroCanvas.getAttribute("data-frame"));
  await page.mouse.move(200, 200);
  await page.waitForTimeout(450);
  // Other chapters now render legitimately; the offscreen hero must still stop.
  expect(Number(await heroCanvas.getAttribute("data-frame"))).toBe(offscreen);
  await expect(heroCanvas).toHaveAttribute("data-rendering", "false");
  await page.locator("#hero").scrollIntoViewIfNeeded();
  await expect
    .poll(async () => Number(await heroCanvas.getAttribute("data-frame")))
    .toBeGreaterThan(offscreen);
});

test("a missing screen texture falls back to the composed poster", async ({
  page,
}) => {
  await page.route("**/studio/sideout-customer.webp", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "unavailable",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
  await expect(page.getByTestId("studio-poster")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Explore my work" }),
  ).toBeVisible();
});

for (const width of [375, 1440]) {
  test(`screenshot viewer preserves keyboard focus and scroll at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 375 ? 812 : 900 });
    await page.goto("/");
    const expand = page.getByRole("button", {
      name: "Expand Sideout screenshot",
    });
    if (width < 768) {
      await page.getByTestId("showcase-sideout").scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          page
            .locator("#sideout-panel .showcase-image img")
            .evaluate((element: HTMLImageElement) => element.currentSrc),
        )
        .toMatch(/sideout-customer-(480|800)\.webp$/);
    }
    await expand.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Close screenshot" }),
    ).toBeFocused();
    await expect(dialog.getByRole("heading")).toHaveText("Sideout / Customer");
    await dialog.getByRole("button", { name: "Next screenshot" }).click();
    await expect(dialog.getByRole("heading")).toHaveText("Sideout / Wallet");
    await dialog
      .getByRole("button", { name: "Next screenshot" })
      .press("ArrowRight");
    await expect(dialog.getByRole("heading")).toHaveText("Sideout / Operator");
    await dialog.getByRole("button", { name: "Previous screenshot" }).click();
    await expect(dialog.getByRole("heading")).toHaveText("Sideout / Wallet");
    await expect(dialog.getByRole("img")).toHaveAttribute(
      "src",
      "/studio/sideout-wallet.webp",
    );
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      "hidden",
    );
    await dialog.getByRole("button", { name: "Close screenshot" }).press("Tab");
    expect(
      await dialog.evaluate((element) =>
        element.contains(document.activeElement),
      ),
    ).toBeTruthy();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    expect(
      await dialog.evaluate(
        (element) => element.scrollWidth - element.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(expand).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    await expect(
      page
        .getByTestId("showcase-sideout")
        .getByRole("tab", { name: "Wallet", exact: true }),
    ).toHaveAttribute("aria-selected", "true");
    await page
      .getByRole("button", { name: "Expand DraftLens screenshot" })
      .click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Next screenshot" })
      .click();
    await expect(page.getByRole("dialog").getByRole("heading")).toHaveText(
      "DraftLens / Report",
    );
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Close screenshot" })
      .click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
  });
}

test.describe("static HTML", () => {
  test.use({ javaScriptEnabled: false });
  test("identity, project evidence, writing, and contact work without JavaScript", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Arjun Yadav",
    );
    await expect(page.getByTestId("studio-poster")).toBeVisible();
    await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "arjuny@mun.ca", exact: true }),
    ).toHaveAttribute("href", "mailto:arjuny@mun.ca");
    await page
      .getByTestId("showcase-sideout")
      .getByRole("link", { name: "Read case study" })
      .click();
    await expect(page).toHaveURL(/\/projects\/sideout$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sideout");
    await page.goto("/blog");
    await page
      .getByRole("link", {
        name: "Rebuilding The Portfolio As Product Cinema",
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(/\/blog\/portfolio-v2-product-cinema$/);
    await expect(page.locator(".article-prose")).toBeVisible();
    await page
      .getByRole("link", { name: "Back to writing", exact: true })
      .click();
    await expect(page).toHaveURL(/\/blog$/);
  });
});

for (const width of [375, 768, 1440, 1920]) {
  test(`editorial routes stay readable at ${width}px with themes and enlarged text`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: width < 768 ? 812 : 900 });
    for (const route of [
      "/blog",
      "/blog/portfolio-v2-product-cinema",
      "/projects/sideout",
      "/projects/draftlens",
    ]) {
      const response = await page.goto(route);
      expect(response?.ok()).toBeTruthy();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      for (const dark of [false, true]) {
        await page.evaluate((value) => {
          document.documentElement.classList.toggle("dark", value);
          document.documentElement.style.fontSize = "200%";
        }, dark);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
          ),
        ).toBeLessThanOrEqual(1);
      }
      await page.evaluate(() => {
        document.documentElement.classList.remove("dark");
        document.documentElement.style.fontSize = "100%";
      });
      const name = route.split("/").filter(Boolean).join("-");
      await page.screenshot({
        path: testInfo.outputPath(`${name}-${width}.png`),
        fullPage: true,
      });
    }
    await page.goto("/blog");
    await page
      .getByRole("link", {
        name: "Rebuilding The Portfolio As Product Cinema",
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(/\/blog\/portfolio-v2-product-cinema$/);
    await page
      .getByRole("link", { name: "Back to writing", exact: true })
      .click();
    await page.getByRole("link", { name: "Back home", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Arjun Yadav",
    );
  });
}

test("desktop screenshot choreography loads near the project and settles cleanly", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  await page.waitForTimeout(2300);
  const sideout = page.getByTestId("showcase-sideout");
  await sideout.scrollIntoViewIfNeeded();
  await expect(
    sideout.locator('.showcase-screen[data-motion-state="animated"]'),
  ).toBeVisible();
  await expect(sideout.locator(".showcase-screen")).toHaveCount(1);
  const screen = sideout.locator(
    '.showcase-screen[data-motion-state="animated"]',
  );
  await screen.evaluate((element) => {
    // Capture insertion before browser scheduling can skip intermediate frames.
    const observer = new MutationObserver(() => {
      const incoming = Array.from(
        element.querySelectorAll(".showcase-image"),
      ).find(
        (image) =>
          image.querySelector("img")?.getAttribute("src") ===
          "/studio/sideout-wallet.webp",
      );
      if (!incoming) return;
      element.setAttribute(
        "data-incoming-opacity",
        getComputedStyle(incoming).opacity,
      );
      element.setAttribute(
        "data-transition-images",
        String(element.querySelectorAll(".showcase-image").length),
      );
      observer.disconnect();
    });
    observer.observe(element, { childList: true, subtree: true });
  });
  await sideout.getByRole("tab", { name: "Wallet", exact: true }).click();
  await expect(screen).toHaveAttribute("data-transition-images", "2");
  const opacity = Number(await screen.getAttribute("data-incoming-opacity"));
  expect(opacity).toBeLessThan(1);
  await expect(sideout.locator(".showcase-image")).toHaveCount(1);
  await expect(sideout.locator(".showcase-image img")).toHaveAttribute(
    "src",
    "/studio/sideout-wallet.webp",
  );
  await expect(sideout.locator(".showcase-image")).toHaveCSS("opacity", "1");
  await sideout.getByRole("tabpanel").screenshot({
    path: testInfo.outputPath("wallet-settled.png"),
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(sideout.locator(".showcase-screen")).toHaveAttribute(
    "data-motion-state",
    "static",
  );
  await sideout.getByRole("tab", { name: "Operator", exact: true }).click();
  await expect(sideout.locator(".showcase-image")).toHaveCount(1);
  expect(
    await sideout
      .locator(".showcase-image")
      .evaluate((element) => getComputedStyle(element).opacity),
  ).toBe("1");
});

test("rapid screenshot changes leave only the current image and stable geometry", async ({
  page,
}) => {
  await page.goto("/");
  const sideout = page.getByTestId("showcase-sideout");
  await sideout.getByRole("tabpanel").scrollIntoViewIfNeeded();
  const screen = sideout.locator(
    '.showcase-screen[data-motion-state="animated"]',
  );
  await expect(screen).toBeVisible({ timeout: 15000 });
  await expect(sideout.locator(".showcase-screen")).toHaveCount(1);
  const dimensions = () =>
    screen.evaluate((element: HTMLElement) => ({
      width: element.offsetWidth,
      height: element.offsetHeight,
    }));
  const initial = await dimensions();
  expect(initial.width).toBeGreaterThan(0);
  expect(initial.height).toBeGreaterThan(0);
  for (const name of ["Wallet", "Operator", "Customer", "Operator"]) {
    await sideout.getByRole("tab", { name, exact: true }).click();
  }
  await expect(sideout.locator(".showcase-image")).toHaveCount(1);
  await expect(sideout.locator(".showcase-image img")).toHaveAttribute(
    "src",
    "/studio/sideout-operator.webp",
  );
  // Perspective changes projected bounds, not the reserved layout dimensions.
  expect(await dimensions()).toEqual(initial);
});

for (const width of [375, 768, 1440, 1920]) {
  test(`live hero and paused layout at ${width}px in both themes`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: width < 768 ? 812 : 900 });
    await page.goto("/");
    await page
      .getByTestId("studio-poster")
      .locator("img")
      .evaluate((image: HTMLImageElement) => image.decode());
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    if (width >= 768) {
      await expect(page.getByTestId("studio-surface")).toHaveAttribute(
        "data-scene-state",
        "ready",
        { timeout: 15000 },
      );
      await page.waitForTimeout(2400);
    }
    const workHeadingTop = await page
      .locator(".work-introduction h2")
      .evaluate((element) => element.getBoundingClientRect().top);
    expect(workHeadingTop).toBeLessThan(page.viewportSize()!.height);
    if (width >= 768) {
      await page.getByRole("button", { name: "Pause motion" }).click();
      await expect(page.locator("canvas[data-kind]")).toHaveCount(0);
    }
    // Review the complete, paused composition as well as the live hero above.
    for (const field of await page.locator(".spatial-chapter").all()) {
      await field.scrollIntoViewIfNeeded();
      await field
        .locator("img")
        .evaluate((image: HTMLImageElement) => image.decode());
    }
    await page.locator("#hero").scrollIntoViewIfNeeded();
    for (const theme of ["light", "dark"]) {
      await page.evaluate(
        (value) =>
          document.documentElement.classList.toggle("dark", value === "dark"),
        theme,
      );
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      await page.screenshot({
        path: testInfo.outputPath(`${width}-${theme}.png`),
        fullPage: true,
      });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
      const markFits = await page
        .locator(".studio-brand-mark")
        .evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return (
            range.getBoundingClientRect().width <=
            element.getBoundingClientRect().width
          );
        });
      expect(markFits).toBeTruthy();
      if (width < 768) {
        await page.getByLabel("Navigation menu", { exact: true }).click();
        const resumeRight = await page
          .locator(".studio-mobile-links a")
          .last()
          .evaluate((element) => element.getBoundingClientRect().right);
        expect(resumeRight).toBeLessThanOrEqual(width);
        await page
          .getByLabel("Navigation menu", { exact: true })
          .press("Escape");
      }
      await page.screenshot({
        path: testInfo.outputPath(`${width}-${theme}-text-200.png`),
        fullPage: true,
      });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "100%";
      });
    }
  });
}
