import { test, expect } from "@playwright/test";

test("deal book, theme persistence, comparison and monthly handoff", async ({
  page,
}) => {
  await page.goto("/");
  const title = page.locator(".pi-story h2");
  await expect(title).toHaveText("The Linden");
  await expect(page.locator(".pi-story .pi-returns strong").first()).toHaveText(
    "14.25%",
  );
  await page.getByRole("button", { name: "Next property" }).click();
  await expect(title).toHaveText("Alden Court");
  await page.getByRole("button", { name: "Compare", exact: true }).click();
  await expect(page.locator("#deal-book tbody")).toContainText("14.25%");
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Dark", exact: true }).click();
  await dialog.getByLabel("Hex color").fill("#a067df");
  await dialog.getByText("Done", { exact: true }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("header .iq-brand-mark path")).toHaveCSS(
    "fill",
    "rgb(160, 103, 223)",
  );
  await title.getByRole("button").click();
  await expect(page.locator(".pi-ledger")).toContainText("$120,007");
  await expect(page.locator(".pi-highlights")).toContainText("14.25%");
  page.once("dialog", async (d) => {
    expect(d.type()).toBe("confirm");
    await d.accept();
  });
  await page.getByRole("button", { name: "Copy to monthly planner" }).click();
  await expect(page.locator(".adv-heading")).toBeVisible();
  await expect(page).toHaveURL(/#monthly\/[^/]+\/overview/);
  await expect(page.locator("body")).toContainText("The Linden");
});
test("artwork follows motion preferences and can be scrubbed", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".pi-scene svg")).toBeAttached();
  await expect(page.getByLabel("Illustration time of day")).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.getByRole("button", { name: "Daylight" }).click();
  await expect(page.getByLabel("Illustration time of day")).toHaveValue("0");
  await page.locator(".pi-time button").last().click();
  await expect(page.getByLabel("Illustration time of day")).toHaveValue("1000");
});
