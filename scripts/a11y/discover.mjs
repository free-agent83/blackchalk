#!/usr/bin/env node
/**
 * blackchalk a11y discovery engine — the CHEAP first stage of the accessibility
 * loop (Discover → Assign → Verify → Persist → Decide).
 *
 * It renders every real component story in light AND dark, runs axe-core against
 * it, and does a keyboard-reachability sweep. The output (a11y-report.json) is the
 * work queue: which components fail, on which theme, and why. It spawns NO
 * sub-agents and edits NO source — it only measures. Maker/checker/vision-judge
 * agents act on its report.
 *
 * Usage:
 *   node scripts/a11y/discover.mjs            # rebuild storybook, then scan all
 *   node scripts/a11y/discover.mjs --skip-build   # reuse existing storybook-static/
 *   node scripts/a11y/discover.mjs --only SketchModal,SketchTabs
 *
 * Stop-condition relevance: a component is GREEN when it has zero axe violations
 * in both themes. Keyboard operability + focus visibility are confirmed by the
 * checker/vision-judge stages (axe cannot see focus), but discovery flags the
 * candidates (interactive component with no keyboard-reachable element).
 */
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const STATIC_DIR = join(ROOT, "storybook-static");
const AXE_PATH = join(ROOT, "node_modules", "axe-core", "axe.min.js");
const REPORT_PATH = join(ROOT, "a11y-report.json");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const THEMES = ["light", "dark"];

const argv = process.argv.slice(2);
const SKIP_BUILD = argv.includes("--skip-build");
// --gate: exit non-zero if ANY component has violations (for the prepublish guard).
const GATE = argv.includes("--gate");
const onlyIdx = argv.indexOf("--only");
const ONLY = onlyIdx >= 0 ? (argv[onlyIdx + 1] || "").split(",").filter(Boolean) : null;

const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2",
  ".woff": "font/woff", ".svg": "image/svg+xml", ".png": "image/png",
  ".map": "application/json", ".ico": "image/x-icon",
};

