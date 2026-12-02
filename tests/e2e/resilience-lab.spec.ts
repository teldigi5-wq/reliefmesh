import { test, expect } from "@playwright/test";

test("synthetic SOS survives reload and separates gateway, cloud and human receipt", async ({ page }) => {
  await page.goto("/resilience-demo");
  await page.getByRole("button", { name: "Necessary only", exact: true }).click();
  await page.getByRole("button", { name: "Create test SOS" }).click();
  const receipt = page.getByTestId("receipt-state");
  const human = page.getByTestId("human-state");
  await expect(receipt).toHaveText("Pending — not delivered");
  await expect(human).toHaveText("No human acknowledgement");
  const before = await page.getByText(/^Test ID:/).textContent();
  await page.reload();
  await expect(page.getByText(/^Test ID:/)).toHaveText(before!);
  await expect(receipt).toHaveText("Pending — not delivered");
  await page.getByRole("button", { name: /LoRa gateway: Unavailable/ }).click();
  await expect(receipt).toHaveText("Simulated local gateway receipt — cloud pending");
  await expect(human).toHaveText("No human acknowledgement");
  await page.getByRole("button", { name: /Gateway backhaul: Unavailable/ }).click();
  await expect(receipt).toHaveText("Simulated cloud receipt");
  await page.getByRole("button", { name: "Simulate human acknowledgement" }).click();
  await expect(human).toHaveText("Simulated human acknowledgement recorded");
  await expect(page.getByText(/^Test ID:/)).toHaveText(before!);
});
