import puppeteer from "/Users/chrislearey/Documents/Projects/delible/webapp/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = "/Users/chrislearey/Documents/Projects/blackchalk/.claude-dev";
const stories = [
  ["modal", "composed-sketchmodal--default"],
  ["toast", "feedback-sketchtoast--triggered"],
  ["dialog", "primitives-sketchdialog--open"],
];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--force-color-profile=srgb"] });
for (const [name, id] of stories) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1100, height: 800, deviceScaleFactor: 1.5 });
  await page.goto(`http://localhost:6007/iframe.html?id=${id}&viewMode=story&globals=theme:dark`, { waitUntil: "networkidle0", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2000));
  await page.screenshot({ path: `${OUT}/overlay-${name}-dark.png` });
  await page.close();
  console.log(`shot ${name}`);
}
await browser.close();
