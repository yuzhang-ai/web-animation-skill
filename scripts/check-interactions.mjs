// State and interruption tests for the interactive examples and their built-site entry.
// node scripts/build-site.mjs && node scripts/check-interactions.mjs [case ...]
// Uses a fresh Chromium context per case. This check does not write previews.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = (() => {
  for (const name of ["playwright", "playwright-core"]) try { return require(name); } catch {}
  throw new Error("Install Playwright to run the interaction checks.");
})();
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const local = (...path) => pathToFileURL(join(root, "_site", ...path)).href;
const catalog = JSON.parse(readFileSync(join(root, "templates/catalog.json"), "utf8"));
const route = id => pathToFileURL(join(root, "templates", id, "index.html")).href;
const selected = (p, selector = "button") => p.locator(selector + '[aria-pressed="true"]').textContent();
const wait = (p, fn) => p.waitForFunction(fn, null, { timeout: 4500 });

async function restoreContext(p, selector, fallback) {
  const canvas = p.locator(selector);
  await canvas.evaluate(c => {
    const ext = c.getContext("webgl2").getExtension("WEBGL_lose_context");
    if (!ext) throw new Error("WEBGL_lose_context is unavailable");
    c.addEventListener("webglcontextlost", () => setTimeout(() => ext.restoreContext(), 350), { once: true });
    ext.loseContext();
  });
  await p.locator(fallback).waitFor({ state: "visible" });
  await canvas.waitFor({ state: "visible" });
  await p.locator(fallback).waitFor({ state: "hidden" });
}

