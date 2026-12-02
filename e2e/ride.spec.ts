import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

type GameTrack = {
  time: number;
  playerRunner: {
    instance: {
      hitbox: {
        pos: { x: number; y: number };
        velocity: { x: number; y: number };
        drive(tangent: { x: number; y: number }): void;
      };
      backWheel: { size: number };
      direction: number;
      constructor: { bikeName?: string };
    };
    initialBike: {
      hitbox: {
        pos: { x: number; y: number };
      };
    };
    snapshots: unknown[];
    dead: boolean;
    modifiersMask: number;
    safeLandUntil: number;
    hitCheckpoint(checkpoint: { id: number }): void;
    mustSave: boolean;
    save(): void;
  };
  reachables: Map<number, { id: number }>;
};

type DebugWindow = Window & {
  __game?: { track: GameTrack | null };
  __restartBikePosition?: { x: number; y: number };
};

const startGame = async (page: Page) => {
  await page.goto("./openrider/index.html");
  await page.keyboard.press("Enter");
  await expect(page.locator("#restartMap")).toBeEnabled();
};

const bikePosition = (page: Page) =>
  page.evaluate(() => {
    const track = (window as DebugWindow).__game?.track;
    if (!track) throw new Error("OpenRider has not started.");
    const { x, y } = track.playerRunner.instance.hitbox.pos;
    return { x, y };
  });

test("legacy ride URL and Playground launch open Canyon Run", async ({ page }) => {
  await page.goto("./#/ride");
  await expect(page).toHaveURL(/\/portfolio\/openrider\/index\.html$/);
  await expect(page).toHaveTitle("Amritesh // Canyon Run | OpenRider");
  await expect(
    page.getByRole("heading", { name: "AMRITESH CANYON RUN" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "← Portfolio", exact: true }).click();
  await page.getByTestId("category-playground").click();
  await page.getByTestId("enter-track-nav").click();
  await expect(page).toHaveURL(/\/portfolio\/openrider\/index\.html$/);
  await expect(page.locator("#restartMap")).toBeDisabled();
});

test("restart map returns the bike to the start", async ({ page }) => {
  await startGame(page);
  const start = await page.evaluate(() => {
    const track = (window as DebugWindow).__game?.track;
    if (!track) throw new Error("OpenRider has not started.");
    const { x, y } = track.playerRunner.initialBike.hitbox.pos;
    return { x, y };
  });

  await page.keyboard.down("w");
  await expect
    .poll(async () => Number(await page.locator("#hudSpeed").textContent()))
    .toBeGreaterThan(0);
  await page.keyboard.up("w");

  await page.evaluate(() => {
    const button = document.getElementById("restartMap");
    if (!button) throw new Error("Restart map button is missing.");
    button.addEventListener(
      "click",
      () => {
        const track = (window as DebugWindow).__game?.track;
        if (!track) throw new Error("OpenRider has not started.");
        const { x, y } = track.playerRunner.instance.hitbox.pos;
        (window as DebugWindow).__restartBikePosition = { x, y };
      },
      { once: true },
    );
  });
  await page.locator("#restartMap").click();
  await expect
    .poll(async () => Number(await page.locator("#hudTime").textContent()))
    .toBeLessThan(0.5);
  const restarted = await page.evaluate(() => {
    const position = (window as DebugWindow).__restartBikePosition;
    if (!position) throw new Error("Restart position was not captured.");
    return position;
  });
  expect(Math.hypot(restarted.x - start.x, restarted.y - start.y)).toBeLessThan(
    1,
  );
  await expect(page.locator("#previousCheckpoint")).toBeDisabled();
});

test("a high-speed drop still crashes the rider on landing unless Safe-Land shield is active", async ({ page }) => {
  await startGame(page);
  const result = await page.evaluate(() => {
    const track = (window as DebugWindow).__game?.track;
    const runner = track?.playerRunner;
    if (!track || !runner) throw new Error("OpenRider has not started.");

    const hitbox = runner.instance.hitbox;
    const Vec2 = hitbox.pos.constructor as new (x: number, y: number) => {
      x: number;
      y: number;
    };
    const flatTangent = new Vec2(1, 0);

    // Safe-Land (I) protects head/fall impact while active
    runner.modifiersMask |= 1;
    runner.safeLandUntil = track.time + 200;
    hitbox.velocity.y = 1000;
    hitbox.drive(flatTangent);
    const survivesWithShield = !runner.dead;

    // Without Safe-Land, head contact crashes normally
    runner.modifiersMask &= ~1;
    runner.safeLandUntil = -1;
    hitbox.drive(flatTangent);
    return { survivesWithShield, crashedWithoutShield: runner.dead };
  });

  expect(result).toEqual({
    survivesWithShield: true,
    crashedWithoutShield: true,
  });
});

test("previous checkpoint rolls back one checkpoint and Shift+R restarts", async ({
  page,
}) => {
  await startGame(page);
  await page.evaluate(() => {
    const track = (window as DebugWindow).__game?.track;
    if (!track) throw new Error("OpenRider has not started.");
    const runner = track.playerRunner;
    const [firstCheckpoint, secondCheckpoint] = track.reachables.values();
    if (!firstCheckpoint || !secondCheckpoint) {
      throw new Error("Rampage checkpoints are missing.");
    }

    track.time = 200;
    runner.hitCheckpoint(firstCheckpoint);
    runner.mustSave = false;
    runner.save();

    track.time = 800;
    runner.hitCheckpoint(secondCheckpoint);
    runner.mustSave = false;
    runner.save();
  });

  const previousCheckpoint = page.locator("#previousCheckpoint");
  await expect(previousCheckpoint).toBeEnabled();
  await previousCheckpoint.click();
  await expect
    .poll(async () => Number(await page.locator("#hudTime").textContent()))
    .toBeLessThan(8);
  await expect(previousCheckpoint).toBeEnabled();

  await page.keyboard.press("Shift+r");
  await expect
    .poll(async () => Number(await page.locator("#hudTime").textContent()))
    .toBeLessThan(0.5);
  await expect(previousCheckpoint).toBeDisabled();
});

test("starts on MTB by default, flips direction with Z, and switches MTB/BMX with V", async ({
  page,
}) => {
  await startGame(page);
  const initial = await page.evaluate(() => {
    const inst = (window as DebugWindow).__game?.track?.playerRunner?.instance;
    return inst ? { bikeName: inst.constructor.bikeName, dir: inst.direction, wheel: inst.backWheel.size } : null;
  });
  expect(initial).toEqual({ bikeName: "MTB", dir: 1, wheel: 14 });

  await page.keyboard.press("KeyZ");
  await expect
    .poll(() =>
      page.evaluate(() => (window as DebugWindow).__game?.track?.playerRunner?.instance?.direction),
    )
    .toBe(-1);

  await page.keyboard.press("KeyV");
  await expect
    .poll(() =>
      page.evaluate(() => (window as DebugWindow).__game?.track?.playerRunner?.instance?.constructor?.bikeName),
    )
    .toBe("BMX");
  await expect(page.locator("#bikeToggleBtn")).toContainText("Bike: BMX");

  await page.keyboard.press("KeyV");
  await expect
    .poll(() =>
      page.evaluate(() => (window as DebugWindow).__game?.track?.playerRunner?.instance?.constructor?.bikeName),
    )
    .toBe("MTB");
});
