import { expect, test } from "@playwright/test";

test("the optional film loads on demand, renders real pixels, and supports playback and keyboard dismissal", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const trigger = page.getByRole("button", {
    name: "Play Sideout product film",
    exact: true,
  });
  await expect(page.getByTestId("product-film")).toHaveCount(0);
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Sideout / Product film" });
  const film = page.getByTestId("product-film");
  await expect(dialog).toBeVisible();
  await expect(
    page.locator('canvas[data-kind][data-rendering="true"]'),
  ).toHaveCount(0);
  await expect(film).toHaveAttribute("data-playing", "true", {
    timeout: 15000,
  });
  await dialog
    .getByRole("button", { name: "Pause product film", exact: true })
    .click();
  await expect(film).toHaveAttribute("data-playing", "false");
  const position = dialog.getByRole("slider", { name: "Film position" });
  await position.fill("45");
  await expect(film).toHaveAttribute("data-frame", "45");
  const canvas = film.locator('[data-film-shot="Customer"] canvas').first();
  await expect
    .poll(async () =>
      canvas.evaluate((element: HTMLCanvasElement) => {
        const context = element.getContext("2d");
        if (!context || !element.width || !element.height) return 0;
        const pixels = context.getImageData(
          0,
          0,
          element.width,
          element.height,
        ).data;
        const colors = new Set<string>();
        for (let i = 0; i < pixels.length; i += 128) {
          if (pixels[i + 3] > 0)
            colors.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`);
        }
        return colors.size;
      }),
    )
    .toBeGreaterThan(30);
  await dialog.screenshot({ path: testInfo.outputPath("film-customer.png") });
  await position.fill("135");
  await expect(film.locator('[data-film-shot="Wallet"]')).toBeVisible();
  await expect(
    dialog.getByText("Value beyond the booking.", { exact: true }),
  ).toBeVisible();
  await dialog.screenshot({ path: testInfo.outputPath("film-wallet.png") });
  await position.fill("225");
  await expect(film.locator('[data-film-shot="Operator"]')).toBeVisible();
  await expect(
    dialog.getByText("Request approvals", { exact: true }),
  ).toBeVisible();
  await dialog.screenshot({ path: testInfo.outputPath("film-operator.png") });
  await dialog
    .getByRole("button", { name: "Restart product film", exact: true })
    .click();
  await expect(film).toHaveAttribute("data-playing", "true");
  await dialog
    .getByRole("button", { name: "Pause product film", exact: true })
    .click();
  await position.fill("269");
  await expect(film).toHaveAttribute("data-frame", "269");
  await expect(film).toHaveAttribute("data-playing", "false");
  await position.fill("260");
  await dialog
    .getByRole("button", { name: "Play product film", exact: true })
    .click();
  await expect(film).toHaveAttribute("data-frame", "269");
  await expect(film).toHaveAttribute("data-playing", "false");
  const close = dialog.getByRole("button", {
    name: "Close product film",
    exact: true,
  });
  await close.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(position).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(film).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
  await expect(
    page
      .getByTestId("showcase-sideout")
      .getByRole("tab", { name: "Customer", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  expect(errors).toEqual([]);
});

test("the film pauses on hidden tabs and reduced motion while preserving still-frame navigation", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Play Sideout product film", exact: true })
    .click();
  const film = page.getByTestId("product-film");
  await expect(film).toHaveAttribute("data-playing", "true", {
    timeout: 15000,
  });
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(film).toHaveAttribute("data-playing", "false");
  const paused = await film.getAttribute("data-frame");
  await page.waitForTimeout(150);
  expect(await film.getAttribute("data-frame")).toBe(paused);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page
    .getByRole("button", { name: "Play product film", exact: true })
    .click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(film).toHaveAttribute("data-playing", "false");
  await expect(
    page.getByRole("button", { name: "Play product film", exact: true }),
  ).toBeDisabled();
  await page.getByRole("slider", { name: "Film position" }).fill("225");
  await expect(film.locator('[data-film-shot="Operator"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", {
      name: "Play Sideout product film",
      exact: true,
    }),
  ).toHaveCount(0);
});

test("a failed film chunk leaves a dismissible recovery state and usable screenshots", async ({
  page,
}) => {
  await page.goto("/");
  const sideout = page.getByTestId("showcase-sideout");
  await sideout.getByRole("tabpanel").scrollIntoViewIfNeeded();
  await expect(
    sideout.locator('.showcase-screen[data-motion-state="animated"]'),
  ).toBeVisible({ timeout: 15000 });
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  const trigger = page.getByRole("button", {
    name: "Play Sideout product film",
    exact: true,
  });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Sideout / Product film" });
  await expect(dialog.getByRole("alert")).toContainText("could not load");
  await dialog
    .getByRole("button", { name: "Close product film", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await sideout.getByRole("tab", { name: "Wallet", exact: true }).click();
  await expect(sideout.locator(".showcase-image")).toHaveCount(1);
  await expect(sideout.locator(".showcase-image img")).toHaveAttribute(
    "src",
    "/studio/sideout-wallet.webp",
  );
});

test("the film remains contained with both themes, enlarged text, and short desktop viewports", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  for (const width of [768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 700 });
    for (const dark of [false, true]) {
      await page.evaluate((value) => {
        document.documentElement.classList.toggle("dark", value);
        document.documentElement.style.fontSize = "200%";
      }, dark);
      await page
        .getByRole("button", { name: "Play Sideout product film", exact: true })
        .click();
      const dialog = page.getByRole("dialog", {
        name: "Sideout / Product film",
      });
      await expect(page.getByTestId("product-film")).toBeVisible();
      const bounds = await dialog.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(700);
      await dialog.getByRole("slider", { name: "Film position" }).focus();
      await expect(
        dialog.getByRole("button", { name: "Close product film", exact: true }),
      ).toBeInViewport();
      await dialog.screenshot({
        path: testInfo.outputPath(
          `film-${width}-${dark ? "dark" : "light"}-text-200.png`,
        ),
      });
      await page.keyboard.press("Escape");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
    }
  }
});

for (const reduced of [false, true]) {
  test(`phone and reduced-motion paths do not load the film runtime (${reduced ? "reduced desktop" : "phone"})`, async ({
    page,
  }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    else await page.setViewportSize({ width: 375, height: 812 });
    const remoteFonts: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("fonts.gstatic.com"))
        remoteFonts.push(request.url());
    });
    await page.goto("/");
    const sideout = page.getByTestId("showcase-sideout");
    await sideout.scrollIntoViewIfNeeded();
    await expect(
      page.getByRole("button", {
        name: "Play Sideout product film",
        exact: true,
      }),
    ).toHaveCount(0);
    await expect(page.getByTestId("product-film")).toHaveCount(0);
    await expect(sideout.locator(".showcase-screen")).toHaveAttribute(
      "data-motion-state",
      "static",
    );
    await sideout.getByRole("tab", { name: "Wallet", exact: true }).click();
    await expect(sideout.locator(".showcase-image")).toHaveCount(1);
    expect(remoteFonts).toEqual([]);
  });
}
