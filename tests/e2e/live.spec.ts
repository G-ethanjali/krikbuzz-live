import { test, expect } from "@playwright/test";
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
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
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
