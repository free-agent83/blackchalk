// Headless visual sweep: loads the _Sweep aggregator story (light + dark panels),
// then per story cell computes (a) text/background contrast ratio and (b) horizontal
// overflow. Flags low-contrast (invisible-in-dark) and overflow (layout-blowout) bugs.
// Also writes a full-page screenshot for eyeball review.
import puppeteer from "/Users/chrislearey/Documents/Projects/delible/webapp/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = "http://localhost:6007/iframe.html?id=sweep-all-components--light-and-dark&viewMode=story";

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--force-color-profile=srgb"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1800, height: 1200, deviceScaleFactor: 1 });
await page.goto(URL, { waitUntil: "networkidle0", timeout: 60000 });
// Give rough.js ResizeObservers a beat to draw.
await new Promise((r) => setTimeout(r, 2500));

const result = await page.evaluate(() => {
  function parseRGB(s) {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(",").map((x) => parseFloat(x.trim()));
    return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] };
  }
  function lum({ r, g, b }) {
    const f = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function contrast(fg, bg) {
    const L1 = lum(fg), L2 = lum(bg);
    const hi = Math.max(L1, L2), lo = Math.min(L1, L2);
    return (hi + 0.05) / (lo + 0.05);
  }
  // Effective background: walk up until a non-transparent bg is found.
  function effBg(el) {
    let n = el;
    while (n) {
      const c = parseRGB(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0.5) return c;
      n = n.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }

  const findings = [];
  // Each panel is a top-level .sketch-paper; first = LIGHT, second = DARK.
  const panels = Array.from(document.querySelectorAll(".sketch-paper"));
  panels.forEach((panel, pi) => {
    const theme = panel.getAttribute("data-theme") === "dark" ? "DARK" : "LIGHT";
    // Story cells: divs whose first child is the tiny grey label (fontSize 10).
    const cells = Array.from(panel.querySelectorAll("div")).filter((d) => {
      const lbl = d.firstElementChild;
      return lbl && getComputedStyle(lbl).fontSize === "10px" && d.children.length >= 2;
    });
    cells.forEach((cell) => {
      const label = cell.firstElementChild?.textContent || "?";
      // Find the module title (nearest preceding 13px bold header).
      let title = "";
      let probe = cell.closest("div")?.parentElement;
      const moduleBlock = cell.closest("div[style]");
      // climb to module wrapper and read its header
      let mb = cell.parentElement;
      while (mb && mb.parentElement && mb.parentElement !== panel) mb = mb.parentElement;
      const header = mb?.querySelector("div");
      if (header && getComputedStyle(header).fontSize === "13px") title = header.textContent || "";

      // contrast: check every text node element inside the cell body (skip the label).
      const body = cell.children[1];
      if (!body) return;
      const texts = Array.from(body.querySelectorAll("*")).filter((e) => {
        const t = Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
        return t && e.offsetParent !== null;
      });
      let worst = null;
      texts.forEach((e) => {
        const cs = getComputedStyle(e);
        const fg = parseRGB(cs.color);
        if (!fg || fg.a < 0.3) return;
        const bg = effBg(e);
        const ratio = contrast(fg, bg);
        if (worst === null || ratio < worst.ratio) {
          worst = { ratio, color: cs.color, bg: `rgb(${bg.r},${bg.g},${bg.b})`, snippet: (e.textContent || "").trim().slice(0, 30) };
        }
      });

      // overflow: body content wider than the panel content area.
      const ov = body.scrollWidth - body.clientWidth;

      findings.push({
        theme,
        title,
        label,
        worstContrast: worst ? +worst.ratio.toFixed(2) : null,
        worstSnippet: worst?.snippet || null,
        worstColor: worst?.color || null,
        worstBg: worst?.bg || null,
        overflowPx: ov > 2 ? ov : 0,
      });
    });
  });
  return findings;
});

await page.screenshot({ path: "/Users/chrislearey/Documents/Projects/blackchalk/.claude-dev/sweep-full.png", fullPage: true });
await browser.close();

// Report: flag contrast < 3.0 (likely invisible/very low) and any overflow.
const LOW = 3.0;
const lowContrast = result.filter((f) => f.worstContrast !== null && f.worstContrast < LOW);
const overflow = result.filter((f) => f.overflowPx > 0);

console.log(`\n=== SWEEP: ${result.length} story cells across LIGHT+DARK ===\n`);
console.log(`Low-contrast (<${LOW}:1) cells: ${lowContrast.length}`);
for (const f of lowContrast) {
  console.log(`  [${f.theme}] ${f.title} / ${f.label} — ratio ${f.worstContrast}:1  "${f.worstSnippet}"  color=${f.worstColor} on ${f.worstBg}`);
}
console.log(`\nOverflow cells: ${overflow.length}`);
for (const f of overflow) {
  console.log(`  [${f.theme}] ${f.title} / ${f.label} — +${f.overflowPx}px`);
}
console.log(`\nScreenshot: .claude-dev/sweep-full.png`);
