import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"] as const) {
  for (const width of [375, 768, 935, 1440, 1920]) {
    test(`all display type enlarges and reflows at 200% text size, ${theme} ${width}px`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({
        width,
        height: width === 935 ? 524 : width === 375 ? 812 : 900,
      });
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: theme });
      await page.goto("/");
      await expect(page.locator("html")).toHaveClass(
        theme === "dark" ? /dark/ : /^(?!.*dark)/,
      );
      await page.evaluate(() => document.fonts.ready);
      const headings = page.locator(
        "main h1, main h2, main h3, .hero-role, .hero-availability, .next-action",
      );
      const originalSizes = await headings.evaluateAll((elements) =>
        elements.map((element) =>
          parseFloat(getComputedStyle(element).fontSize),
        ),
      );
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      const enlargedSizes = await headings.evaluateAll((elements) =>
        elements.map((element) =>
          parseFloat(getComputedStyle(element).fontSize),
        ),
      );
      for (const [index, size] of originalSizes.entries()) {
        expect(enlargedSizes[index]).toBeCloseTo(size * 2, 1);
      }
      const defects = await page.evaluate(() => {
        const issues: string[] = [];
        for (const element of document.querySelectorAll<HTMLElement>(
          "main h1, main h2, main h3, .studio-brand, .showcase-tabs, .contact-bottom a",
        )) {
          const box = element.getBoundingClientRect();
          if (!box.width || !box.height) continue;
          if (element.scrollWidth > element.clientWidth + 2)
            issues.push(
              `${element.className || element.tagName}: internal clipping`,
            );
          if (box.left < -1 || box.right > innerWidth + 1)
            issues.push(
              `${element.className || element.tagName}: outside viewport`,
            );
        }
        const title = document
          .querySelector(".hero-identity")!
          .getBoundingClientRect();
        const art = document
          .querySelector(".field-shell")!
          .getBoundingClientRect();
        const actions = document
          .querySelector(".hero-introduction")!
          .getBoundingClientRect();
        const hero = document
          .querySelector(".kinetic-hero")!
          .getBoundingClientRect();
        if (title.bottom > art.top + 1 || art.bottom > actions.top + 1)
          issues.push("hero text overlaps artwork");
        if (actions.bottom > hero.bottom + 1)
          issues.push("hero actions are clipped by the section");
        const brand = document
          .querySelector(".studio-brand")!
          .getBoundingClientRect();
        const tools = document
          .querySelector(".studio-nav-tools")!
          .getBoundingClientRect();
        if (
          brand.bottom > tools.top &&
          tools.bottom > brand.top &&
          brand.right > tools.left
        )
          issues.push("header controls overlap the identity");
        if (document.documentElement.scrollWidth > innerWidth)
          issues.push("horizontal page overflow");
        return issues;
      });
      expect(defects).toEqual([]);
      await page.screenshot({
        path: testInfo.outputPath("text-200.png"),
        fullPage: true,
      });
      const wallet = page
        .getByTestId("showcase-sideout")
        .getByRole("tab", { name: "Wallet", exact: true });
      await wallet.click();
      await expect(wallet).toHaveAttribute("aria-selected", "true");
    });
  }
}
