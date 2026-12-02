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
      backWheel: {
        size: number;
        velocity: { x: number; y: number };
        drive(tangent: { x: number; y: number }): void;
      };
      frontWheel: {
        size: number;
        velocity: { x: number; y: number };
        drive(tangent: { x: number; y: number }): void;
      };
      direction: number;
      constructor: { bikeName?: string };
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
  const start = await bikePosition(page);

  await page.keyboard.down("w");
  await expect
    .poll(async () => Number(await page.locator("#hudSpeed").textContent()))
    .toBeGreaterThan(0);
  await page.keyboard.up("w");

  await page.locator("#restartMap").click();
  await expect
    .poll(async () => Number(await page.locator("#hudTime").textContent()))
    .toBeLessThan(0.5);
  const restarted = await bikePosition(page);
  expect(Math.hypot(restarted.x - start.x, restarted.y - start.y)).toBeLessThan(
    1,
  );
  await expect(page.locator("#previousCheckpoint")).toBeDisabled();
});

test("wheel landing survives, flipping onto head crashes, and Safe-Land shield prevents fall crash", async ({
  page,
}) => {
  await startGame(page);
  const result = await page.evaluate(() => {
    const track = (window as DebugWindow).__game?.track;
    const runner = track?.playerRunner;
    if (!track || !runner) throw new Error("OpenRider has not started.");

    const Vec2 = runner.instance.hitbox.pos.constructor as new (
      x: number,
      y: number,
    ) => { x: number; y: number };
    const flatTangent = new Vec2(1, 0);

    // 1) Normal upright landing on wheels at high downward velocity survives
    runner.instance.backWheel.velocity.y = 40;
    runner.instance.frontWheel.velocity.y = 40;
    runner.instance.backWheel.drive(flatTangent);
    runner.instance.frontWheel.drive(flatTangent);
    const survivesWheelLanding = !runner.dead;

    // 2) Safe-Land shield protects head/fall impact on steep or flat ground
    runner.modifiersMask |= 1;
    runner.safeLandUntil = track.time + 200;
    runner.instance.hitbox.drive(flatTangent);
    const survivesWithShield = !runner.dead;

    // 3) Without shield, landing on head (hitbox) crashes normally
    runner.modifiersMask &= ~1;
    runner.safeLandUntil = -1;
    runner.instance.hitbox.drive(flatTangent);
    return {
      survivesWheelLanding,
      survivesWithShield,
      crashesOnHeadFlip: runner.dead,
    };
  });

  expect(result).toEqual({
    survivesWheelLanding: true,
    survivesWithShield: true,
    crashesOnHeadFlip: true,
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
