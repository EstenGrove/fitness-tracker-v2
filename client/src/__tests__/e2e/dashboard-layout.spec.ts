/**
 * Dashboard layout per screen size: phones switch between recent lists with tabs, larger screens show both.
 */
import { test, expect } from "./fixtures/auth";

test("phone shows the recent lists as tabs", async ({ authedPage: page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/");

	await expect(
		page.getByRole("button", { name: "Recent Workouts" }),
	).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Recent Habits" }),
	).toBeVisible();
});

for (const { name, width, height } of [
	{ name: "tablet", width: 820, height: 1180 },
	{ name: "desktop", width: 1440, height: 900 },
]) {
	test(`${name} shows both recent lists without tabs`, async ({
		authedPage: page,
	}) => {
		await page.setViewportSize({ width, height });
		await page.goto("/");

		await expect(
			page.getByRole("heading", { name: "Recent Workouts" }),
		).toBeVisible();
		await expect(
			page.getByRole("heading", { name: "Recent Habits" }),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Recent Workouts" }),
		).toHaveCount(0);
	});
}
