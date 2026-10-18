import { expect, test } from "@playwright/test";
import sharp from "sharp";

const grounds = {
  sideout: [229, 229, 232],
  proof: [23, 23, 25],
  writing: [232, 232, 235],
};

function contrast(foreground: string, background: string) {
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

for (const theme of ["light", "dark"] as const) {
  for (const width of [375, 1440]) {
    test(`neutral shell and readable project surfaces, ${theme} ${width}px`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: width === 375 ? 812 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(
        (value) => localStorage.setItem("theme", value),
        theme,
      );
      await page.goto("/");
      const colors = await page.evaluate(() => {
        const color = (
          selector: string,
          property: "color" | "backgroundColor",
        ) => getComputedStyle(document.querySelector(selector)!)[property];
        return {
          body: color("body", "backgroundColor"),
          header: color(".studio-header", "backgroundColor"),
          sideout: color(".showcase-sideout", "backgroundColor"),
          stage: color(".showcase-sideout .showcase-stage", "backgroundColor"),
          bodyInk: color("body", "color"),
          secondary: color(".work-introduction > p", "color"),
          projectInk: color(".showcase-sideout .project-summary", "color"),
          projectSecondary: color(
            ".showcase-sideout .project-topline",
            "color",
          ),
          stageInk: color(".showcase-sideout .showcase-stage-caption", "color"),
        };
      });
      const background =
        theme === "dark" ? "rgb(20, 20, 22)" : "rgb(245, 245, 246)";
      expect(colors.body).toBe(background);
      expect(colors.header).toBe(background);
      expect(colors.sideout).toBe("rgb(27, 27, 31)");
      expect(colors.stage).toBe("rgb(229, 229, 232)");
      for (const [foreground, surface] of [
        [colors.bodyInk, colors.body],
        [colors.secondary, colors.body],
        [colors.projectInk, colors.sideout],
        [colors.projectSecondary, colors.sideout],
        [colors.stageInk, colors.stage],
      ])
        expect(contrast(foreground, surface)).toBeGreaterThanOrEqual(4.5);
      await page.locator("#work").scrollIntoViewIfNeeded();
      await page.screenshot({
        path: testInfo.outputPath(`work-${theme}-${width}.png`),
      });
    });
  }
}

test("static chapter posters use the new neutral studio grounds", async () => {
  for (const [kind, expected] of Object.entries(grounds)) {
    for (const suffix of ["", "-compact"]) {
      const pixels = await sharp(`public/studio/spatial-${kind}${suffix}.webp`)
        .extract({ left: 2, top: 2, width: 1, height: 1 })
        .removeAlpha()
        .raw()
        .toBuffer();
      for (const [channel, value] of expected.entries()) {
        expect(
          Math.abs(pixels[channel] - value),
          `${kind}${suffix} channel ${channel}`,
        ).toBeLessThanOrEqual(5);
      }
    }
  }
});

test("live chapter backgrounds match their neutral static fallbacks", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("studio-surface")).toHaveAttribute(
    "data-scene-state",
    "ready",
    { timeout: 15000 },
  );
  for (const [kind, expected] of Object.entries(grounds)) {
    const field = page.getByTestId(`spatial-${kind}`);
    await field.scrollIntoViewIfNeeded();
    await expect(field).toHaveAttribute("data-scene-state", "ready", {
      timeout: 15000,
    });
    const frame = await field.locator("canvas").screenshot();
    const pixels = await sharp(frame)
      .extract({ left: 2, top: 2, width: 1, height: 1 })
      .removeAlpha()
      .raw()
      .toBuffer();
    for (const [channel, value] of expected.entries()) {
      expect(
        Math.abs(pixels[channel] - value),
        `${kind} channel ${channel}`,
      ).toBeLessThanOrEqual(5);
    }
  }
});
