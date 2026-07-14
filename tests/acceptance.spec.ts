import { test, expect, type Page } from "@playwright/test";

const MOCK_BYOK = JSON.stringify({
  provider: "mock",
  apiKey: "test",
  model: "mock",
});

async function seedMockByok(page: Page) {
  await page.addInitScript((value: string) => {
    window.localStorage.setItem("byok", value);
  }, MOCK_BYOK);
}

// AC1: entering any text on `/` reaches `/dashboard`
test("mock login: entering any text on / reaches /dashboard", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel(/email or username/i).fill("demo@client.example");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: /team members/i })
  ).toBeVisible();
});

// AC2: /dashboard lists 5 seeded users; clicking one opens its profile page
test("dashboard lists 5 seeded users and clicking one opens the profile", async ({
  page,
}) => {
  await page.goto("/dashboard");
  const cards = page.getByTestId("user-card");
  await expect(cards).toHaveCount(5);
  const firstName = (await cards.first().getByTestId("user-name").innerText())
    .trim();
  await cards.first().click();
  await expect(page).toHaveURL(/\/dashboard\/[\w-]+$/);
  await expect(
    page.getByRole("heading", { name: firstName })
  ).toBeVisible();
  await expect(page.getByTestId("user-bio")).toBeVisible();
});

// AC3: /dashboard/ai accepts pasted text and returns an AI-generated summary within ~5 seconds
test("AI tool returns a summary within 5 seconds (mock provider)", async ({
  page,
}) => {
  await seedMockByok(page);
  await page.goto("/dashboard/ai");
  await page
    .getByLabel(/text to summarize/i)
    .fill(
      "Our admin panel MVP needs a user directory, profile pages and one real AI feature. " +
        "The AI feature summarizes long onboarding notes so managers can scan them quickly."
    );
  await page.getByRole("button", { name: /summarize/i }).click();
  await expect(page.getByTestId("summary-result")).toBeVisible({
    timeout: 5_000,
  });
  await expect(page.getByTestId("summary-result")).toContainText(
    /mock summary/i
  );
});

// AC4: layout usable and unbroken at mobile viewport width
test("layout has no horizontal overflow at mobile width (375px)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  for (const path of ["/", "/dashboard", "/dashboard/ai"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
  }
  // core content still reachable on mobile
  await page.goto("/dashboard");
  await expect(page.getByTestId("user-card").first()).toBeVisible();
});

// AC4 (desktop): layout usable and unbroken at desktop viewport width
test("layout renders correctly at desktop width (1280px)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/dashboard");
  await expect(page.getByTestId("user-card")).toHaveCount(5);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

// AC5: no console errors across all four routes
test("no console errors on /, /dashboard, profile and /dashboard/ai", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.goto("/dashboard");
  await page.waitForLoadState("networkidle");
  await page.getByTestId("user-card").first().click();
  await page.waitForLoadState("networkidle");
  await page.goto("/dashboard/ai");
  await page.waitForLoadState("networkidle");

  expect(errors, `console errors: ${errors.join("\n")}`).toHaveLength(0);
});
