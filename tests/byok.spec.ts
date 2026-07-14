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

// BYOK gate: without a key the AI feature is disabled and shows the hint
test("without an API key the AI tool is disabled and shows the settings hint", async ({
  page,
}) => {
  await page.goto("/dashboard/ai");
  await expect(
    page.getByText(
      /choose a provider and paste your api key in settings to enable live ai/i
    )
  ).toBeVisible();
  await page
    .getByLabel(/text to summarize/i)
    .fill("Some pasted text that should not be summarizable without a key.");
  await expect(
    page.getByRole("button", { name: /summarize/i })
  ).toBeDisabled();
});

// BYOK happy path: with a saved key the mock provider returns deterministic output
test("with a saved key the summarizer produces deterministic mock output", async ({
  page,
}) => {
  await seedMockByok(page);
  await page.goto("/dashboard/ai");
  await expect(
    page.getByText(/choose a provider and paste your api key in settings/i)
  ).toHaveCount(0);
  await page
    .getByLabel(/text to summarize/i)
    .fill("The quarterly report covers hiring, revenue and the new AI roadmap.");
  await page.getByRole("button", { name: /summarize/i }).click();
  const result = page.getByTestId("summary-result");
  await expect(result).toBeVisible({ timeout: 5_000 });
  await expect(result).toContainText(/mock summary/i);
});

// Edge case: empty input cannot be summarized even with a key
test("summarize is disabled while the input is empty", async ({ page }) => {
  await seedMockByok(page);
  await page.goto("/dashboard/ai");
  await expect(
    page.getByRole("button", { name: /summarize/i })
  ).toBeDisabled();
});

// Settings UI: provider/model dropdowns, dynamic key label, save persists to localStorage.byok
test("settings saves provider, key and model to localStorage.byok", async ({
  page,
}) => {
  await page.goto("/settings");

  // key label follows the selected provider
  await expect(page.getByLabel(/anthropic api key/i)).toBeVisible();
  await page.getByLabel(/provider/i).selectOption("openai");
  await expect(page.getByLabel(/openai api key/i)).toBeVisible();

  // model options follow the provider
  await page.getByLabel(/model/i).selectOption("gpt-4o");
  await page.getByLabel(/openai api key/i).fill("sk-test-not-a-real-key");
  await page.getByRole("button", { name: /save/i }).click();

  const stored = await page.evaluate(() =>
    window.localStorage.getItem("byok")
  );
  expect(stored).not.toBeNull();
  expect(JSON.parse(stored as string)).toEqual({
    provider: "openai",
    apiKey: "sk-test-not-a-real-key",
    model: "gpt-4o",
  });
});

// Settings UI: clear wipes localStorage.byok and the AI gate closes again
// (seeded via evaluate + reload, not addInitScript, so navigation after the
// clear doesn't re-seed the key and mask a broken Clear button)
test("clear button wipes localStorage.byok", async ({ page }) => {
  await page.goto("/settings");
  await page.evaluate(
    (value) => window.localStorage.setItem("byok", value),
    MOCK_BYOK
  );
  await page.reload();
  await page.getByRole("button", { name: /clear/i }).click();
  const stored = await page.evaluate(() =>
    window.localStorage.getItem("byok")
  );
  expect(stored).toBeNull();

  await page.goto("/dashboard/ai");
  await expect(
    page.getByText(
      /choose a provider and paste your api key in settings to enable live ai/i
    )
  ).toBeVisible();
});
