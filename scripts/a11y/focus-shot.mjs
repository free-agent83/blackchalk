#!/usr/bin/env node
/**
 * Focus-state screenshotter for the vision-judge stage of the a11y loop.
 *
 * axe verifies focus is programmatically SET; only a human/vision-judge can confirm
 * the hand-drawn focus indicator is actually SEEN. This script drives REAL Tab
 * keypresses (so CSS :focus-visible and the JS keyboard-modality halo both fire)
 * until a target element holds focus, then screenshots the rendered story.
 *
 * Usage:
 *   node scripts/a11y/focus-shot.mjs --story sketch-feedback-sketchalert--error-dismissible \
 *        --target 'button[aria-label="Dismiss"]' --theme light --out shot.png
 *
 * --target is a CSS selector the focused element must match (default: stop after
 * --tabs presses). --tabs caps how many Tabs to try (default 25). Requires a
 * current storybook-static/ build (run `npm run build-storybook` after edits).
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const STATIC_DIR = join(ROOT, "storybook-static");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith("--")) acc.push([a.slice(2), arr[i + 1]?.startsWith("--") ? true : arr[i + 1]]);
    return acc;
  }, []),
);
const STORY = args.story;
const TARGET = args.target || null;
const THEME = args.theme || "light";
const MAX_TABS = Number(args.tabs || 25);
const OUT = args.out || join(ROOT, "focus-shot.png");
if (!STORY) { console.error("--story <id> is required"); process.exit(1); }

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml",
  ".png": "image/png", ".map": "application/json", ".ico": "image/x-icon" };

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p === "/") p = "/index.html";
    const fp = join(STATIC_DIR, p);
    if (!fp.startsWith(STATIC_DIR)) return res.writeHead(403).end();
    const body = await readFile(fp); // read BEFORE sending headers so a miss → clean 404
    res.writeHead(200, { "Content-Type": MIME[extname(fp)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404).end("not found"); }
});
const port = await new Promise((r) => server.listen(0, "127.0.0.1", () => r(server.address().port)));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${port}/iframe.html?id=${encodeURIComponent(STORY)}&viewMode=story&globals=theme:${THEME}`,
  { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.querySelector("#storybook-root")?.children.length > 0, { timeout: 15000 }).catch(() => {});
await page.evaluate(() => (document.fonts?.ready ?? Promise.resolve()));
await new Promise((r) => setTimeout(r, 300));

// Drive real Tab presses from the top of the document.
await page.evaluate(() => document.body.focus());
let matched = false;
for (let i = 0; i < MAX_TABS; i++) {
  await page.keyboard.press("Tab");
  await new Promise((r) => setTimeout(r, 40));
  if (TARGET) {
    matched = await page.evaluate((sel) => !!document.activeElement?.matches?.(sel), TARGET);
    if (matched) break;
  }
}
// Let the halo paint.
await new Promise((r) => setTimeout(r, 150));

const active = await page.evaluate(() => {
  const el = document.activeElement;
  return el ? { tag: el.tagName, role: el.getAttribute("role"), label: el.getAttribute("aria-label"), text: (el.textContent || "").trim().slice(0, 40) } : null;
});

const root = await page.$("#storybook-root");
await (root || page).screenshot({ path: OUT });
await browser.close();
server.close();

console.log(JSON.stringify({ out: OUT, story: STORY, theme: THEME, targetMatched: TARGET ? matched : null, focused: active }, null, 2));
