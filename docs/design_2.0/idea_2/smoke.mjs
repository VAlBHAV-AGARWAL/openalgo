const { chromium } = await import("file:///C:/Users/Vani2/AppData/Roaming/npm/node_modules/@playwright/test/node_modules/playwright/index.mjs");

const BASE = "file:///D:/Vaibhav/Codes/openalgo/docs/design_2.0/idea_2/";
const pages = ["index.html", "orderbook.html", "positions.html", "optionchain.html", "logs.html", "settings.html", "styleguide.html"];

const results = [];
const check = (name, ok, extra = "") => {
  results.push({ name, ok, extra });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  ->  " + extra : ""}`);
};

const browser = await chromium.launch({
  executablePath: "C:/Users/Vani2/AppData/Local/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-win64/chrome-headless-shell.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

for (const p of pages) {
  const url = BASE + p;
  await page.goto(url);
  await page.waitForTimeout(400);
  const title = await page.title();
  check(`${p} loaded`, true, title);
  check(`${p} has shell topbar`, (await page.locator(".topbar").count()) === 1);
  check(`${p} has shell rail`, (await page.locator("#oa-rail").count()) === 1);
  check(`${p} has viewport`, (await page.locator(".viewport").count()) === 1);
  check(`${p} no horizontal overflow on body`, await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth + " / " + document.documentElement.clientWidth));
}

// Menubar dropdown opens / closes
await page.goto(BASE + "index.html");
await page.waitForTimeout(300);
const tradeBtn = page.locator(".mb-btn", { hasText: "Trade" });
await tradeBtn.click();
await page.waitForTimeout(150);
check("menubar Trade dropdown opens", (await page.locator("#oa-m-trade").isVisible()) && (await page.locator("#oa-m-trade").getAttribute("hidden")) === null);
await page.keyboard.press("Escape");
await page.waitForTimeout(150);
check("Escape closes dropdown", (await page.locator("#oa-m-trade").getAttribute("hidden")) !== null);

// Settings dropdown opens with switches
await page.locator(".mb-btn", { hasText: /^Settings$/ }).click();
await page.waitForTimeout(150);
check("Settings mega menu opens", (await page.locator("#oa-m-settings").getAttribute("hidden")) === null);
check("settings menu has theme+density switches", (await page.locator("#oa-m-settings .switch").count()) >= 2);
await page.keyboard.press("Escape");

// Command palette via Ctrl K
await page.keyboard.press("Control+k");
await page.waitForTimeout(200);
check("palette opens with Ctrl K", (await page.locator("#oa-palette").getAttribute("hidden")) === null);
await page.keyboard.type("option");
await page.waitForTimeout(150);
const firstRow = page.locator(".palette-row").first();
check("palette filters rows", (await page.locator(".palette-row").count()) >= 1);
await page.keyboard.press("Escape");

// Mode toggle flips the chip
const modeBefore = await page.locator(".modebtn").getAttribute("aria-pressed");
await page.locator(".modebtn").click();
await page.waitForTimeout(150);
const modeAfter = await page.locator(".modebtn").getAttribute("aria-pressed");
check("mode toggle switches", modeBefore !== modeAfter, `${modeBefore} -> ${modeAfter}`);

// Density switch adds .compact (re-open the settings menu first: Escape closed it)
await page.locator(".mb-btn", { hasText: /^Settings$/ }).click();
await page.waitForTimeout(150);
const hadCompact = await page.evaluate(() => document.documentElement.classList.contains("compact"));
const menuPanel = page.locator(".menu-panel").filter({ has: page.locator("#oa-switch-density") });
await menuPanel.locator(".ml-set").nth(1).click();
await page.waitForTimeout(150);
const isCompactNow = await page.evaluate(() => document.documentElement.classList.contains("compact"));
check("density switch toggles compact", hadCompact !== isCompactNow, `${hadCompact} -> ${isCompactNow}`);
await menuPanel.locator(".ml-set").nth(1).click();

// Theme switch toggles .dark off
const hadDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
const menuPanelT = page.locator(".menu-panel").filter({ has: page.locator("#oa-switch-theme") });
await menuPanelT.locator(".ml-set").nth(0).click();
await page.waitForTimeout(150);
const isDarkNow = await page.evaluate(() => document.documentElement.classList.contains("dark"));
check("theme switch toggles dark", hadDark !== isDarkNow, `${hadDark} -> ${isDarkNow}`);
await menuPanelT.locator(".ml-set").nth(0).click();

// Topbar contents on dashboard
await page.goto(BASE + "index.html");
await page.waitForTimeout(300);
check("topbar has menubar buttons", (await page.locator(".topbar .mb-btn").count()) === 4, String(await page.locator(".topbar .mb-btn").count()));
check("topbar has session chip", (await page.locator(".topbar .session").count()) === 1);
check("topbar has rail quick-access link for dashboard", (await page.locator(".rail .rail-btn").count()) >= 5);

// Order book: full height table
await page.goto(BASE + "orderbook.html");
await page.waitForTimeout(300);
check("orderbook table has rows", (await page.locator(".tbl tbody tr").count()) > 5, String(await page.locator(".tbl tbody tr").count()));
check("orderbook table sticky head", (await page.locator(".tbl thead th").first().evaluate((el) => getComputedStyle(el).position)) === "sticky");
check("orderbook panel is fill", (await page.locator(".panel.fill").count()) === 1);

// Positions: stat strip + split
await page.goto(BASE + "positions.html");
await page.waitForTimeout(300);
check("positions has statbar", (await page.locator(".statbar").count()) === 1);
check("positions has split layout", (await page.locator(".split").count()) === 1);

// Settings: section rail + forms
await page.goto(BASE + "settings.html");
await page.waitForTimeout(300);
check("settings has section nav panel", (await page.locator(".settings-nav .panel").count()) === 1);
check("settings has form grids", (await page.locator(".form-grid").count()) >= 2, String(await page.locator(".form-grid").count()));

// Style guide: icons rendered
await page.goto(BASE + "styleguide.html");
await page.waitForTimeout(300);
check("styleguide renders icon cells", (await page.locator(".icon-cell").count()) > 30, String(await page.locator(".icon-cell").count()));

// Palette opens with '/' too
await page.keyboard.press("/");
await page.waitForTimeout(200);
check("palette opens with /", (await page.locator("#oa-palette").getAttribute("hidden")) === null);
await page.keyboard.press("Escape");

// Errors across all pages visited
check("no page/console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
