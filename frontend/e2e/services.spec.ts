import { test, expect } from "@playwright/test"

const SERVICE_PAGES = [
  "/services/orthopedic-therapy",
  "/services/pain-management",
  "/services/sports-rehabilitation",
  "/services/geriatric-care",
  "/services/wellness-program",
  "/services/movement-screening",
]

for (const path of SERVICE_PAGES) {
  test(`service page renders: ${path}`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBeLessThan(400)
    await expect(page.locator("h1, h2").first()).toBeVisible()
  })
}

test("mobile physical therapy page renders with home-visit content", async ({ page }) => {
  const response = await page.goto("/mobile-physical-therapy")
  expect(response?.status()).toBeLessThan(400)
  await expect(page.locator("h1")).toContainText(/mobile physical therapy/i)
  await expect(page.locator("body")).toContainText(/how home visits work/i)
  await expect(page.locator("body")).toContainText(/home visit coverage/i)
  await expect(page.locator("body")).toContainText(/confirm coverage at your address/i)
  // Coverage copy is generic — no restrictive town list for patients.
  await expect(page.locator("body")).not.toContainText(/Georgetown, Pflugerville, Cedar Park/i)
})

test("homepage presents both clinic and home-visit paths", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator("body")).toContainText(/two ways to get care/i)
  await expect(page.locator("body")).toContainText(/visit our round rock clinic/i)
  await expect(page.locator("body")).toContainText(/we come to you/i)
})
