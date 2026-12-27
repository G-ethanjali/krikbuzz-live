import { test, expect } from "@playwright/test";
test("sidebar, keyboard search, theme, notifications and mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const button = (name: string | RegExp) => page.getByRole("button", { name });
  await button(/Enter Match Centre/).click();
  await button("Collapse sidebar").click();
  await button("Expand sidebar").click();
  await button("Toggle theme").click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await button("Toggle theme").click();
  await button(/^Notifications/).click();
  await button("Close notifications").click();
  await button("Search matches").focus();
  await page.keyboard.press("Enter");
  const query = page.getByRole("searchbox");
  await query.fill("Jaipur");
  await expect(button(/Jaipur Falcons vs Kochi Tides/)).toBeVisible();
  await query.fill("Sharma");
  await button(/A Sharma/).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 900 });
  await button("Open menu").click();
  await button(/^Stats$/).click();
  await expect(page.getByText("Runs per over")).toBeVisible();
});
test("responsive centre, signup, question, prediction and sign out", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const perf = { lcp: 0, cls: 0 };
    Object.assign(window, { perf });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) perf.lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & {
        hadRecentInput: boolean;
        value: number;
      })[])
        if (!e.hadRecentInput) perf.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/");
  await page.getByText("Enter Match Centre").waitFor();
  await page.waitForTimeout(1500);
  console.log(
    "Landing",
    await page.evaluate(() => Reflect.get(window, "perf")),
  );
  await page.getByText("Enter Match Centre").click();
  for (const width of [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(".recent .chip").first()).toBeVisible();
    await page.screenshot({ path: "test-results/" + width + ".png" });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(page.locator(".good")).toHaveText(/Live/);
  const initial = await page.locator(".timeline article").first().textContent();
  await expect
    .poll(async () => page.locator(".timeline article").first().textContent(), {
      timeout: 10000,
    })
    .not.toBe(initial);
  await button("Stats").click();
  await expect(page.getByText("Runs per over")).toBeVisible();
  await button("Sign in").click();
  await button("New fan? Sign up").click();
  await page.getByLabel("Name", { exact: true }).fill("Test Fan");
  await page.getByLabel("Email").fill(Date.now() + "@example.org");
  for (const name of ["Password", "Confirm password"])
    await page.getByLabel(name, { exact: true }).fill("Testing passphrase");
  await button("Create account").click();
  await button("Test Fan").waitFor();
  await button("AI").click();
  await page
    .getByLabel("Question", { exact: true })
    .fill("What is the current run rate?");
  await button("Ask").click();
  await expect(page.getByText(/Run rate:/)).toBeVisible();
  await button("Chat").click();
  await page.getByLabel("Message", { exact: true }).fill("idiot");
  await button("Send").click();
  await expect(page.getByText(/respectful/)).toBeVisible();
  await button("Predict").click();
  if (await button("6-10").isVisible()) {
    await button("6-10").click();
    await expect(page.getByText(/Saved/)).toBeVisible();
  }
  await button("Test Fan").click();
  await button("Sign out").click();
  await expect(button("Sign in")).toBeVisible();
  expect(errors).toEqual([]);
});

test("keyboard, empty feed, offline and reconnect", async ({
  page,
  context,
}) => {
  await page.route("**/api/matches/demo/balls?*", (route) =>
    route.fulfill({ json: { balls: [] } }),
  );
  await page.goto("/");
  const enter = page.getByRole("button", { name: /Enter Match Centre/ });
  await enter.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".good")).toHaveText(/Live/);
  await expect(page.locator(".timeline article")).toHaveCount(0);
  await expect(page.getByText("No matching deliveries yet.")).toBeVisible();
  await page.unroute("**/api/matches/demo/balls?*");
  await context.setOffline(true);
  try {
    await expect(
      page
        .locator("small")
        .filter({ hasText: /Offline/ })
        .first(),
    ).toBeVisible({ timeout: 20000 });
  } finally {
    await context.setOffline(false);
  }
  await expect(page.locator(".good")).toHaveText(/Live/, { timeout: 20000 });
  await expect(page.locator(".timeline article").first()).toBeVisible({
    timeout: 12000,
  });
});

test("loading, server failure and retry", async ({ page }) => {
  await page.route("**/api/matches", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.fulfill({ status: 503, json: { message: "Unavailable" } });
  });
  await page.goto("/");
  await expect(page.getByText(/Loading match/)).toBeVisible();
  const retry = page.getByRole("button", { name: /Retry/ });
  await expect(retry).toBeVisible({ timeout: 10000 });
  await page.unroute("**/api/matches");
  await retry.click();
  await expect(
    page.getByRole("button", { name: /Enter Match Centre/ }),
  ).toBeVisible();
});
