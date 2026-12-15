import { expect, test } from "@playwright/test";
import sharp from "sharp";

function contrastRatio(foreground: string, background: string) {
  const luminance = (color: string) => {
    const channels = color
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number);
    const linear = channels.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const values = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("3D coastal world renders, tour rail navigates, inspector switches surfaces, and Map/Explore/Index work", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Arjun Yadav",
  );

  const canvasWrap = page.locator(".world-canvas-wrap");
  await expect(canvasWrap).toHaveAttribute("data-world-ready", "true", {
    timeout: 15000,
  });
  const worldCanvas = page.getByTestId("world-3d-canvas");
  await expect(worldCanvas).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(1);

  const canvasPng = await worldCanvas.screenshot();
  const { data, info } = await sharp(canvasPng)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const colors = new Set<string>();
  for (let i = 0; i < data.length; i += 96) {
    if (data[i + 3] > 20) {
      colors.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
    }
  }
  expect(info.width).toBeGreaterThan(600);
  expect(colors.size).toBeGreaterThan(40);

  // Progress rail navigation
  await page.getByRole("button", { name: "Jump to Sideout" }).click();
  await expect(page.locator(".world-shell")).toHaveAttribute(
    "data-active-stop",
    "sideout",
  );

  // Sideout surface inspector + tabs + zoom lightbox
  await page
    .getByTestId("showcase-sideout")
    .getByRole("button", { name: "Inspect surfaces" })
    .click();
  const inspector = page.getByTestId("product-inspector");
  await expect(inspector).toBeVisible();
  await expect(
    inspector.getByRole("tab", { name: "Customer app", exact: true }),
  ).toHaveAttribute("aria-selected", "true");

  await inspector.getByRole("tab", { name: "Wallet", exact: true }).click();
  await expect(inspector.getByRole("tabpanel")).toContainText("Wallet");
  await inspector
    .getByRole("tab", { name: "Wallet", exact: true })
    .press("ArrowRight");
  await expect(
    inspector.getByRole("tab", { name: "Operator console", exact: true }),
  ).toBeFocused();

  await inspector
    .getByRole("button", { name: /Expand Sideout Operator console/i })
    .click();
  await expect(
    page.getByRole("dialog", { name: /Sideout — Operator console/i }),
  ).toBeVisible();
  await page.keyboard.press("Escape");

  await inspector
    .getByRole("button", { name: "Step outside inspector" })
    .click();
  await expect(inspector).not.toBeVisible();

  // Map mode + pins
  await page.getByRole("button", { name: "Map", exact: true }).click();
  await expect(page.locator(".world-shell")).toHaveAttribute(
    "data-world-mode",
    "map",
  );
  await expect(page.locator(".world-pin")).toHaveCount(4);
  await page.getByRole("button", { name: "Close map", exact: true }).click();

  // Explore 3D mode + telemetry HUD
  await page.getByRole("button", { name: "Explore 3D", exact: true }).click();
  await expect(page.locator(".world-shell")).toHaveAttribute(
    "data-world-mode",
    "explore",
  );
  await expect(page.locator(".explore-hud")).toBeVisible();
  await page
    .getByRole("button", { name: "Back to tour", exact: true })
    .click();

  // Directory Index dialog
  await page.getByRole("button", { name: "Index", exact: true }).click();
  const indexSheet = page.getByTestId("index-sheet");
  await expect(indexSheet).toBeVisible();
  await expect(indexSheet).toContainText("Sideout");
  await expect(indexSheet).toContainText("DraftLens");
  await page.getByRole("button", { name: "Close directory" }).click();

  expect(errors).toEqual([]);
});

test("desktop scrolling down and back up over open 3D water moves cleanly without getting stuck", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".world-canvas-wrap")).toHaveAttribute(
    "data-world-ready",
    "true",
    { timeout: 15000 },
  );

  // Move mouse over open 3D ocean (outside the right-side cards)
  await page.mouse.move(360, 450);

  await page.mouse.wheel(0, 950);
  await page.waitForTimeout(250);
  await page.mouse.wheel(0, 950);

  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(1200);
  await expect(page.locator(".world-shell")).toHaveAttribute(
    "data-active-stop",
    "draftlens",
  );

  // Map open & close preserves scroll stop
  const savedY = await page.evaluate(() => window.scrollY);
  await page.getByRole("button", { name: "Map", exact: true }).click();
  await expect(page.locator(".world-shell")).toHaveAttribute(
    "data-world-mode",
    "map",
  );
  await page.getByRole("button", { name: "Close map", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(savedY - 50);
  await expect(page.locator(".world-shell")).toHaveAttribute(
    "data-active-stop",
    "draftlens",
  );

  // Scroll cleanly back up to top over open water
  await page.mouse.wheel(0, -950);
  await page.waitForTimeout(250);
  await page.mouse.wheel(0, -950);
  await page.waitForTimeout(200);
  await page.mouse.wheel(0, -200);

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator(".world-shell")).toHaveAttribute(
    "data-active-stop",
    "start",
  );
});

