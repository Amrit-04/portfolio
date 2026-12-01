import { test, expect } from "@playwright/test";
import { openNotebook } from "./paper-helpers";

test.describe("Portfolio Mode & Navigation", () => {
  test("loads portfolio mode with correct branding, navigation, and resume link", async ({
    page,
  }) => {
    await page.goto("./");
    await expect(page).toHaveTitle(/Amriteshkumar Yadav/i);

    await expect(page.locator("h1")).toHaveText("AMRITESHKUMAR YADAV");
    const aboutCharacter = page.locator("img.about-character");
    await expect(aboutCharacter).toHaveAttribute(
      "alt",
      "Hand-drawn portrait of Amriteshkumar Yadav waving in a Santa hat.",
    );
    await expect(aboutCharacter).toBeVisible();
    await expect(aboutCharacter).toHaveCSS("mix-blend-mode", "multiply");
    await expect
      .poll(() =>
        aboutCharacter.evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
    await expect(aboutCharacter).toHaveCSS(
      "clip-path",
      "inset(0px 0px 4%)",
    );
    await expect(page.locator("p.about-first")).toContainText("SRMIST");
    await expect
      .poll(() =>
        aboutCharacter.evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
    await expect(page.locator("span.about-hey")).toBeVisible();
    await expect(page.locator("main > section").first()).toHaveAttribute(
      "id",
      "about",
    );
    await expect(page.locator("#top")).toHaveCount(0);
    await expect(page.getByTestId("bike-teaser")).toHaveCount(0);
    const resumeNav = page.getByRole("link", { name: "Download résumé" });
    await expect(resumeNav).toHaveAttribute(
      "download",
      "Amriteshkumar_Yadav_Resume.pdf",
    );
    for (const id of ["about", "work", "links"]) {
      await expect(page.locator(`nav a[href="#${id}"]`)).toBeVisible();
    }
    await expect(page.locator('[data-testid^="category-"]')).toHaveCount(6);
    const researchCategory = page.getByTestId("category-research");
    await researchCategory.hover();
    await expect(
      researchCategory.locator(".paper-sticker").first(),
    ).toBeVisible();
    await researchCategory.click();
    const researchWall = page.getByTestId("wall-research");
    await expect(researchWall).toContainText(/WORKPLACE SAFETY USING COMPUTER VISION/i);
    await expect(researchWall.locator(".research-paper")).toHaveCSS(
      "font-family",
      /Special Elite/,
    );
    await expect(researchWall.locator(".wall-print")).toHaveCount(0);
    await expect(researchWall.getByTestId("research-banner-image")).toBeVisible();
    await expect
      .poll(() =>
        researchWall
          .getByTestId("research-banner-image")
          .evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
    await expect(researchWall.locator(".research-banner")).toBeVisible();
    const resumeLink = page.locator('[data-testid="resume-btn"]');
    await expect(resumeLink).toBeVisible();
    await expect(resumeLink).toHaveAttribute(
      "download",
      "Amriteshkumar_Yadav_Resume.pdf",
    );
    const resumeHref = await resumeLink.getAttribute("href");
    expect(resumeHref).toContain("Amriteshkumar_Yadav_Resume.pdf");
    await page.keyboard.press("Escape");
    const found = new Set<string>();
    const artworkByCategory = [
      ["ai", ["neural-query-optimizer", "workplace-safety-vision"]],
      ["systems", ["llm-reliability-control-plane", "fault-tolerant-ml-telemetry"]],
      ["quant", ["tradeflow", "moneyball"]],
      ["algorithms", ["warehouse-routing-engine", "aegis-urban-evacuation"]],
    ] as const;
    for (const [category, projectIds] of artworkByCategory) {
      await page.getByTestId(`category-${category}`).click();
      const wall = page.getByTestId(`wall-${category}`);
      for (const projectId of projectIds) {
        for (const variant of [0, 1, 2] as const) {
          await expect(
            wall.getByTestId(`project-artwork-${projectId}-${variant}`),
          ).toBeVisible();
        }
      }
      if (category === "ai") {
        const workplaceSafetyPosters = await wall
          .locator('[data-testid^="project-artwork-workplace-safety-vision-"]')
          .evaluateAll((images) =>
            images.map((image) => image.getAttribute("data-testid")),
          );
        expect(workplaceSafetyPosters).toEqual([
          "project-artwork-workplace-safety-vision-1",
          "project-artwork-workplace-safety-vision-0",
          "project-artwork-workplace-safety-vision-2",
        ]);
      }
      if (category === "systems" || category === "quant") {
        const landscapeArtwork = wall.locator(".project-print-has-artwork").first();
        await expect(landscapeArtwork).toHaveCSS("padding", "0px");
        await expect(landscapeArtwork).toHaveCSS(
          "background-color",
          "rgba(0, 0, 0, 0)",
        );
      }
      await expect
        .poll(() =>
          wall.locator(".project-print-artwork").evaluateAll((images) =>
            images.every(
              (image) =>
                image instanceof HTMLImageElement &&
                image.complete &&
                image.naturalWidth > 0,
            ),
          ),
        )
        .toBe(true);
      if (category === "algorithms") {
        await expect(wall.locator(".wall-print")).toHaveCount(6);
        await expect(
          wall.getByRole("button", {
            name: /Open Real-Time Warehouse Routing Engine/,
          }),
        ).toHaveCount(3);
        await expect(
          wall.getByRole("button", {
            name: /Open AEGIS Urban Evacuation/,
          }),
        ).toHaveCount(3);
      }
      for (const id of await page
        .locator('[data-testid^="open-notebook-"]')
        .evaluateAll((nodes) =>
          nodes.map((n) => n.getAttribute("data-testid")!),
        ))
        found.add(id);
      await page.keyboard.press("Escape");
    }
    expect(found.size).toBe(8);
  });
});

test("the About correction starts three seconds after load and reveals in order", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  const about = page.locator("#about");
  await expect(about).not.toHaveClass(/correction-shown/);
  await page.waitForTimeout(2500);
  await expect(about).not.toHaveClass(/correction-shown/);
  await page.waitForTimeout(700);
  await expect(about).toHaveClass(/correction-shown/);
  const timing = await page.locator("#about").evaluate((section) => {
    const strike = getComputedStyle(section.querySelector(".mistake-word i")!);
    const corrected = getComputedStyle(section.querySelector(".correct-word")!);
    const note = getComputedStyle(section.querySelector(".about-torn")!);
    return {
      strikeDelay: Number.parseFloat(strike.transitionDelay),
      strikeDuration: Number.parseFloat(strike.transitionDuration),
      correctedDelay: Number.parseFloat(corrected.transitionDelay),
      correctedDuration: Number.parseFloat(corrected.transitionDuration),
      noteDelay: Number.parseFloat(note.transitionDelay),
    };
  });
  expect(timing.strikeDelay).toBeCloseTo(0);
  expect(timing.strikeDuration).toBeCloseTo(1);
  expect(timing.correctedDelay).toBeGreaterThanOrEqual(
    timing.strikeDelay + timing.strikeDuration,
  );
  expect(timing.noteDelay).toBeGreaterThanOrEqual(
    timing.correctedDelay + timing.correctedDuration - 0.001,
  );
});

test("all project notebooks show complete descriptions and source evidence", async ({
  page,
}) => {
  await page.goto("./");
  const projectIds = [
    "neural-query-optimizer",
    "llm-reliability-control-plane",
    "fault-tolerant-ml-telemetry",
    "tradeflow",
    "moneyball",
    "warehouse-routing-engine",
    "workplace-safety-vision",
    "aegis-urban-evacuation",
  ];

  for (const id of projectIds) {
    await openNotebook(page, id);
    const notebook = page.getByTestId("project-detail-modal");
    await expect(notebook.locator(".folio-title")).toContainText(/\S/);
    await expect(notebook.locator(".folio-sub")).toContainText(/\S/);
    for (const heading of [
      "01 / THE QUESTION",
      "02 / MY CONTRIBUTION",
      "03 / HOW THE PIECES FIT",
      "04 / WHAT THIS DOESN'T PROVE",
    ]) {
      await expect(notebook.getByRole("heading", { name: heading })).toBeVisible();
    }
    await expect(notebook.locator(".folio-tags span").first()).toBeVisible();
    await expect(
      notebook.locator(".folio-metric a[href^='https://']").first(),
    ).toHaveAttribute("href", /^https:\/\//);

    await page.getByTestId("close-notebook-btn").click();
    await page.keyboard.press("Escape");
  }
});

test.describe("Interactive Project Demos", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("Demo 1: Neural Query Optimizer (WASM Inference & Parity)", async ({
    page,
  }) => {
    await openNotebook(page, "neural-query-optimizer");

    const modal = page.locator('[data-testid="project-detail-modal"]');
    await expect(modal).toBeVisible();

    // Verify Demo mounts
    const demo = page.locator('[data-testid="demo-neural-query-optimizer"]');
    await expect(demo).toBeVisible();

    // Verify prediction and actual execution metrics
    const prediction = page.locator('[data-testid="nqo-prediction"]');
    await prediction.scrollIntoViewIfNeeded();
    await expect(prediction).toBeVisible();
    await expect(prediction).not.toHaveText("—", { timeout: 10000 });
    await expect(demo).toHaveAttribute(
      "data-inference-mode",
      "model_inference",
    );
    await expect(demo).toContainText("Verified < 1e-4");

    // Verify operator tree is displayed
    const operatorTree = page.locator('[data-testid="nqo-operator-tree"]');
    await expect(operatorTree).toBeVisible();

    // Switch plan fixture
    const secondPlan = page.locator('[data-testid^="nqo-plan-"]').nth(1);
    const firstPrediction = await prediction.textContent();
    await secondPlan.click();
    await expect(prediction).not.toHaveText(firstPrediction!);
    await expect(demo).toContainText("Verified < 1e-4");

    // Close modal
    await page.locator('[data-testid="close-notebook-btn"]').click();
    await expect(modal).not.toBeVisible();
  });

  test("Demo 2: LRCP Trace Explorer (Waterfall & Filter Re-selection)", async ({
    page,
  }) => {
    await openNotebook(page, "llm-reliability-control-plane");

    const modal = page.locator('[data-testid="project-detail-modal"]');
    await expect(modal).toBeVisible();

    // Check waterfall and search input
    await expect(page.locator('[data-testid="lrcp-search"]')).toBeVisible();
    await expect(page.locator('[data-testid="lrcp-waterfall"]')).toBeVisible();

    // Switch filter to Redis Cache Hits
    await page.locator('[data-testid="lrcp-filter-HITS"]').click();
    await expect(page.locator('[data-testid="lrcp-waterfall"]')).toBeVisible();

    // Switch filter to Circuit-Breaker Events
    await page.locator('[data-testid="lrcp-filter-CIRCUIT_OPEN"]').click();
    await expect(page.locator('[data-testid="lrcp-waterfall"]')).toBeVisible();

    // Close modal
    await page.locator('[data-testid="close-notebook-btn"]').click();
    await expect(modal).not.toBeVisible();
  });

  test("Demo 3: Pipeline Replay (Real Sample Playback & 27 Tuning Sweeps)", async ({
    page,
  }) => {
    await openNotebook(page, "fault-tolerant-ml-telemetry");

    const modal = page.locator('[data-testid="project-detail-modal"]');
    await expect(modal).toBeVisible();

    // Scrubber slider and play button
    const scrubber = page.locator('[data-testid="replay-scrubber"]');
    await expect(scrubber).toBeVisible();

    const playBtn = page.locator('[data-testid="replay-play"]');
    await expect(playBtn).toBeVisible();
    await playBtn.click(); // Start playing
    await page.waitForTimeout(600);
    await playBtn.click(); // Pause

    // Check 12 partitions visualizer
    await expect(
      page.locator('[data-testid="replay-partitions"]'),
    ).toBeVisible();

    // Check tuning sweep tab
    await page.locator('[data-testid="replay-tab-tuning"]').click();
    const rows = page.locator("table tbody tr");
    await expect(rows).toHaveCount(27);

    // Check chaos tab
    await page.locator('[data-testid="replay-tab-chaos"]').click();
    await expect(page.locator("text=Zero-Loss Verified")).toBeVisible();

    // Close modal
    await page.locator('[data-testid="close-notebook-btn"]').click();
    await expect(modal).not.toBeVisible();
  });

  test("Demo 4: Tradeflow OMS (State Machine & Fill Accounting)", async ({
    page,
  }) => {
    await openNotebook(page, "tradeflow");

    const modal = page.locator('[data-testid="project-detail-modal"]');
    await expect(modal).toBeVisible();

    // Initial state: PendingNew
    const stateBadge = page.locator('[data-testid="tf-state"]');
    await expect(stateBadge).toHaveText("PendingNew");

    // Evaluate Risk -> State New
    await page.locator('[data-testid="tf-evaluate-risk"]').click();
    await expect(stateBadge).toHaveText("New");
    await expect(page.locator('[data-testid="tf-risk-result"]')).toBeVisible();

    // Partial fill 250 -> PartiallyFilled
    await page.locator('[data-testid="tf-partial-fill"]').click();
    await expect(stateBadge).toHaveText("PartiallyFilled");

    // Fill rest -> Filled
    await page.locator('[data-testid="tf-full-fill"]').click();
    await expect(stateBadge).toHaveText("Filled");

    // Reset order -> Fresh Order in PendingNew
    await page.locator('[data-testid="tf-reset"]').click();
    await expect(stateBadge).toHaveText("PendingNew");

    // Close modal
    await page.locator('[data-testid="close-notebook-btn"]').click();
    await expect(modal).not.toBeVisible();
  });

  test("Demo 5: Moneyball (Merton Compound Poisson Monte Carlo)", async ({
    page,
  }) => {
    await openNotebook(page, "moneyball");

    const modal = page.locator('[data-testid="project-detail-modal"]');
    await expect(modal).toBeVisible();

    // VaR and CVaR calculations
    const varMetrics = page.locator('[data-testid="mb-var"]');
    await expect(varMetrics).toBeVisible();
    await expect(varMetrics).toContainText(/95% VaR/i);
    await expect(varMetrics).toContainText(/99% VaR/i);
    await expect(varMetrics).toContainText(/99% CVaR/i);

    // Update Jump Intensity slider
    const jumpSlider = page.locator('[data-testid="mb-jump"]');
    await jumpSlider.fill("6");

    // Close modal
    await page.locator('[data-testid="close-notebook-btn"]').click();
    await expect(modal).not.toBeVisible();
  });

  test("Demo 6: Warehouse Routing (Obstacle-Aware A* & Open-Path Held-Karp)", async ({
    page,
  }) => {
    await openNotebook(page, "warehouse-routing-engine");

    const modal = page.locator('[data-testid="project-detail-modal"]');
    await expect(modal).toBeVisible();

    // Grid must be visible
    await expect(page.locator('[data-testid="wh-grid"]')).toBeVisible();

    // Click Solve Route
    await page.locator('[data-testid="wh-solve-btn"]').click();

    // Stats block must appear with distance and A* timing
    const stats = page.locator('[data-testid="wh-stats"]');
    await expect(stats).toBeVisible();
    await expect(stats).toContainText(/steps/i);
    await expect(stats).toContainText(/Held-Karp/i);

    // Reset button
    await page.locator('[data-testid="wh-reset-btn"]').click();
    await expect(stats).not.toBeVisible();

    // Close modal
    await page.locator('[data-testid="close-notebook-btn"]').click();
    await expect(modal).not.toBeVisible();
  });

  test("Demo 8: AEGIS Emergency Routing (Road Closures & A* Comparison)", async ({
    page,
  }) => {
    await openNotebook(page, "aegis-urban-evacuation");

    await expect(page.getByTestId("aegis-map")).toBeVisible();
    const closedRoad = page.getByTestId("aegis-road-h-0-0");
    await closedRoad.focus();
    await closedRoad.press("Enter");
    await expect(closedRoad).toHaveAttribute("aria-pressed", "true");

    await page.getByTestId("aegis-run-btn").click();
    const stats = page.getByTestId("aegis-stats");
    await expect(stats).toBeVisible();
    await expect(page.getByTestId("aegis-search-explanation")).toContainText(
      "same total cost",
    );
    await expect(page.getByTestId("aegis-result-astar")).toContainText(
      "Intersections expanded",
    );
    await expect(page.getByTestId("aegis-result-dijkstra")).toContainText(
      "Optimal travel cost",
    );
    const astarCost = (await page
      .getByTestId("aegis-result-astar")
      .innerText()).match(/Optimal travel cost: ([\d.]+)/)?.[1];
    const dijkstraCost = (await page
      .getByTestId("aegis-result-dijkstra")
      .innerText()).match(/Optimal travel cost: ([\d.]+)/)?.[1];
    expect(astarCost).toBeDefined();
    expect(astarCost).toBe(dijkstraCost);
    const astarExpanded = Number(
      (await page.getByTestId("aegis-result-astar").innerText()).match(
        /Intersections expanded: (\d+)/,
      )?.[1],
    );
    const dijkstraExpanded = Number(
      (await page.getByTestId("aegis-result-dijkstra").innerText()).match(
        /Intersections expanded: (\d+)/,
      )?.[1],
    );
    expect(astarExpanded).toBeLessThan(dijkstraExpanded);
    await expect(page.getByTestId("aegis-trace-step")).toHaveAttribute(
      "max",
      /\d+/,
    );

    await page.getByTestId("aegis-algorithm-dijkstra").click();
    await expect(
      page.getByTestId("aegis-algorithm-dijkstra"),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByTestId("aegis-reset-btn").click();
    await expect(stats).not.toBeVisible();
    await expect(closedRoad).toHaveAttribute("aria-pressed", "false");
    await page.getByTestId("close-notebook-btn").click();
  });

  test("Demo 7: Workplace Safety (Geofencing & Foot-Point Probing)", async ({
    page,
  }) => {
    await openNotebook(page, "workplace-safety-vision");

    const modal = page.locator('[data-testid="project-detail-modal"]');
    await expect(modal).toBeVisible();

    // Canvas must mount
    await expect(page.locator('[data-testid="wsv-canvas"]')).toBeVisible();

    // Event log must be present
    const eventLog = page.locator('[data-testid="wsv-event-log"]');
    await expect(eventLog).toBeVisible();
    await expect(eventLog).toContainText(/synthetic/i);

    // Pause/Resume workers
    const playBtn = page.locator('[data-testid="wsv-play"]');
    await playBtn.click();
    await playBtn.click();

    // Close modal
    await page.locator('[data-testid="close-notebook-btn"]').click();
    await expect(modal).not.toBeVisible();
  });
});

// The rebuilt trail has its own behavioural suite in ride.spec.ts, including
// physical displacement, paused time, checkpoints, editor round-trip and input cleanup.