/** Component id (e.g. "SketchModal") + source file from a story's importPath. */
function componentFromImportPath(p) {
  const m = p.match(/\/([^/]+)\.stories\.[tj]sx?$/);
  const id = m ? m[1] : p;
  const file = p.replace(/^\.\//, "").replace(/\.stories\.(tsx?|jsx?)$/, ".tsx");
  return { id, file };
}

function buildStorybook() {
  console.log("• Building storybook (so the scan reflects current source)…");
  const r = spawnSync("npm", ["run", "build-storybook", "--", "--quiet"], {
    cwd: ROOT, stdio: "inherit", env: process.env,
  });
  if (r.status !== 0) throw new Error("storybook build failed");
}

function startServer() {
  const server = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(req.url.split("?")[0]);
      if (p === "/") p = "/index.html";
      const filePath = join(STATIC_DIR, p);
      if (!filePath.startsWith(STATIC_DIR)) { res.writeHead(403).end(); return; }
      const body = await readFile(filePath);
      res.writeHead(200, { "Content-Type": MIME[extname(filePath)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404).end("not found");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

async function loadStories() {
  const idx = JSON.parse(await readFile(join(STATIC_DIR, "index.json"), "utf8"));
  const stories = Object.values(idx.entries).filter((e) => e.type === "story");
  // Exclude internal dev/harness stories (sweep aggregators, responsive probes).
  return stories.filter((s) => !s.importPath.startsWith("./src/_"));
}

/** axe + keyboard sweep for one story at one theme. */
async function scanStory(page, axeSource, port, story, theme) {
  const url = `http://127.0.0.1:${port}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story&globals=theme:${theme}`;
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
  // Wait for the story to actually render something.
  await page.waitForFunction(() => {
    const r = document.querySelector("#storybook-root");
    return r && r.children.length > 0;
  }, { timeout: 15000 }).catch(() => {});
  // rough.js draws in an effect; let fonts + svg settle before measuring.
  await page.evaluate(() => (document.fonts?.ready ?? Promise.resolve()));
  await new Promise((r) => setTimeout(r, 250));

  // Inject + run axe scoped to the rendered root.
  await page.evaluate(axeSource);
  const axe = await page.evaluate(async () => {
    const root = document.querySelector("#storybook-root") || document.body;
    // eslint-disable-next-line no-undef
    const res = await window.axe.run(root, {
      resultTypes: ["violations"],
      // iframe is full-bleed; region/landmark rules are page-composition concerns
      // (the consuming app's job), not component-level — keep them off the component queue.
      rules: { region: { enabled: false }, "page-has-heading-one": { enabled: false } },
    });
    return res.violations.map((v) => ({
      id: v.id, impact: v.impact, help: v.help,
      nodes: v.nodes.slice(0, 5).map((n) => ({ target: n.target, summary: n.failureSummary })),
      count: v.nodes.length,
    }));
  });

  // Keyboard-reachability sweep: how many elements can hold focus, and how many
  // the Tab key actually walks through (a broken/trapped order shows up as a gap).
  const keyboard = await page.evaluate(async () => {
    const root = document.querySelector("#storybook-root") || document.body;
    const SEL =
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),' +
      'textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
    const focusable = [...root.querySelectorAll(SEL)];
    // Widget-role elements (a composite that LOOKS interactive).
    const ROLE = '[role="button"],[role="checkbox"],[role="radio"],[role="tab"],' +
      '[role="menuitem"],[role="switch"],[role="slider"],[role="combobox"],[role="option"]';
    // Exclude disabled widgets — a disabled control is correctly non-focusable, so
    // a story showing only disabled widgets is NOT a keyboard failure.
    const roleEls = [...root.querySelectorAll(ROLE)].filter(
      (el) => !el.matches('[disabled],[aria-disabled="true"]'),
    );
    // Real keyboard failure = a story that presents enabled widget-role elements
    // but has NO keyboard-reachable element at all. This deliberately does NOT
    // punish the roving-tabindex pattern (tabs/radios where only the active item
    // is tabIndex=0 and the rest are -1) — that group still has a focusable entry.
    const keyboardUnreachable = roleEls.length > 0 && focusable.length === 0;
    return { focusableCount: focusable.length, widgetRoleCount: roleEls.length, keyboardUnreachable };
  });

  return { axe, keyboard };
}

async function main() {
  if (!SKIP_BUILD) buildStorybook();
  if (!existsSync(STATIC_DIR)) throw new Error("storybook-static/ missing — run without --skip-build");
  if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME}`);

  const axeSource = await readFile(AXE_PATH, "utf8");
  const { server, port } = await startServer();
  let stories = await loadStories();
  if (ONLY) stories = stories.filter((s) => ONLY.some((o) => s.importPath.includes(o)));

  // Group stories by component up-front so the queue is per-component.
  const components = {};
  for (const s of stories) {
    const { id, file } = componentFromImportPath(s.importPath);
    (components[id] ??= { id, file, stories: [] }).stories.push(s);
  }
  const ids = Object.keys(components);
  console.log(`• Scanning ${stories.length} stories across ${ids.length} components × ${THEMES.length} themes…`);

  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1024, height: 768 });

  let scanned = 0;
  for (const id of ids) {
    const comp = components[id];
    comp.results = [];
    for (const story of comp.stories) {
      for (const theme of THEMES) {
        const { axe, keyboard } = await scanStory(page, axeSource, port, story, theme);
        comp.results.push({ story: story.id, name: story.name, theme, axe, keyboard });
        scanned++;
      }
    }
    // Roll up component status.
    const violations = comp.results.flatMap((r) => r.axe);
    comp.violationCount = violations.reduce((n, v) => n + v.count, 0);
    comp.uniqueRules = [...new Set(violations.map((v) => v.id))].sort();
    comp.keyboardUnreachable = comp.results.some((r) => r.keyboard.keyboardUnreachable);
    const impacts = violations.map((v) => v.impact);
    comp.worstImpact =
      ["critical", "serious", "moderate", "minor"].find((i) => impacts.includes(i)) || null;
    comp.status = comp.violationCount === 0 && !comp.keyboardUnreachable ? "pass" : "fail";
    process.stdout.write(comp.status === "pass" ? "." : "✗");
  }
  process.stdout.write("\n");

  await browser.close();
  server.close();

  const failing = ids.filter((id) => components[id].status === "fail");
  const report = {
    generatedAt: new Date().toISOString(),
    themes: THEMES,
    totals: {
      components: ids.length,
      stories: stories.length,
      scanned,
      failing: failing.length,
      passing: ids.length - failing.length,
      totalViolations: ids.reduce((n, id) => n + components[id].violationCount, 0),
    },
    // Sorted worst-first so the loop picks the highest-impact component next.
    queue: failing
      .map((id) => components[id])
      .sort((a, b) => b.violationCount - a.violationCount)
      .map((c) => ({
        id: c.id, file: c.file, status: c.status,
        worstImpact: c.worstImpact, violationCount: c.violationCount,
        keyboardUnreachable: c.keyboardUnreachable, rules: c.uniqueRules,
      })),
    components,
  };
  await writeFile(REPORT_PATH, JSON.stringify(report, null, 2));

  console.log(`\n── a11y discovery ──`);
  console.log(`components: ${report.totals.components}  passing: ${report.totals.passing}  failing: ${report.totals.failing}`);
  console.log(`total axe violations: ${report.totals.totalViolations}`);
  if (report.queue.length) {
    console.log(`\nwork queue (worst first):`);
    for (const c of report.queue) {
      console.log(`  ✗ ${c.id.padEnd(22)} ${String(c.violationCount).padStart(3)} viol  [${c.worstImpact || "-"}]  ${c.rules.join(", ")}${c.keyboardUnreachable ? "  +keyboard-unreachable" : ""}`);
    }
  } else {
    console.log(`\n✓ all components axe-clean in light + dark.`);
  }
  console.log(`\nfull report → a11y-report.json`);

  if (GATE && failing.length) {
    console.error(
      `\n✖ a11y gate: ${failing.length} component(s) with violations — ` +
        `${failing.join(", ")}.\n  Publish aborted. Fix them (see a11y-report.json) or run \`npm run a11y\` for the queue.`,
    );
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
