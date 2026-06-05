// Capture readable screenshots of the sweep: dark panel and light panel separately,
// each clipped to its own column at full width, plus the dark column sliced into
// vertical chunks so text stays legible for visual review.
import puppeteer from "/Users/chrislearey/Documents/Projects/delible/webapp/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = "http://localhost:6007/iframe.html?id=sweep-all-components--light-and-dark&viewMode=story";
const OUT = "/Users/chrislearey/Documents/Projects/blackchalk/.claude-dev";

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--force-color-profile=srgb"] });
const page = await browser.newPage();
// Wide viewport so each column is ~900px.
await page.setViewport({ width: 1900, height: 1400, deviceScaleFactor: 1.5 });
await page.goto(URL, { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 3000));

const labels = ["light", "dark"];
const panels = [
  await page.$('[data-sweep-panel="light"]'),
  await page.$('[data-sweep-panel="dark"]'),
];
for (let i = 0; i < panels.length; i++) {
  const box = await panels[i].boundingBox();
  const full = await page.screenshot({
    clip: { x: box.x, y: box.y, width: box.width, height: box.height },
  });
  // Slice into chunks of max 1600px tall for legibility.
  const chunkH = 1500;
  const chunks = Math.ceil(box.height / chunkH);
  for (let c = 0; c < chunks; c++) {
    const y = box.y + c * chunkH;
    const h = Math.min(chunkH, box.y + box.height - y);
    if (h < 10) break;
    await page.screenshot({
      path: `${OUT}/sweep-${labels[i]}-${c}.png`,
      clip: { x: box.x, y, width: box.width, height: h },
    });
  }
  console.log(`${labels[i]}: ${chunks} chunks, height ${Math.round(box.height)}`);
}
await browser.close();