test("3D world falls back cleanly on mobile and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("world-3d-canvas")).toHaveCount(0);
  await expect(page.getByTestId("world-chart-fallback")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByTestId("world-3d-canvas")).toHaveCount(0);
  await expect(page.getByTestId("world-chart-fallback")).toBeVisible();
});

test("capabilities expand and copy email works", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Jump to St. John's" }).click();
  const firstDisclosure = page.locator(".capability-list details").first();
  await firstDisclosure.locator("summary").click();
  await expect(firstDisclosure).toHaveAttribute("open", "");
  await expect(firstDisclosure.locator(".capability-body")).toContainText(
    "TypeScript",
  );
  await firstDisclosure.locator("summary").press("Enter");
  await expect(firstDisclosure).not.toHaveAttribute("open");

  await page.getByRole("button", { name: "Jump to Dispatch" }).click();
  await page.context().grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
});

test("Day/Night theme defaults to Day, persists, and survives blocked localStorage", async ({
  page,
}) => {
  await page.goto("/");
  const initialDark = await page
    .locator("html")
    .evaluate((node) => node.classList.contains("dark"));
  expect(initialDark).toBe(false);

  await page.getByRole("button", { name: "Toggle color theme" }).click();
  const toggledDark = await page
    .locator("html")
    .evaluate((node) => node.classList.contains("dark"));
  expect(toggledDark).toBe(true);

  await page.reload();
  expect(
    await page
      .locator("html")
      .evaluate((node) => node.classList.contains("dark")),
  ).toBe(true);

  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  expect(errors).toEqual([]);
});

test("mobile menu supports keyboard Escape and focus restoration", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.getByLabel("Navigation menu", { exact: true });
  await menu.focus();
  await menu.press("Enter");
  await expect(page.locator(".mobile-menu")).toHaveAttribute("open", "");
  await expect(
    page
      .locator("#mobile-navigation")
      .getByRole("link", { name: "Work", exact: true }),
  ).toBeVisible();
  await menu.press("Escape");
  await expect(page.locator(".mobile-menu")).not.toHaveAttribute("open");
  await expect(menu).toBeFocused();
});

test.describe("static HTML without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("navigation, case studies, writing, resume, and 404s work without JavaScript", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Arjun Yadav",
    );
    await expect(page.getByTestId("world-chart-fallback")).toBeVisible();

    await page
      .getByTestId("showcase-sideout")
      .getByRole("link", { name: "Case study" })
      .click();
    await expect(page).toHaveURL(/\/projects\/sideout$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sideout");

    await page.goto("/projects/draftlens");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "DraftLens",
    );

    await page.goto("/blog");
    await page
      .getByRole("link", {
        name: "Sideout Turned A Pickleball Venue Into A Product System",
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(
      /\/blog\/sideout-from-venue-to-operating-system$/,
    );
    await expect(page.locator(".editorial-prose")).toBeVisible();

    const resume = await page.request.get("/resume.pdf");
    expect(resume.ok()).toBeTruthy();
    expect(resume.headers()["content-type"]).toContain("application/pdf");

    const missingBlog = await page.goto("/blog/missing-post");
    expect(missingBlog?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const missingProject = await page.goto("/projects/missing-project");
    expect(missingProject?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

for (const theme of ["light", "dark"] as const) {
  for (const width of [375, 768, 1440, 1920]) {
    test(`responsive layout, 200% text resize, and contrast pass in ${theme} at ${width}px`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setViewportSize({
        width,
        height: width <= 768 ? 812 : 900,
      });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(
        (value) => localStorage.setItem("theme", value),
        theme,
      );
      await page.goto("/");
      if (theme === "dark") {
        await expect(page.locator("html")).toHaveClass(/\bdark\b/);
      } else {
        await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
      }

      const colors = await page.evaluate(() => {
        const read = (selector: string, prop: "color" | "backgroundColor") =>
          getComputedStyle(document.querySelector(selector)!)[prop];
        return {
          asideBg: read(".start-aside", "backgroundColor"),
          heroRole: read(".hero-role", "color"),
          sideoutBg: read(".theme-sideout", "backgroundColor"),
          sideoutText: read(".theme-sideout .card-summary", "color"),
          sideoutNote: read(".theme-sideout .honesty-note", "color"),
        };
      });

      expect(
        contrastRatio(colors.heroRole, colors.asideBg),
        JSON.stringify(colors),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(colors.sideoutText, colors.sideoutBg),
        JSON.stringify(colors),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(colors.sideoutNote, colors.sideoutBg),
        JSON.stringify(colors),
      ).toBeGreaterThanOrEqual(4.5);

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);

      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
}
