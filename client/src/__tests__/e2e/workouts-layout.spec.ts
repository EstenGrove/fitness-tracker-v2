/**
 * Workouts layout per screen size: phones open the schedule in a modal, larger screens show it on the page.
 */
import { test, expect } from "./fixtures/auth";
import type { Page } from "@playwright/test";

const openWorkouts = async (page: Page) => {
	// The daily streaks overlay covers the page until it's dismissed
	await page.goto("/workouts");
	await page.getByRole("button", { name: "Dismiss" }).click();
};

test("phone keeps the action buttons and hides the schedule", async ({
	authedPage: page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openWorkouts(page);

	await expect(page.locator('[class*="CalendarButton"]').first()).toBeVisible();
	await expect(
		page.getByRole("region", { name: "Workout schedule" }),
	).toHaveCount(0);
	await expect(
		page.getByRole("button", { name: "All workouts" }),
	).toBeHidden();
});

test("desktop shows a month schedule that can be browsed", async ({
	authedPage: page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openWorkouts(page);
	const schedule = page.getByRole("region", { name: "Workout schedule" });

	await expect(
		page.getByRole("heading", { name: /^Tomorrow, / }),
	).toBeVisible();

	// Another month starts on its 1st
	await schedule.getByRole("button", { name: "Next month" }).click();
	await schedule.getByRole("button", { name: "Next month" }).click();
	await expect(
		schedule.getByRole("button", { name: / 1: / }),
	).toHaveAttribute("aria-pressed", "true");

	await schedule.getByRole("button", { name: / 15: / }).click();
	await expect(
		schedule.getByRole("button", { name: / 15: / }),
	).toHaveAttribute("aria-pressed", "true");
	await expect(page.getByText("Nothing scheduled")).toBeVisible();
});

for (const { name, width, height } of [
	{ name: "tablet", width: 820, height: 1180 },
	{ name: "desktop", width: 1440, height: 900 },
]) {
	test(`${name} centers the Log Workout modal on screen`, async ({
		authedPage: page,
	}) => {
		await page.setViewportSize({ width, height });
		await openWorkouts(page);
		await page.getByRole("button", { name: "New", exact: true }).click();
		await page.getByRole("button", { name: "Log Workout" }).click();

		const modal = page.locator('[class*="_MultiStepModal_"]').first();
		await expect(modal).toBeVisible();
		const box = (await modal.boundingBox())!;

		expect(box.y).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width / 2).toBeCloseTo(width / 2, 0);
		expect(box.y + box.height / 2).toBeCloseTo(height / 2, 0);
	});
}

for (const { name, width, height } of [
	{ name: "phone", width: 390, height: 844 },
	{ name: "desktop", width: 1440, height: 900 },
]) {
	test(`${name} shows what's missing on the Log Workout summary`, async ({
		authedPage: page,
	}) => {
		await page.setViewportSize({ width, height });
		await openWorkouts(page);
		await page.getByRole("button", { name: "New", exact: true }).click();
		await page.getByRole("button", { name: "Log Workout" }).click();

		const next = page.getByRole("button", { name: "Next", exact: true });
		await next.click();
		await page.locator("#workoutDate").fill("");
		await next.click();
		await next.click();

		await expect(page.getByText("No workout selected.")).toBeVisible();
		await expect(page.getByText("Not set")).toHaveCount(3); // date, length & time
		await expect(
			page.getByRole("button", { name: "Save", exact: true }),
		).toBeVisible();
	});
}