const tests = {
  async "comic-switch"(p) {
    const control = p.getByRole("switch");
    assert(await control.isChecked());
    await control.press("Space");
    assert(!await control.isChecked());
    await control.press("Space");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await control.press("Space");
    assert(!await control.isChecked());
    assert.equal(await p.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length), 0);
  },
  async "hold-to-confirm"(p) {
    const hold = p.locator("#hold");
    const state = async text => assert.equal(await p.locator("h1").textContent(), text);
    await hold.click();
    await state("Archive this draft?");
    await hold.hover();
    await p.mouse.down();
    await p.mouse.move(3, 3);
    await p.mouse.up();
    await state("Archive this draft?");
    await hold.focus();
    await p.keyboard.down("Space");
    await p.keyboard.press("Escape");
    await p.keyboard.up("Space");
    await state("Archive this draft?");
    await hold.hover();
    await p.mouse.down();
    await wait(p, () => document.querySelector("#hold").classList.contains("ready"));
    await state("Archive this draft?");
    await p.mouse.up();
    await state("Draft archived");
    await hold.press("Enter");
    await state("Archive this draft?");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.locator("#alternative").click();
    await p.locator("#alternative").click();
    await state("Archive this draft?");
    await p.locator("#alternative").click();
    await hold.click();
    await state("Draft archived");
    await hold.click();
    await state("Archive this draft?");
  },
  async "dither-chart"(p) {
    const slider = p.getByRole("slider");
    await slider.press("End");
    assert.equal(await slider.getAttribute("aria-valuetext"), "12.0 kilometres, 510 metres elevation");
    await p.getByText("South", { exact: true }).click();
    assert.equal(await selected(p), "South");
    // Selection is immediate. The plotted samples and the readout move together.
    await wait(p, () => document.querySelector("#height").textContent === "1,070");
    assert.equal(await slider.getAttribute("aria-valuetext"), "12.0 kilometres, 1070 metres elevation");
    await slider.press("Home");
    assert.equal(await p.locator("#at").textContent(), "0.0 km");
    assert.equal(await p.locator("#height").textContent(), "1,120");
    await p.getByText("North", { exact: true }).click();
    await wait(p, () => document.querySelector("#height").textContent !== "1,120");
    await p.getByText("South", { exact: true }).click();
    await p.emulateMedia({ reducedMotion: "reduce" });
    await wait(p, () => document.querySelector("#height").textContent === "1,120");
    await p.getByText("North", { exact: true }).click();
    assert.equal(await p.locator("#height").textContent(), "460");
    assert.equal(await slider.getAttribute("aria-valuetext"), "0.0 kilometres, 460 metres elevation");
  },
  async "ascii-knot"(p) {
    await p.locator("#pause").click();
    assert.equal(await p.locator("#pause").textContent(), "Play");
    await p.getByText("Cinquefoil").click();
    assert.match(await p.locator("canvas").getAttribute("aria-label"), /Cinquefoil/);
    const snapshot = () => p.locator("canvas").evaluate(c => c.toDataURL());
    const paused = await snapshot();
    await p.waitForTimeout(110);
    assert.equal((await snapshot()) === paused, true, "paused canvas changed");
    await p.locator("#pause").click();
    await p.waitForFunction(before => document.querySelector("canvas").toDataURL() !== before, paused, { timeout: 4500 });
    await p.emulateMedia({ reducedMotion: "reduce" });
    await wait(p, () => document.querySelector("#pause").textContent === "Play");
  },
  async "glass-lens"(p) {
    await p.getByText("Prism", { exact: true }).click();
    await p.locator("#position").press("End");
    assert.equal(await p.locator("#position").inputValue(), "100");
    assert.equal(await selected(p), "Prism");
    const print = () => p.locator("#art").evaluate(c => c.toDataURL());
    const tide = await print();
    await p.getByRole("button", { name: "Show Dune print" }).press("Enter");
    const dune = await print();
    assert(dune !== tide, "artwork never changed");
    assert.equal(await p.locator("#position").inputValue(), "100");
    assert.equal(await selected(p), "Prism");
    await restoreContext(p, "#lens", "#notice");
    assert((await print()) === dune, "context restoration lost the active print");
    await p.getByRole("button", { name: "Show Tide print" }).press("Space");
    assert((await print()) === tide, "switching back changed the wave print");
    await p.getByText("Clear", { exact: true }).click();
    assert.equal(await selected(p), "Clear");
  },
  async "type-echo"(p) {
    for (const word of ["Wave", "Form", "Wave"]) await p.getByRole("button", { name: word }).click();
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.getByRole("button", { name: "Form" }).click();
    assert.equal(await p.locator("h1").textContent(), "Form");
    const layers = await p.locator("#layers text").allTextContents();
    assert(layers.length > 1 && layers.every(word => word === "FORM"));
  },
  async "rolling-number"(p) {
    const pick = n => p.getByRole("button", { name: String(n), exact: true }).click();
    async function verify(amount) {
      assert.match(await p.locator("output").textContent(), new RegExp(amount.replace(".", "\\.") + "$"));
      const display = await p.locator(".price").evaluate(el => Array.from(el.children, c =>
        c.querySelector(".track span")?.textContent ?? c.textContent).join(""));
      assert.equal(display, "$" + amount);
    }
    await pick(500); await pick(1); await pick(120);
    await wait(p, () => {
      const price = document.querySelector(".price");
      const display = Array.from(price.children, el => el.querySelector(".track span")?.textContent ?? el.textContent).join("");
      return display === "$1,182.00" && [...price.querySelectorAll(".track")].every(el => el.style.transform === "translateY(0%)");
    });
    await verify("1,182.00");
    await pick(500);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await pick(1);
    await verify("9.85");
    await pick(12);
    await verify("118.20");
  },
  async "spring-dock"(p) {
    const first = p.locator("nav button").first();
    await first.focus();
    await first.press("Enter");
    assert.equal(await p.locator("h1").textContent(), "In Bloom");
    await p.locator("nav button").last().hover();
    await wait(p, () => getComputedStyle(document.querySelector("nav button:last-child .mini")).transform.startsWith("matrix(1."));
    await p.emulateMedia({ reducedMotion: "reduce" });
    await wait(p, () => [...document.querySelectorAll(".mini")].every(el =>
      getComputedStyle(el).transform === "matrix(1, 0, 0, 1, 0, 0)"));
  },
  async "swatch-fan"(p) {
    await p.locator("#fold").click();
    assert.equal(await p.locator("#fan button:enabled").count(), 0);
    await p.locator("#next").click();
    assert.equal(await p.locator("#fan button:enabled").count(), 7);
    await p.locator("#fan button").first().click();
    assert.equal(await p.locator("output").textContent(), "#241B56");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.locator("#fold").click();
    assert.equal(await p.locator("#fold").getAttribute("aria-expanded"), "false");
  },
  async "depth-gallery"(p) {
    await p.locator("#walk").press("ArrowRight");
    await wait(p, () => document.querySelector("output").textContent.includes("Phase"));
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.locator("#next").click();
    await wait(p, () => document.querySelector("output").textContent.includes("Frequency"));
    assert.equal(await p.locator("figure").first().evaluate(el => getComputedStyle(el).position), "static");
    await p.locator("#prev").click();
    await wait(p, () => document.querySelector("output").textContent.includes("Phase"));
  },
  async "iris-transition"(p) {
    const scene = p.locator("#scene");
    await scene.press("Enter");
    await wait(p, () => document.querySelector("#scene").getAttribute("aria-pressed") === "false");
    await p.mouse.click(12, 16);
    await p.mouse.click(20, 28);
    await p.mouse.click(32, 32);
    await wait(p, () => document.querySelector("#scene").getAttribute("aria-pressed") === "true");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await scene.press("Space");
    assert.equal(await scene.getAttribute("aria-pressed"), "false");
  },
  async "exploded-lens"(p) {
    const toggle = p.locator("#toggle");
    await toggle.click();
    await wait(p, () => Number(document.querySelector("#spread").value) < 70);
    await toggle.click();
    await wait(p, () => document.querySelector("#spread").value === "100");
    await p.locator("#spread").press("Home");
    assert.equal(await p.locator("output").textContent(), "0%");
    await p.locator("canvas").press("ArrowRight");
    assert.equal(await p.locator("canvas").getAttribute("aria-valuenow"), "62");
    await restoreContext(p, "#viewport canvas", "#fallback");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await toggle.click();
    assert.equal(await p.locator("output").textContent(), "100%");
  },
  async fallback(p) {
    await p.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        return type === "webgl2" ? null : original.call(this, type, ...args);
      };
      Object.defineProperty(document, "startViewTransition", { value: undefined });
    });
    await p.goto(route("glass-lens"));
    assert(await p.locator("#art").isVisible());
    assert(await p.locator("#notice").isVisible());
    assert(await p.locator("#position").isHidden());
    await p.locator("#swap").click();
    assert.match(await p.locator("#art").getAttribute("aria-label"), /^Dune/);
    await p.goto(route("exploded-lens"));
    await p.getByText(/Static section/).waitFor();
    assert(await p.locator("footer").isHidden());
    await p.goto(route("iris-transition"));
    await p.locator("#scene").press("Enter");
    assert.equal(await p.locator("#scene").getAttribute("aria-pressed"), "false");
  },
  async gallery(p) {
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto(local("templates.html"));
    const count = () => p.locator(".gallery .item:visible").count();
    assert.equal(await count(), catalog.count);
    assert.equal(await p.locator(".gallery video[src]").count(), 0);
    await p.locator('[data-set="new"]').click();
    assert.equal(await count(), 12);
    await p.locator("#query").fill("玻璃");
    assert.equal(await count(), 1);
    await p.locator(".lang-toggle").click();
    assert.equal(await count(), 1);
    await p.locator("#stack").selectOption("gsap");
    assert(await p.locator("#empty").isVisible());
    await p.locator("#reset").click();
    assert.equal(await count(), catalog.count);
    for (const g of catalog.groups.filter(g => g.count)) {
      await p.locator("#stack").selectOption(g.id);
      assert.equal(await count(), g.count, g.id);
    }
    await p.locator("#stack").selectOption("");
    for (const intent of catalog.intents) {
      await p.locator('[data-set="' + intent.id + '"]').click();
      assert.equal(await count(), catalog.templates.filter(t => intent.categories.includes(t.category)).length);
    }
    await p.locator('[data-set=""]').click();
    await p.locator("#query").fill("glass webgl");
    assert.equal(await count(), 1);
    await p.locator("#playback").click();
    await wait(p, () => [...document.querySelectorAll(".gallery video")].some(v => !v.paused));
    await p.locator("#playback").click();
    assert(await p.locator("video").evaluateAll(videos => videos.every(v => v.paused)));
  },
  async detail(p) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(local("t", "hold-to-confirm.zh.html"));
    assert(!await p.locator("#guide").evaluate(el => el.open));
    await p.locator("#find").fill("knot");
    assert.equal(await p.locator(".groups a:visible").count(), 1);
    await p.locator("#find").fill("zz_no_matches");
    assert(await p.locator("#no-results").isVisible());
    await p.locator("#find").fill("");
    await p.locator("#tab-live").press("ArrowRight");
    assert(await p.locator("#panel-code").isVisible());
    await p.locator('[data-act="replay"]').click();
    assert(await p.locator("#panel-live").isVisible());
    await p.locator(".theme-toggle").click();
    assert.match(await p.locator("[data-full]").first().getAttribute("href"), /theme=light/);
    const source = readFileSync(join(root, "templates", "hold-to-confirm", "index.html"), "utf8").trim();
    assert.equal((await p.locator("#src").textContent()).trim(), source.replaceAll("\r", ""));
  },
  async copy(p) {
    // Follow the shared link, but never write test data to the system clipboard.
    await p.addInitScript(() => {
      const writes = [];
      Object.defineProperty(navigator, "clipboard", { value: {
        writes,
        async writeText(text) {
          if (this.blocked) throw new DOMException("Permission denied", "NotAllowedError");
          writes.push(text);
        },
      } });
    });
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto(local("templates.html") + "?set=new");
    assert.equal(await p.locator('[data-set="new"]').getAttribute("aria-pressed"), "true");
    await p.locator('.gallery a[data-id="glass-lens"]').click();
    await p.waitForURL(local("t", "glass-lens.html"));
    const prompt = catalog.templates.find(t => t.id === "glass-lens").promptText;
    const html = readFileSync(join(root, "templates/glass-lens/index.html"), "utf8").replaceAll("\r", "").trim();
    const copy = p.locator('.title-row [data-act="prompt"]');
    await copy.click();
    assert.equal(await p.locator(".toast").textContent(), "Prompt copied");
    await p.locator('[data-act="menu"]').click();
    await p.locator('#menu [data-act="code"]').click();
    assert.equal(await p.locator(".toast").textContent(), "Code copied");
    assert.deepEqual(await p.evaluate(() => navigator.clipboard.writes.map(s => s.trim())), [prompt.trim(), html]);
    await p.evaluate(() => { navigator.clipboard.blocked = true; });
    await copy.click();
    assert.equal(await p.locator(".toast").textContent(), "Copy blocked by the browser");
    assert.equal(await p.evaluate(() => navigator.clipboard.writes.length), 2);
  },
};

const only = process.argv.slice(2);
const selectedTests = only.length ? only : Object.keys(tests);
for (const id of selectedTests) assert(Object.hasOwn(tests, id), "Unknown case: " + id);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"],
});
let failed = 0;
try {
  for (const id of selectedTests) {
    const p = await browser.newPage({ viewport: { width: 1100, height: 760 }, colorScheme: "dark", locale: "en-US" });
    const errors = [];
    p.setDefaultTimeout(15000);
    p.on("pageerror", e => errors.push(e.message));
    try {
      if (catalog.templates.some(t => t.id === id)) {
        const meta = JSON.parse(readFileSync(join(root, "templates", id, "meta.json"), "utf8"));
        await p.goto(route(id));
        if (meta.check?.ready) await p.locator(meta.check.ready).first().waitFor();
      }
      await tests[id](p);
      assert.deepEqual(errors, []);
      console.log("ok  ", id);
    } catch (error) {
      console.error("FAIL", id, error.stack.slice(0, 750), errors);
      failed++;
    } finally {
      await p.close();
    }
  }
} finally {
  await browser.close();
}
console.log(selectedTests.length - failed + "/" + selectedTests.length + " cases passed");
if (failed) process.exitCode = 1;
