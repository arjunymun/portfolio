import { expect, test } from "@playwright/test";

test("first load excludes styles from retired portfolio scenes", async ({
  page,
}) => {
  const styles: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "stylesheet")
      styles.push(response.text());
  });
  await page.goto("/");
  const downloaded = (await Promise.all(styles)).join("\n");
  expect(downloaded).toContain(".kinetic-hero");
  expect(downloaded).not.toContain(".cosmic-backdrop");
  expect(downloaded).not.toContain(".horizon-glow");
});

for (const theme of ["light", "dark"]) {
  test(`shared styles survive on writing and unavailable routes (${theme})`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({
      colorScheme: theme === "dark" ? "light" : "dark",
    });
    await page.addInitScript(
      (value) => localStorage.setItem("theme", value),
      theme,
    );
    for (const path of ["/blog/missing", "/projects/missing"]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.locator("body")).toHaveCSS(
        "background-color",
        theme === "dark" ? "rgb(20, 20, 22)" : "rgb(245, 245, 246)",
      );
      const toggle = page.getByRole("button", { name: "Toggle color theme" });
      await expect(
        toggle.locator(theme === "dark" ? ".lucide-sun" : ".lucide-moon"),
      ).toBeVisible();
      await expect(
        toggle.locator(theme === "dark" ? ".lucide-moon" : ".lucide-sun"),
      ).toBeHidden();
      const heading = page.getByRole("heading", { level: 1 });
      await expect(heading).toHaveCSS("font-size", "36px");
      await expect(heading).toHaveCSS("font-family", /Bricolage Grotesque/);
      const back = page.getByRole("link", { name: /^Back to/ });
      await back.focus();
      await expect(back).toHaveCSS("outline-style", "solid");
      await expect(back).toHaveCSS("outline-width", "2px");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await page.screenshot({
      path: testInfo.outputPath(`unavailable-${theme}.png`),
      fullPage: true,
    });
    await page.goto("/blog/draftlens-product-not-demo");
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      theme === "dark" ? "rgb(20, 20, 22)" : "rgb(245, 245, 246)",
    );
    await expect(page.locator(".article-prose")).toHaveCSS("max-width", "none");
    await expect(page.locator(".article-prose h2").first()).toHaveCSS(
      "font-family",
      /Bricolage Grotesque/,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath(`writing-${theme}.png`),
      fullPage: true,
    });
  });
}

test("home section navigation does not prefetch the current route", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const currentRouteFetches: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname === "/" && url.searchParams.has("_rsc")) {
      currentRouteFetches.push(url.href);
    }
  });
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "static",
  );
  await page.waitForTimeout(2000);
  expect(currentRouteFetches).toEqual([]);
  await page
    .getByRole("link", { name: "Explore my work", exact: true })
    .click();
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator("#work")).toBeInViewport();
  expect(currentRouteFetches).toEqual([]);
});

test("theme controls still work when preference storage is unavailable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    for (const method of ["getItem", "setItem"]) {
      Object.defineProperty(Storage.prototype, method, {
        value: () => {
          throw new DOMException("Storage is unavailable", "SecurityError");
        },
      });
    }
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/blog/missing");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(20, 20, 22)",
  );
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(245, 245, 246)",
  );
  await expect(page.locator(".lucide-moon")).toBeVisible();
  expect(errors).toEqual([]);
});

for (const reduced of [false, true]) {
  test(`static first load excludes the film and Three runtime (${reduced ? "reduced desktop" : "phone"})`, async ({
    page,
  }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    else await page.setViewportSize({ width: 375, height: 812 });
    const scripts: Promise<string>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script")
        scripts.push(response.text());
    });
    await page.goto("/");
    const poster = page.getByTestId("studio-poster").locator("img");
    await expect(poster).toHaveAttribute("loading", "eager");
    await expect(poster).toHaveAttribute("fetchpriority", "high");
    await expect
      .poll(() =>
        poster.evaluate(
          (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
        ),
      )
      .toBe(true);
    await page
      .getByTestId("showcase-sideout")
      .getByRole("tabpanel")
      .scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const downloaded = (await Promise.all(scripts)).join("\n");
    expect(downloaded).not.toContain("data-film-shot");
    expect(downloaded).not.toContain("THREE.WebGLRenderer");
    await expect(page.getByTestId("studio-canvas")).toHaveCount(0);
    await expect(page.getByTestId("product-film")).toHaveCount(0);
  });
}
