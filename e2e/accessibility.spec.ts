import { test, expect } from "@playwright/test";
import { openNotebook } from "./paper-helpers";

test("nested notebook trap, Escape, focus return, research and canonical contact", async ({
  page,
}) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to projects" }),
  ).toBeFocused();
  await openNotebook(page, "tradeflow");
  const modal = page.getByTestId("project-detail-modal");
  await expect(
    page.getByRole("button", { name: "Close notebook", exact: true }),
  ).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() =>
        document.activeElement?.closest("dialog")?.getAttribute("data-testid"),
      ),
    ).toBe("project-detail-modal");
  }
  await page
    .getByRole("button", { name: "Close notebook", exact: true })
    .focus();
  await page.keyboard.press("Shift+Tab");
  expect(
    await page.evaluate(() =>
      document.activeElement?.closest("dialog")?.getAttribute("data-testid"),
    ),
  ).toBe("project-detail-modal");
  await page.keyboard.press("Escape");
  await expect(modal).not.toBeVisible();
  await expect(page.getByTestId("wall-quant")).toBeVisible();
  await expect(page.getByTestId("open-notebook-tradeflow")).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe(
    "hidden",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("category-quant")).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
  await page.getByTestId("category-research").click();
  await expect(page.getByTestId("wall-research")).toContainText("FastAPI");
  await expect(page.getByTestId("wall-research")).toContainText("Playwright");
  await page.keyboard.press("Escape");
  await page.getByTestId("category-playground").click();
  await expect(page.getByTestId("wall-playground")).toContainText("Llama 3.2");
  await expect(page.getByTestId("wall-playground")).toContainText(
    "unconfirmed",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /SOCIALS/ }).click();
  await expect(page.locator(".contact-email")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "[ INSTAGRAM ↗ ]" }),
  ).toHaveAttribute("href", "https://www.instagram.com/amritesh._.21/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBe(0);
});

test("category keyboard navigation and browser history preserve OpenRider", async ({
  page,
}) => {
  await page.goto("./");
  const category = page.getByTestId("category-ai");
  await category.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("AI + ML wall");
  await expect(
    page.getByRole("button", { name: "Close AI + ML wall" }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  expect(
    await page.evaluate(
      () => !!document.activeElement?.closest(".paper-dialog"),
    ),
  ).toBe(true);
  await page.goBack();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByTestId("category-playground").click();
  await page.getByTestId("enter-track-nav").click();
  await expect(page).toHaveURL(/\/portfolio\/openrider\/index\.html$/);
  await page.goForward();
  await expect(page).toHaveTitle("Amritesh // Canyon Run | OpenRider");
  await expect(
    page.getByRole("heading", { name: "AMRITESH CANYON RUN" }),
  ).toBeVisible();
});

test("base-path assets, reduced motion and no-JavaScript contact remain usable", async ({
  page,
  browser,
  baseURL,
}) => {
  const bad: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(baseURL!)) bad.push(r.url());
  });
  await page.goto("./");
  await page.evaluate(() => document.fonts.ready);
  expect(bad).toEqual([]);
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe("auto");
  await expect(page.locator("main > section").first()).toHaveAttribute(
    "id",
    "about",
  );
  await expect(page.locator("#top")).toHaveCount(0);
  await expect(page.locator(".bike-teaser")).toHaveCount(0);
  await page.getByTestId("category-research").click();
  const href = await page.getByTestId("resume-btn").getAttribute("href");
  const response = await page.request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("pdf");
  const context = await browser.newContext({ javaScriptEnabled: false }),
    fallback = await context.newPage();
  await fallback.goto(baseURL!);
  await expect(fallback.locator("noscript")).toBeVisible();
  await expect(fallback.locator('noscript a[href^="mailto:"]')).toBeVisible();
  await expect(fallback.locator('noscript a[href$=".pdf"]')).toHaveAttribute(
    "href",
    "/portfolio/resumes/Amriteshkumar_Yadav_Resume.pdf",
  );
  await context.close();
});

