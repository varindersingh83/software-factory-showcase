import { expect, test } from "@playwright/test";

test("visitors can audit a stage, try the output and return to it", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Launchlist" })).toBeVisible();
  await expect(page.locator(".stages li")).toHaveCount(8);
  await page.getByRole("button", { name: /Quality checks/ }).click();
  await expect(
    page.getByText("A passing simulation left a gap."),
  ).toBeVisible();
  const app = page.frameLocator("iframe");
  await app.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: /Checks 19/ }).click();
  await expect(page.locator(".checks li")).toHaveCount(19);
  await page.getByRole("button", { name: "App preview" }).click();
  await expect(app.getByRole("checkbox").first()).toBeChecked();
  const [tab] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("link", { name: "Open app" }).click(),
  ]);
  await expect(tab.getByRole("checkbox").first()).toBeChecked();
});

test("replaying a blocker, its resolution and merge invalidates stale handoffs", async ({
  page,
}) => {
  await page.goto("./#board");
  const timeline = page.getByRole("slider");
  await expect(timeline).toHaveValue("10");
  await expect(
    page.getByRole("button", { name: /Walk Checkout Blocked/ }),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Agent" }).selectOption("claude");
  await page.getByRole("combobox", { name: "Harness" }).selectOption("both");
  await page.getByRole("button", { name: "Generate handoff" }).click();
  const doc = page.locator("pre");
  await expect(doc).toContainText("Blocker: Checkout is blocked.");
  await expect(doc).toContainText("Provider: Claude");
  await expect(doc).toContainText("Mode: QA");
  await page.getByRole("button", { name: "product-brief.md" }).click();
  await expect(doc).toContainText("Title: Payments");
  await page.getByRole("button", { name: "runbook.md" }).click();
  await expect(doc).toContainText("GStack and Compound Engineering");
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Download" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("runbook.md");
  await page.getByRole("combobox", { name: "Mode" }).selectOption("review");
  await expect(doc).toHaveCount(0);
  await page.getByRole("button", { name: "Generate handoff" }).click();
  await expect(doc).toContainText("Mode: Review");
  await timeline.fill("12");
  await expect(doc).toHaveCount(0);
  await expect(page.getByText(/Checkout now uses/)).toBeVisible();
  await page.getByRole("button", { name: "Next event" }).click();
  await expect(
    page.getByRole("button", { name: "Dog Walker Booking MVP" }),
  ).toBeVisible();
  await timeline.fill("1");
  await expect(page.getByRole("button", { name: /Walk Checkout/ })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Inspect blocker" }).click();
  await expect(timeline).toHaveValue("10");
});

test("both views work on narrow and wide screens", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    for (const path of ["./#replay", "./#board"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        path.endsWith("board") ? "DogWalker OS" : "Launchlist",
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (path.endsWith("board")) {
        await page.getByRole("button", { name: "Generate handoff" }).click();
        await expect(page.locator("pre")).toContainText("Walk Checkout");
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    }
  }
});
