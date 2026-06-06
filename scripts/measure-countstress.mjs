// Measure the _Responsive/CountStress story: overflow per (component, count) at
// 3 widths. Flags components whose overflow GROWS with item count (i.e. they
// don't degrade gracefully — no wrap/scroll).
import puppeteer from "/Users/chrislearey/Documents/Projects/delible/webapp/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ID = "responsive-countstress--stress";
const WIDTHS = [320, 768, 1280];
const COUNTS = [2, 6, 12];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const data = {}; // name -> { [w]: { [n]: overflow } }
const errored = new Set();
for (const W of WIDTHS) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: 900, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:6007/iframe.html?id=${ID}&viewMode=story`, { waitUntil: "networkidle0", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2000));
  const probes = await page.evaluate(() =>
    [...document.querySelectorAll("[data-probe]")].map((el) => ({
      key: el.getAttribute("data-probe"),
      overflow: Math.max(0, el.scrollWidth - el.clientWidth),
      err: !!el.querySelector("span[style*='red']") || /⚠/.test(el.textContent || ""),
    }))
  );
  for (const p of probes) {
    const [name, n] = p.key.split("@");
    if (p.err) errored.add(name);
    (data[name] ??= {})[W] ??= {};
    data[name][W][n] = p.overflow;
  }
  await page.close();
}
await browser.close();

console.log(`\n=== COUNT-STRESS AUDIT — overflow(px) by count @ widths ${WIDTHS.join("/")} ===\n`);
const verdicts = [];
for (const name of Object.keys(data)) {
  if (errored.has(name)) { console.log(`${name.padEnd(12)} ⚠ render error (check props)`); continue; }
  const cell = (W) => COUNTS.map((n) => `${n}:${(data[name][W]?.[n] ?? 0)}`).join(" ");
  // breakage: overflow at high count notably exceeds low count, at any width
  let breaks = false;
  for (const W of WIDTHS) {
    const lo = data[name][W]?.[COUNTS[0]] ?? 0;
    const hi = data[name][W]?.[COUNTS[COUNTS.length - 1]] ?? 0;
    if (hi > 2 && hi - lo > 8) breaks = true;
  }
  verdicts.push({ name, breaks });
  const flag = breaks ? "🔴 grows w/count" : "🟢 ok";
  console.log(`${name.padEnd(12)} ${flag.padEnd(18)} 320[${cell(320)}]  768[${cell(768)}]  1280[${cell(1280)}]`);
}
console.log(`\nRead: each [a:x b:y c:z] = overflow px at counts ${COUNTS.join("/")}.`);
console.log(`🔴 = overflow grows as item count rises (no wrap/scroll → breaks at high counts).`);
console.log(`Flagged: ${verdicts.filter((v) => v.breaks).map((v) => v.name).join(", ") || "none"}`);
