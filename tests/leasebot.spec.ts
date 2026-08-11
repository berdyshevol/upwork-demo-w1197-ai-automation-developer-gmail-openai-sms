import { test, expect, type Page } from "@playwright/test";

const MOCK_BYOK = '{"provider":"mock","apiKey":"test","model":"mock"}';

/** Seed a mock BYOK config so the "live AI" path runs against a stubbed model. */
async function useMockProvider(page: Page) {
  await page.addInitScript((blob) => {
    window.localStorage.setItem("byok", blob as string);
  }, MOCK_BYOK);
}

/** Open an inquiry by the sender name shown in the inbox list. */
async function openInquiry(page: Page, name: string) {
  await page.getByTestId("inquiry-item").filter({ hasText: name }).first().click();
  await expect(page.getByTestId("email-body")).toContainText(name.split(" ")[0]);
}

async function processSelected(page: Page) {
  await page.getByTestId("process-btn").click();
  await expect(page.getByTestId("result-panel")).toBeVisible();
}

test.describe("LeaseBot — AI leasing assistant demo", () => {
  test("FR1/FR12: inbox lists the seeded rental inquiries with status and a Simulated badge", async ({
    page,
  }) => {
    await page.goto("/");
    const items = page.getByTestId("inquiry-item");
    expect(await items.count()).toBeGreaterThanOrEqual(6);

    const first = items.first();
    await expect(first).toContainText("Maria Alvarez");
    await expect(first.getByTestId("inquiry-status")).toHaveText(/unprocessed/i);
    await expect(first.getByTestId("inquiry-received")).toContainText("2026");

    await expect(page.getByTestId("simulated-badge").first()).toContainText(
      "Simulated — Gmail / Whippy / Google Calendar"
    );
  });

  test("FR2: selecting an inquiry shows its full body next to the listing it references", async ({
    page,
  }) => {
    await page.goto("/");
    await openInquiry(page, "Priya Raghunathan");

    await expect(page.getByTestId("email-subject")).toContainText("washer/dryer");
    await expect(page.getByTestId("email-body")).toContainText("one indoor cat");

    const listing = page.getByTestId("listing-card");
    await expect(listing).toContainText("1428 Marigold Court");
    await expect(listing).toContainText("$2,150");
    await expect(listing).toContainText("40 lb");
  });

  test("AC1 (FR3–FR8): processing Maria fills prospect fields, a qualified verdict, a parking answer, an SMS under 320 chars and 3 unbooked slots", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");
    await openInquiry(page, "Maria Alvarez");
    await processSelected(page);

    // FR4 — extracted prospect fields
    await expect(page.getByTestId("field-name")).toContainText("Maria Alvarez");
    await expect(page.getByTestId("field-phone")).toContainText("512");
    await expect(page.getByTestId("field-email")).toContainText("@");
    await expect(page.getByTestId("field-movein")).toContainText("September 1, 2026");
    await expect(page.getByTestId("field-bedrooms")).toContainText("2");
    await expect(page.getByTestId("field-pets")).toContainText(/no pets/i);
    await expect(page.getByTestId("field-income")).toContainText("82,000");

    // FR5 — verdict + reasons
    await expect(page.getByTestId("verdict")).toHaveText(/qualified/i);
    const reasons = page.getByTestId("reason");
    expect(await reasons.count()).toBeGreaterThanOrEqual(3);
    await expect(page.getByTestId("reasons")).toContainText("$6,450");

    // FR6 — email draft answers the parking question from listing facts
    const emailBody = await page.getByTestId("email-draft-body").inputValue();
    expect(emailBody.toLowerCase()).toContain("parking");
    expect(emailBody).toContain("covered");
    expect(emailBody).toContain("$75");

    // FR7 — SMS under 320 chars with a live counter
    const sms = await page.getByTestId("sms-draft").inputValue();
    expect(sms.length).toBeGreaterThan(20);
    expect(sms.length).toBeLessThanOrEqual(320);
    await expect(page.getByTestId("sms-charcount")).toHaveText(`${sms.length} / 320`);

    // FR8 — exactly 3 proposed slots, none of them booked
    const slots = page.getByTestId("slot-option");
    await expect(slots).toHaveCount(3);
    for (const slot of await slots.all()) {
      await expect(slot).toHaveAttribute("data-booked", "false");
    }
  });

  test("AC2 (FR5): processing Dan returns needs-info naming the missing income and the pet-weight limit", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");
    await openInquiry(page, "Dan Whitaker");
    await processSelected(page);

    await expect(page.getByTestId("verdict")).toHaveText(/needs-info/i);

    const reasons = page.getByTestId("reasons");
    await expect(reasons).toContainText(/income not stated/i);
    await expect(reasons).toContainText("40 lb");
    await expect(page.getByTestId("field-income")).toContainText(/not stated/i);
  });

  test("AC3 (FR9–FR11): editing the drafts and sending marks the inquiry processed and writes 3 activity rows", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");
    await openInquiry(page, "Maria Alvarez");
    await processSelected(page);

    // FR9 — edit both drafts
    const emailBox = page.getByTestId("email-draft-body");
    await emailBox.fill("Hi Maria, one covered space is included and a second garage space is $75/month.");
    const smsBox = page.getByTestId("sms-draft");
    await smsBox.fill("Hi Maria - Unit 3B is open Sept 1. Covered space included. Reply to pick a tour time.");
    await expect(page.getByTestId("sms-charcount")).toHaveText("85 / 320");

    // FR10 — simulated sends
    await page.getByTestId("slot-option").first().click();
    await page.getByTestId("send-email-btn").click();
    await page.getByTestId("send-sms-btn").click();
    await page.getByTestId("book-slot-btn").click();

    const mariaStatus = page
      .getByTestId("inquiry-item")
      .filter({ hasText: "Maria Alvarez" })
      .getByTestId("inquiry-status");
    await expect(mariaStatus).toHaveAttribute("data-status", "processed");
    await expect(mariaStatus).toHaveText("processed");

    // FR11 — append-only activity log with timestamp, channel and recipient
    await page.getByTestId("nav-activity").click();
    const rows = page.getByTestId("activity-row");
    await expect(rows).toHaveCount(3);
    await expect(page.getByTestId("activity-row").filter({ hasText: "email" }).first()).toContainText(
      "maria.alvarez.tx@gmail.com"
    );
    await expect(page.locator('[data-testid="activity-row"][data-channel="sms"]')).toHaveCount(1);
    await expect(page.locator('[data-testid="activity-row"][data-channel="calendar"]')).toHaveCount(1);
    await expect(rows.first().getByTestId("activity-time")).toContainText(":");
  });

  test("AC4 (FR14): the JSON panel exposes a consistently shaped structured object for every processed inquiry", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");

    const shapes: string[] = [];
    for (const name of ["Maria Alvarez", "Greg Santoro"]) {
      await openInquiry(page, name);
      await processSelected(page);
      await page.getByTestId("json-toggle").click();
      const raw = await page.getByTestId("json-body").innerText();
      const parsed = JSON.parse(raw);
      expect(Object.keys(parsed).sort()).toEqual(
        ["emailDraft", "generatedAt", "inquiryId", "proposedSlotIds", "prospect", "screening", "smsDraft", "source"]
      );
      expect(parsed.proposedSlotIds).toHaveLength(3);
      shapes.push(Object.keys(parsed.prospect).sort().join(","));
    }
    expect(shapes[0]).toEqual(shapes[1]);
  });

  test("AC5 (FR12): no API key or secret leaks into the page source or the network", async ({ page }) => {
    const externalCalls: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (/api\.openai\.com|api\.anthropic\.com|generativelanguage\.googleapis\.com/.test(url)) {
        externalCalls.push(url);
      }
    });

    await page.goto("/");
    await openInquiry(page, "Maria Alvarez");
    await processSelected(page);

    expect(externalCalls).toEqual([]);
    const source = await page.content();
    expect(source).not.toMatch(/sk-(ant|proj|or)?-?[A-Za-z0-9_-]{20,}/);
    expect(source).not.toMatch(/OPENAI_API_KEY|ANTHROPIC_API_KEY|GOOGLE_GENERATIVE_AI_API_KEY/);

    const badges = page.getByTestId("simulated-badge");
    expect(await badges.count()).toBeGreaterThanOrEqual(2);
  });

  test("FR13: with no key configured the fallback banner appears and FR4–FR8 stay fully populated", async ({
    page,
  }) => {
    await page.goto("/");
    const banner = page.getByTestId("fallback-banner");
    await expect(banner).toContainText(/fallback mode/i);
    await expect(banner).toContainText(
      "Choose a provider and paste your API key in Settings to enable live AI."
    );

    await openInquiry(page, "Maria Alvarez");
    await processSelected(page);

    await expect(page.getByTestId("result-source")).toContainText(/fallback/i);
    await expect(page.getByTestId("field-name")).toContainText("Maria Alvarez");
    await expect(page.getByTestId("verdict")).toHaveText(/qualified/i);
    await expect(page.getByTestId("slot-option")).toHaveCount(3);
    expect((await page.getByTestId("sms-draft").inputValue()).length).toBeLessThanOrEqual(320);
    expect((await page.getByTestId("email-draft-body").inputValue()).length).toBeGreaterThan(80);
  });

  test("BYOK happy path: a saved key switches the run to the live AI path with no fallback banner", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");
    await expect(page.getByTestId("fallback-banner")).toHaveCount(0);

    await openInquiry(page, "Maria Alvarez");
    await processSelected(page);

    await expect(page.getByTestId("result-source")).toContainText(/live ai/i);
    await expect(page.getByTestId("field-name")).toContainText("Maria Alvarez");
    await expect(page.getByTestId("verdict")).toHaveText(/qualified/i);
  });

  test("Settings: BYOK provider/model/key round-trips through localStorage and Clear wipes it", async ({
    page,
  }) => {
    await page.goto("/settings");
    await page.getByTestId("provider-select").selectOption("openai");
    await expect(page.getByTestId("apikey-label")).toContainText("OpenAI API key");
    await expect(page.getByTestId("model-select").locator("option").first()).toHaveText("gpt-4o-mini");

    await page.getByTestId("provider-select").selectOption("anthropic");
    await expect(page.getByTestId("apikey-label")).toContainText("Anthropic API key");
    await expect(page.getByTestId("model-select").locator("option").first()).toHaveText("claude-haiku-4-5");

    await page.getByTestId("apikey-input").fill("test-key-value");
    await page.getByTestId("save-btn").click();
    await expect(page.getByTestId("settings-status")).toContainText(/saved/i);

    const stored = await page.evaluate(() => window.localStorage.getItem("byok"));
    expect(JSON.parse(stored ?? "{}")).toMatchObject({
      provider: "anthropic",
      apiKey: "test-key-value",
      model: "claude-haiku-4-5",
    });

    await page.getByTestId("clear-btn").click();
    expect(await page.evaluate(() => window.localStorage.getItem("byok"))).toBeNull();
  });

  test("FR15: Auto-process all runs the remaining inquiries sequentially with per-item progress", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");
    await openInquiry(page, "Maria Alvarez");
    await processSelected(page);

    await page.getByTestId("autoprocess-btn").click();
    await expect(page.getByTestId("autoprocess-status")).toContainText(/done/i, { timeout: 60_000 });

    const rows = page.getByTestId("autoprocess-row");
    expect(await rows.count()).toBeGreaterThanOrEqual(6);
    await expect(rows.filter({ hasText: "Dan Whitaker" })).toContainText("needs-info");
    await expect(rows.filter({ hasText: "Victor Nkemelu" })).toContainText("disqualified");
  });

  test("FR5 edge: an income below 3x rent yields a disqualified verdict naming the shortfall", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");
    await openInquiry(page, "Victor Nkemelu");
    await processSelected(page);

    await expect(page.getByTestId("verdict")).toHaveText(/disqualified/i);
    await expect(page.getByTestId("reasons")).toContainText("$3,200");
    await expect(page.getByTestId("reasons")).toContainText("$6,450");
  });

  test("FR8 edge: slots already marked booked are never proposed, before or after a booking", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");

    const bookedLabels = ["Tue, Aug 11, 2026 · 2:30 PM", "Thu, Aug 13, 2026 · 11:00 AM"];
    await openInquiry(page, "Maria Alvarez");
    await processSelected(page);

    const firstRun = await page.getByTestId("slot-option").allInnerTexts();
    for (const label of bookedLabels) {
      expect(firstRun.join(" | ")).not.toContain(label);
    }

    await page.getByTestId("slot-option").first().click();
    await page.getByTestId("book-slot-btn").click();

    await openInquiry(page, "Priya Raghunathan");
    await processSelected(page);
    const secondRun = await page.getByTestId("slot-option").allInnerTexts();
    await expect(page.getByTestId("slot-option")).toHaveCount(3);
    expect(secondRun.join(" | ")).not.toContain(firstRun[0]);
  });

  test("FR7 edge: the SMS counter tracks edits live and flags anything over the 320 character limit", async ({
    page,
  }) => {
    await useMockProvider(page);
    await page.goto("/");
    await openInquiry(page, "Greg Santoro");
    await processSelected(page);

    const sms = page.getByTestId("sms-draft");
    await sms.fill("Short note.");
    await expect(page.getByTestId("sms-charcount")).toHaveText("11 / 320");
    await expect(page.getByTestId("sms-overlimit")).toHaveCount(0);

    await sms.fill("x".repeat(321));
    await expect(page.getByTestId("sms-charcount")).toHaveText("321 / 320");
    await expect(page.getByTestId("sms-overlimit")).toBeVisible();
    await expect(page.getByTestId("send-sms-btn")).toBeDisabled();
  });
});
