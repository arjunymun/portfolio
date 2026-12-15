import { expect, test } from "@playwright/test";

test("Sideout product film loads lazily on demand inside the inspector and supports playback and dismissal", async ({
  page,
}) => {
  const errors: string[] = [];
  const requestedScripts: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (request.resourceType() === "script") requestedScripts.push(request.url());
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Jump to Sideout" }).click();
  await page
    .getByTestId("showcase-sideout")
    .getByRole("button", { name: "Inspect surfaces" })
    .click();

  await expect(page.getByTestId("product-film")).toHaveCount(0);
  expect(requestedScripts.some((url) => /remotion/i.test(url))).toBe(false);

  const trigger = page.getByRole("button", {
    name: "Play Sideout product film",
    exact: true,
  });
  await expect(trigger).toBeVisible();
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Sideout / Product film" });
  const film = page.getByTestId("product-film");
  await expect(dialog).toBeVisible();
  await expect(film).toHaveAttribute("data-playing", "true", {
    timeout: 15000,
  });

  await dialog
    .getByRole("button", { name: "Pause product film", exact: true })
    .click();
  await expect(film).toHaveAttribute("data-playing", "false");

  const position = dialog.getByRole("slider", { name: "Film position" });
  await position.fill("135");
  await expect(film).toHaveAttribute("data-frame", "135");
  await expect(film.locator('[data-film-shot="Wallet"]')).toBeVisible();

  await dialog
    .getByRole("button", { name: "Restart product film", exact: true })
    .click();
  await expect(film).toHaveAttribute("data-playing", "true");

  await dialog
    .getByRole("button", { name: "Close product film", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  expect(errors).toEqual([]);
});

test("reduced motion hides the Sideout film trigger", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page
    .getByTestId("showcase-sideout")
    .getByRole("button", { name: "Inspect surfaces" })
    .click();
  await expect(
    page.getByRole("button", { name: "Play Sideout product film", exact: true }),
  ).toBeHidden();
});
