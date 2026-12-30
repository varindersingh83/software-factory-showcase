import { expect, test } from "@playwright/test";

test("release tasks stay consistent across filtering, deletion and reload", async ({
  page,
}) => {
  await page.goto("./launchlist/");
  const field = page.getByRole("textbox");
  const tasks = page.getByRole("checkbox");
  const progress = page.getByRole("progressbar");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const remove = page.getByRole("button", { name: /^Delete / }).first();
  await expect(tasks).toHaveCount(5);
  await expect(progress).toHaveAttribute("aria-valuetext", "0 of 5 done");
  await button("Done").click();
  await expect(
    page.getByText("No completed tasks yet.", { exact: true }),
  ).toBeVisible();
  await field.fill("    ");
  await field.press("Enter");
  await expect(progress).toHaveAttribute("aria-valuetext", "0 of 5 done");
  await field.fill("Review history");
  await field.press("Enter");
  await expect(tasks).toHaveCount(6);
  await field.fill("Review <b>copy</b>");
  await button("+ Add").click();
  await expect(
    page.getByRole("checkbox", { name: "Review <b>copy</b>" }),
  ).toBeVisible();
  await tasks.first().press("Space");
  await expect(progress).toHaveAttribute("aria-valuetext", "1 of 7 done");
  await page.reload();
  await expect(tasks).toHaveCount(7);
  await expect(tasks.first()).toBeChecked();
  await button("Open").click();
  await expect(tasks).toHaveCount(6);
  await expect(progress).toHaveAttribute("aria-valuetext", "1 of 7 done");
  await button("Done").click();
  await expect(tasks).toHaveCount(1);
  await remove.click();
  await expect(button("Undo")).toBeFocused();
  await button("Undo").click();
  await button("All").click();
  await expect(tasks.first()).toHaveAccessibleName(
    "Check files and Git history for secrets",
  );
  await expect(tasks.first()).toBeChecked();
  await button("Open").click();
  for (let i = 0; i < 6; i++) await tasks.first().press("Space");
  await expect(
    page.getByText("Checklist complete", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("7 of 7 done");
  await button("All").click();
  await tasks.first().uncheck();
  await expect(page.getByText("Manual checks", { exact: true })).toBeVisible();
  for (let i = 0; i < 7; i++) await remove.click();
  await page.reload();
  await expect(tasks).toHaveCount(0);
  await expect(page.getByText("Manual checks", { exact: true })).toBeVisible();
  await expect(
    page.getByText("No tasks yet. Add a release task above.", { exact: true }),
  ).toBeVisible();
});

test("long labels wrap without page overflow", async ({ page }) => {
  await page.goto("./launchlist/");
  const field = page.getByRole("textbox");
  await field.fill("X".repeat(180));
  await field.press("Enter");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
