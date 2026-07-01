// Screenshots the hidden `_OG/Card` Storybook story at 1200×630 and writes it to the
// docs site's OG image. Requires Storybook running on :6006 (npm run storybook).
//   node scripts/og-shot.mjs
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ID = "og-card--card";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "blackchalk-site", "app", "opengraph-image.png");
const TMP = "/tmp/og-card-2x.png";

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
await page.goto(`http://localhost:6006/iframe.html?id=${ID}&viewMode=story&globals=theme:light`, { waitUntil: "networkidle0", timeout: 60000 });
await page.evaluate(() => (document.fonts?.ready ?? Promise.resolve()));
await new Promise((r) => setTimeout(r, 1200)); // let rough.js finish drawing

const rect = await page.evaluate(() => {
  const root = document.querySelector("#storybook-root");
  const el = [...root.querySelectorAll("*")].find((e) => e.offsetWidth === 1200 && e.offsetHeight === 630);
  if (!el) throw new Error("1200x630 OG card element not found");
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height };
});
await page.screenshot({ path: TMP, clip: rect });
await browser.close();

// Downscale the 2× capture to a crisp, standard 1200×630 with macOS `sips`.
execFileSync("sips", ["-z", "630", "1200", TMP, "--out", OUT]);
console.log("wrote", OUT);
