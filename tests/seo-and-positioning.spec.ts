import { expect, test, type Page } from "@playwright/test";

const LINKEDIN_URL = "https://www.linkedin.com/in/arjunyadav-dev/";
const EMAIL = "arjuny@mun.ca";
const MAILTO = `mailto:${EMAIL}`;

async function readJsonLd(page: Page) {
  const scripts = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  return scripts.flatMap((raw) => {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [parsed];
  });
}

test.describe("SEO, metadata, and positioning", () => {
  test("LinkedIn and contact email appear across homepage and Sideout closing", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Jump to Dispatch" }).click();

    const contact = page.locator("#contact");
    await expect(contact.locator(`a[href="${LINKEDIN_URL}"]`)).toBeVisible();
    await expect(
      contact.locator(`a[href="${MAILTO}"]`, { hasText: EMAIL }),
    ).toBeVisible();

    const footer = page.locator("footer");
    await expect(footer.locator(`a[href="${LINKEDIN_URL}"]`)).toBeVisible();

    await page.goto("/projects/sideout");
    const closing = page.locator(".case-closing");
    await expect(closing.locator(`a[href="${LINKEDIN_URL}"]`)).toBeVisible();
    await expect(closing.locator(`a[href="${MAILTO}"]`)).toBeVisible();
  });

  test("positioning copy is visible on desktop and mobile viewports", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 375, height: 812 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");

      const hero = page.locator("#start");
      await expect(hero).toBeVisible();
      await expect(hero).toContainText(/Software development/i);
      await expect(hero).toContainText(/AI automation/i);
      await expect(hero).toContainText(/data analytics/i);
    }
  });

  test("DraftLens reframed stack and full case-study outcomes/notes render", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Jump to DraftLens" }).click();

    const draftlensShowcase = page.getByTestId("showcase-draftlens");
    await expect(draftlensShowcase).toBeVisible();
    for (const term of [
      "FastAPI",
      "pgvector",
      "OpenAI Responses API",
    ]) {
      await expect(draftlensShowcase).toContainText(term);
    }
    await expect(draftlensShowcase).toContainText(/20-case eval/i);

    await page.goto("/projects/draftlens");
    const main = page.locator("main");
    for (const term of ["FastAPI", "pgvector", "OpenAI Responses API"]) {
      await expect(main).toContainText(term);
    }
    await expect(main).toContainText(/20-case evals?/i);

    for (const slug of ["sideout", "draftlens"]) {
      await page.goto(`/projects/${slug}`);
      const outcomes = page.locator(".case-outcomes");
      await expect(outcomes).toBeVisible();
      await expect(outcomes.locator(".case-outcome-item")).toHaveCount(4);

      const notes = page.locator(".case-notes");
      await expect(notes).toBeVisible();
      await expect(notes.locator(".case-availability-note")).toBeVisible();
      expect(await notes.locator(".case-notes-list li").count()).toBeGreaterThan(
        0,
      );
    }
  });

  test("robots.txt, sitemap.xml, canonical tags, JSON-LD, and OpenGraph images are valid", async ({
    page,
    request,
  }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("sitemap.xml");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const sitemapBody = await sitemap.text();
    expect(sitemapBody).toContain("/projects/sideout");
    expect(sitemapBody).toContain("/projects/draftlens");
    expect(sitemapBody).toContain("/blog");

    for (const route of [
      "/",
      "/projects/sideout",
      "/projects/draftlens",
      "/blog",
    ]) {
      await page.goto(route);
      const canonical = page.locator('link[rel="canonical"]');
      await expect(canonical).toHaveCount(1);
      const href = await canonical.getAttribute("href");
      expect(href).toBeTruthy();
      if (route !== "/") {
        expect(href).toContain(route);
      }
    }

    await page.goto("/");
    const homeLd = await readJsonLd(page);
    const person = homeLd.find((item) => item["@type"] === "Person");
    expect(person).toBeTruthy();
    expect(person.sameAs).toContain(LINKEDIN_URL);

    await page.goto("/projects/sideout");
    const sideoutLd = await readJsonLd(page);
    const softwareApp = sideoutLd.find(
      (item) => item["@type"] === "SoftwareApplication",
    );
    expect(softwareApp).toBeTruthy();

    await page.goto("/blog/draftlens-product-not-demo");
    const blogLd = await readJsonLd(page);
    const blogPosting = blogLd.find((item) => item["@type"] === "BlogPosting");
    expect(blogPosting).toBeTruthy();

    for (const ogPath of [
      "/opengraph-image",
      "/projects/sideout/opengraph-image",
    ]) {
      const response = await request.get(ogPath);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("image/png");
    }
  });
});