test("About landing, scrollspy, sign-off and bounded phone wall panning", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator(".bike-teaser")).toHaveCount(0);
  for (const id of ["about", "work", "links"]) {
    await page.locator(`nav a[href="#${id}"]`).click();
    await expect(page.locator(`nav a[href="#${id}"]`)).toHaveAttribute(
      "aria-current",
      "location",
    );
  }
  await expect(page.getByTestId("process-art")).toBeVisible();
  await expect(page.locator(".process-credit")).toHaveText(
    "ORIGINAL ART · AI-ASSISTED",
  );
  const processIllustration = page.locator(".process-illustration");
  await expect(processIllustration).toBeVisible();
  await expect(processIllustration).toHaveAttribute(
    "alt",
    "Hand-drawn illustration of Amritesh sketching at a desk.",
  );
  await expect
    .poll(() =>
      processIllustration.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  const portrait = page.getByRole("button", {
    name: "Click the portrait to reveal a note from the programmer",
  });
  await expect(portrait.locator("img")).toHaveAttribute(
    "src",
    /about-character.*webp/,
  );
  await expect(portrait.locator("img")).toHaveCSS("mix-blend-mode", "multiply");
  await expect(portrait.locator(".gag-click-cue")).toContainText("CLICK ME");
  await portrait.click();
  await expect(page.locator(".gag-aside")).toHaveText(
    "A good question is usually the beginning.",
  );
  await expect(page.locator(".gag-portrait-row")).toHaveClass(/aside-left/);
  await portrait.click();
  await expect(page.locator(".gag-aside")).toContainText("physics");
  await expect(page.locator(".gag-portrait-row")).toHaveClass(/aside-right/);
  for (let index = 0; index < 3; index++) await portrait.click();
  await expect(page.locator(".gag-aside")).toHaveText(
    "The bug waited until the demo to introduce itself.",
  );
  for (let index = 0; index < 4; index++) await portrait.click();
  await expect(page.locator(".gag-aside")).toHaveText(
    "Neural networks are great at parties: they know how to make connections.",
  );
  await page.getByTestId("category-ai").click();
  const scroller = page.locator(".paper-wall-scroll");
  if (page.viewportSize()!.width < 600) {
    expect(
      await scroller.evaluate((e) => e.scrollWidth / e.clientWidth),
    ).toBeGreaterThan(1.7);
    await scroller.focus();
    await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => scroller.evaluate((e) => e.scrollLeft))
      .toBeGreaterThan(0);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBe(0);
});

test("the sign-off reveals from its top as scrolling starts at AY", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  if (page.viewportSize()!.width < 600) {
    await page.getByRole("button", { name: "I DON'T CARE" }).click();
  }
  await page.getByTestId("nav-home").click();
  await page.evaluate(() => {
    const gag = document.querySelector(".paper-gag")!;
    const gagTop = window.scrollY + gag.getBoundingClientRect().top;
    window.scrollTo(0, gagTop - window.innerHeight * 0.55);
  });
  await expect
    .poll(() =>
      page
        .locator(".paper-gag")
        .evaluate((el) =>
          Number.parseFloat(getComputedStyle(el).getPropertyValue("--gag-p")),
        ),
    )
    .toBeGreaterThan(0.3);
  const clipPath = await page
    .locator(".gag-sheet")
    .evaluate((el) => getComputedStyle(el).clipPath);
  expect(clipPath).toMatch(/^inset\(0px 0px/);
});

test("fast repeated pointer movement temporarily enlarges the cursor", async ({
  page,
}) => {
  test.skip(
    page.viewportSize()!.width < 600,
    "Cursor enlargement is only available to fine-pointer layouts.",
  );
  await page.goto("./");
  const portfolio = page.locator(".paper-portfolio");
  const normalCursor = await portfolio.evaluate(
    (el) => getComputedStyle(el).cursor,
  );
  const start = { x: 100, y: 170 };
  await page.mouse.move(start.x, start.y);
  for (const x of [300, 100, 300, 100]) await page.mouse.move(x, start.y);
  const locateState = await portfolio.evaluate((el) => ({
    className: el.className,
    cursor: getComputedStyle(el).cursor,
  }));
  expect(locateState.className).toContain("cursor-locate");
  expect(locateState.cursor).not.toBe(normalCursor);
  await expect
    .poll(() => portfolio.evaluate((el) => getComputedStyle(el).cursor), {
      timeout: 4500,
    })
    .toBe(normalCursor);
});

test("normal-motion mobile gate and touch preview cancel/open sequence", async ({
  page,
}, info) => {
  test.skip(
    !info.project.name.startsWith("Mobile"),
    "Touch-first sequence is specific to phone layout.",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  await expect(
    page.getByRole("dialog", { name: "Small-screen note" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "I DON'T CARE" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.reload();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.locator('nav a[href="#work"]').click();
  const box = page.getByTestId("category-ai");
  await box.tap();
  await expect(box).toHaveClass(/tap-active/);
  await page.locator('nav a[href="#work"]').tap();
  await page.waitForTimeout(950);
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await box.tap();
  await expect(
    page.getByRole("dialog", { name: "AI + ML wall" }),
  ).toBeVisible();
});
