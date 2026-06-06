// Rendered responsive audit: load the _Responsive/Probes story at 3 viewport
// widths and measure, per component: overflow (content wider than container) and
// whether the rendered width tracks the container (responsive) or stays fixed.
import puppeteer from "/Users/chrislearey/Documents/Projects/delible/webapp/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ID = "responsive-probes--probes";
const WIDTHS = [320, 768, 1280];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const byName = {};
for (const W of WIDTHS) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: 900, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:6007/iframe.html?id=${ID}&viewMode=story`, { waitUntil: "networkidle0", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1800)); // let rough.js draw
  const probes = await page.evaluate(() => {
    return [...document.querySelectorAll("[data-probe]")].map((el) => {
      const child = el.firstElementChild;
      const cw = child ? Math.round(child.getBoundingClientRect().width) : 0;
      return {
        name: el.getAttribute("data-probe"),
        container: Math.round(el.clientWidth),
        childW: cw,
        overflow: Math.max(0, el.scrollWidth - el.clientWidth),
      };
    });
  });
  for (const p of probes) {
    byName[p.name] ??= { name: p.name };
    byName[p.name][`w${W}`] = p;
  }
  await page.close();
}
await browser.close();

const rows = Object.values(byName);

// Overflow offenders (content exceeds container) — always a real responsive bug.
const overflow = rows
  .map((r) => ({ name: r.name, o320: r.w320?.overflow || 0, o768: r.w768?.overflow || 0, o1280: r.w1280?.overflow || 0 }))
  .filter((r) => r.o320 > 2 || r.o768 > 2 || r.o1280 > 2)
  .sort((a, b) => b.o320 - a.o320);

// Fixed-width / non-filling: rendered width barely changes across viewports AND
// stays well under the widest container (so it won't fill / won't shrink).
const fixed = rows
  .map((r) => {
    const a = r.w320?.childW || 0, c = r.w1280?.childW || 0, cont = r.w1280?.container || 1;
    const tracks = c - a;            // how much the child grew from 320→1280
    return { name: r.name, w320: a, w1280: c, contW: cont, grew: tracks, fillRatio: cont ? c / cont : 0 };
  })
  .filter((r) => r.grew < 24 && r.fillRatio < 0.75 && r.w1280 > 0) // didn't grow, doesn't fill
  .sort((a, b) => a.fillRatio - b.fillRatio);

console.log(`\n=== RENDERED RESPONSIVE AUDIT (${rows.length} probes @ ${WIDTHS.join("/")}) ===\n`);
console.log(`--- OVERFLOW (content wider than container — real bug, worst at 320) ---`);
if (!overflow.length) console.log("  none ✓");
for (const r of overflow) console.log(`  ${r.name.padEnd(22)} 320:+${r.o320}px  768:+${r.o768}px  1280:+${r.o1280}px`);

console.log(`\n--- FIXED-WIDTH / NON-FILLING (width ~constant 320→1280, fills <75% at wide) ---`);
console.log(`    (expected for intrinsic controls like buttons/badges/icons — judge by component role)`);
if (!fixed.length) console.log("  none");
for (const r of fixed) console.log(`  ${r.name.padEnd(22)} width 320:${r.w320}px → 1280:${r.w1280}px  (container ${r.contW}px, fills ${(r.fillRatio*100).toFixed(0)}%)`);
