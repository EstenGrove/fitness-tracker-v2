/**
 * Navigation per screen size: phones keep the top & bottom navs, tablets & up get the sidebar.
 */
import { test, expect } from "./fixtures/auth";

const PHONES = [
	{ name: "portrait", width: 390, height: 844 },
	{ name: "landscape", width: 844, height: 390 },
];

for (const { name, width, height } of PHONES) {
	test(`phone (${name}) keeps the bottom nav and hides the sidebar`, async ({
		authedPage: page,
	}) => {
		await page.setViewportSize({ width, height });
		await page.goto("/goals");

		await expect(page.locator('a[href="/meds"]:visible')).toHaveCount(1);
		await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
	});
}

test("tablet starts with a collapsed sidebar", async ({ authedPage: page }) => {
	await page.setViewportSize({ width: 820, height: 1180 });
	await page.goto("/goals");

	await expect(
		page.getByRole("button", { name: "Expand sidebar" }),
	).toBeVisible();
	await expect(page.locator('a[href="/meds"]:visible')).toHaveCount(1);
});

test("desktop sections collapse but keep the current page visible", async ({
	authedPage: page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/goals");
	const nav = page.getByRole("navigation", { name: "Main" });

	await nav.getByRole("button", { name: "Progress" }).click();
	await expect(nav.getByRole("link", { name: "Goals" })).toBeVisible();
	await expect(nav.getByRole("link", { name: "Awards" })).toBeHidden();

	// Remembered after a reload
	await page.reload();
	await expect(nav.getByRole("link", { name: "Goals" })).toBeVisible();
	await expect(nav.getByRole("link", { name: "Awards" })).toBeHidden();
});
