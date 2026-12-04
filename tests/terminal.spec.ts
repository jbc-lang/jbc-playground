import { expect, test, type Page } from "./cdn";
import { readFileSync } from "node:fs";

const fixture = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const rows = (page: Page) => page.locator("#terminal .xterm-rows > div");

async function openEditor(page: Page) {
  await page.goto("./");
  await expect(page.locator("#filename")).toHaveValue("hello.b");
}

async function run(page: Page) {
  await page.getByRole("button", { name: "Run", exact: true }).click();
}

// The whole grid is inside the terminal pane, and uses most of one of its sides.
async function expectFitted(page: Page) {
  await expect(async () => {
    const pane = (await page.locator("#terminal-screen").boundingBox())!;
    const grid = (await page.locator("#terminal .xterm-screen").boundingBox())!;
    expect(grid.width).toBeLessThanOrEqual(pane.width);
    expect(grid.height).toBeLessThanOrEqual(pane.height);
    expect(Math.max(grid.width / pane.width, grid.height / pane.height)).toBeGreaterThan(0.85);
  }).toPass();
}

test("draws cursor addressing in the terminal and keeps the mode after a reload", async ({ page }) => {
  await openEditor(page);
  await expect(page.locator("#terminal")).toBeHidden();
  await page.getByLabel("Output", { exact: true }).selectOption("terminal");
  await expect(page.locator("#streams")).toBeHidden();
  await expect(rows(page)).toHaveCount(24);
  await expectFitted(page);

  await page.getByLabel("jBC source").fill(fixture("fixtures/terminal.b"));
  await run(page);
  await expect(page.getByRole("status")).toHaveText("Exited with status 0", { timeout: 20000 });
  await expect(rows(page).nth(0)).toHaveText("80x24 vt100");
  await expect(rows(page).nth(3)).toHaveText(/^\s{5}at five, three\s*$/);
  await expect(rows(page).nth(23)).toHaveText(/^\s{10}last row\s*$/);
  await expect(page.locator("#stdout")).toHaveText("");

  await page.getByLabel("Columns").fill("40");
  await page.getByLabel("Rows").fill("10");
  await page.getByLabel("Rows").blur();
  await expect(rows(page)).toHaveCount(10);
  await expectFitted(page);
  await page.getByLabel("jBC source").fill('CRT SYSTEM(2):"x":SYSTEM(3)');
  await run(page);
  await expect(page.getByRole("status")).toHaveText("Exited with status 0", { timeout: 20000 });
  await expect(rows(page).nth(0)).toHaveText("40x10");

  await page.reload();
  await expect(page.getByLabel("Output", { exact: true })).toHaveValue("terminal");
  await expect(rows(page)).toHaveCount(10);
});

test("offers the terminal when a raw run prints cursor codes", async ({ page }) => {
  await openEditor(page);
  await run(page);
  await expect(page.getByRole("status")).toHaveText("Exited with status 0", { timeout: 20000 });
  await expect(page.locator("#terminal-hint")).toBeHidden();

  await page.getByLabel("jBC source").fill(fixture("fixtures/terminal.b"));
  await run(page);
  await expect(page.getByRole("status")).toHaveText("Exited with status 0", { timeout: 20000 });
  await expect(page.locator("#terminal-hint")).toContainText("This program controls the cursor");
  await page.getByRole("button", { name: "Run it in the terminal" }).click();
  await expect(page.getByLabel("Output", { exact: true })).toHaveValue("terminal");
  await expect(page.locator("#terminal-hint")).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("Exited with status 0", { timeout: 20000 });
  await expect(rows(page).nth(3)).toHaveText(/^\s{5}at five, three\s*$/);
});

test("shows a runtime error in the terminal", async ({ page }) => {
  await openEditor(page);
  await page.getByLabel("Output", { exact: true }).selectOption("terminal");
  await page.getByLabel("jBC source").fill('CRT "before"\nINPUT A\n');
  await run(page);
  await expect(page.getByRole("status")).toHaveText("Exited with status 6", { timeout: 20000 });
  await expect(page.locator("#terminal .xterm-rows")).toContainText("before");
  await expect(page.locator("#terminal .xterm-rows")).toContainText("STDIN");
});

test("draws the cursor example cell by cell", async ({ page }) => {
  await openEditor(page);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByLabel("Example").selectOption("cursor");
  await expect(page.locator("#filename")).toHaveValue("cursor.b");
  await expect(page.getByLabel("Output", { exact: true })).toHaveValue("terminal");
  await run(page);
  // The border appears a cell at a time: its top edge is there before the end.
  await expect(rows(page).nth(0)).toHaveText(`+${"-".repeat(78)}+`, { timeout: 20000 });
  await expect(page.getByRole("status")).toHaveText("Running…");
  await expect(page.getByRole("status")).toHaveText("Exited with status 0", { timeout: 20000 });
  await expect(rows(page).nth(23)).toHaveText(`+${"-".repeat(78)}+`);
  await expect(rows(page).nth(5)).toHaveText(`|${" ".repeat(78)}|`);
  await expect(rows(page).nth(11)).toHaveText(/^\|\s{19}jBC moves the cursor with @\(column, row\)\s{19}\|$/);
  await expect(rows(page).nth(13)).toContainText(" 80 by 24 ");
});

test("animates the banner example until the time limit", async ({ page }) => {
  await openEditor(page);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByLabel("Example").selectOption("banner");
  await expect(page.locator("#filename")).toHaveValue("banner.b");
  await expect(page.getByLabel("Output", { exact: true })).toHaveValue("terminal");
  await page.getByLabel("Time limit, s").fill("3");
  await page.getByLabel("Time limit, s").blur();
  await run(page);
  await expect(page.getByRole("status")).toHaveText("Running…", { timeout: 20000 });
  await expect(page.locator("#terminal .xterm-rows")).toContainText("XXXXXX");
  const first = await page.locator("#terminal .xterm-rows").textContent();
  await expect(page.locator("#terminal .xterm-rows")).not.toHaveText(first!);
  // More than the 64 KiB of a raw run, and the first row stays on the screen.
  await expect(page.getByRole("status")).toHaveText("Run exceeded 3 seconds", { timeout: 10000 });
  await expect(rows(page)).toHaveCount(24);
  await expectFitted(page);
});

test("waits for SLEEP and MSLEEP in a raw run", async ({ page }) => {
  await openEditor(page);
  await page.getByLabel("jBC source").fill(fixture("fixtures/sleep.b"));
  await run(page);
  await expect(page.getByRole("status")).toHaveText("Exited with status 0", { timeout: 20000 });
  await expect(page.locator("#stdout")).toHaveText("awake\n");
});
