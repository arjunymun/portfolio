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

test("hero 3D sculpture renders on desktop, respects single-canvas restraint, and ProductDeck switches screens", async ({
  page,
}) => {
  const errors: string[] = [];
  const requestedUrls: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (req) => requestedUrls.push(req.url()));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Arjun Yadav",
  );

  const visualStage = page.locator(".hero-visual-stage");
  await expect(visualStage).toHaveAttribute("data-3d-ready", "true", {
    timeout: 15000,
  });
  const heroCanvas = page.getByTestId("hero-3d-canvas");
  await expect(heroCanvas).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(1);

  const canvasPng = await heroCanvas.screenshot();
  const { data, info } = await sharp(canvasPng)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const colors = new Set<string>();
  for (let i = 0; i < data.length; i += 64) {
    if (data[i + 3] > 16) {
      colors.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
    }
  }
  expect(info.width).toBeGreaterThan(200);
  expect(colors.size).toBeGreaterThan(20);

  const deck = page.getByTestId("product-deck");
  await expect(deck).toBeVisible();
  await expect(deck).toHaveAttribute("data-active-id", "sideout-customer");

  const operatorTab = deck.getByRole("tab", { name: /Operator console/i });
  await operatorTab.click();
  await expect(operatorTab).toHaveAttribute("aria-selected", "true");
  await expect(deck).toHaveAttribute("data-active-id", "sideout-operator");
  await expect(deck.locator(".deck-counter")).toContainText("2 / 5");
  await expect(deck.locator(".deck-case-link")).toHaveAttribute(
    "href",
    "/projects/sideout",
  );

  await operatorTab.press("ArrowRight");
  const reportTab = deck.getByRole("tab", { name: /Analysis report/i });
  await expect(reportTab).toBeFocused();
  await expect(reportTab).toHaveAttribute("aria-selected", "true");
  await expect(deck).toHaveAttribute("data-active-id", "draftlens-report");
  await expect(deck.locator(".deck-case-link")).toHaveAttribute(
    "href",
    "/projects/draftlens",
  );

  await reportTab.press("ArrowLeft");
  await expect(operatorTab).toBeFocused();
  await expect(deck).toHaveAttribute("data-active-id", "sideout-operator");

  const expandBtn = deck.getByRole("button", { name: /Expand Sideout/i });
  await expandBtn.click();
  const dialog = page.getByRole("dialog", { name: /Sideout — Operator console/i });
  await expect(dialog).toBeVisible();
  await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe(
    "hidden",
  );

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(expandBtn).toBeFocused();
  await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe(
    "",
  );

  expect(
    requestedUrls.some((url) => /studio-environment\.exr/i.test(url)),
  ).toBe(false);
  expect(errors).toEqual([]);
});

test("hero 3D falls back cleanly on mobile and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("hero-3d-canvas")).toHaveCount(0);
  await expect(page.getByTestId("hero-visual-fallback")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByTestId("hero-3d-canvas")).toHaveCount(0);
  await expect(page.getByTestId("hero-visual-fallback")).toBeVisible();
});

test("work showcases switch tabs, copy email works, and capability disclosures expand", async ({
  page,
}) => {
  await page.goto("/");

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
    sideout.getByRole("tab", { name: "Operator console", exact: true }),
  ).toBeFocused();

  const draftlens = page.getByTestId("showcase-draftlens");
  await expect(
    draftlens.getByRole("tab", { name: "Analysis report", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await draftlens.getByRole("tab", { name: "Workspace", exact: true }).click();
  await expect(draftlens.getByRole("tabpanel")).toContainText("Workspace");

  const firstDisclosure = page.locator(".capability-list details").first();
  await firstDisclosure.locator("summary").click();
  await expect(firstDisclosure).toHaveAttribute("open", "");
  await expect(firstDisclosure.locator(".capability-body")).toContainText(
    "TypeScript",
  );
  await firstDisclosure.locator("summary").press("Enter");
  await expect(firstDisclosure).not.toHaveAttribute("open");

  await page.context().grantPermissions(["clipboard-write", "clipboard-read"]);
  const copyBtn = page.getByRole("button", { name: "Copy email" });
  await copyBtn.click();
  await expect(
    page.getByRole("button", { name: "Copied" }),
  ).toBeVisible();
});

test("theme toggle persists and handles blocked localStorage safely", async ({
  page,
}) => {
  await page.goto("/");
  const initialDark = await page
    .locator("html")
    .evaluate((node) => node.classList.contains("dark"));
  expect(initialDark).toBe(true);

  await page.getByRole("button", { name: "Toggle color theme" }).click();
  const toggledDark = await page
    .locator("html")
    .evaluate((node) => node.classList.contains("dark"));
  expect(toggledDark).toBe(!initialDark);

  await page.reload();
  expect(
    await page
      .locator("html")
      .evaluate((node) => node.classList.contains("dark")),
  ).toBe(toggledDark);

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
    await expect(page.getByTestId("product-deck").locator("img").first()).toBeVisible();

    await page
      .getByTestId("showcase-sideout")
      .getByRole("link", { name: "Read case study" })
      .click();
    await expect(page).toHaveURL(/\/projects\/sideout$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sideout");

    await page.goto("/projects/draftlens");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("DraftLens");

    await page.goto("/blog");
    await page
      .getByRole("link", {
        name: "Rebuilding The Portfolio As Product Cinema",
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(/\/blog\/portfolio-v2-product-cinema$/);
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
          paper: read("body", "backgroundColor"),
          ink: read("body", "color"),
          heroRole: read(".hero-role", "color"),
          surface: read(".project-card-primary", "backgroundColor"),
          honesty: read(".project-card-primary .honesty-note", "color"),
        };
      });

      expect(
        contrastRatio(colors.ink, colors.paper),
        JSON.stringify(colors),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(colors.heroRole, colors.paper),
        JSON.stringify(colors),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(colors.honesty, colors.surface),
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
