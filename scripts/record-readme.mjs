// Regenerates the README media from the built site (run build-site first):
//   docs/media/hero.jpg        1280×640 dark home (also the social card)
//   docs/media/hero-light.jpg  1280×640 light home
//   docs/media/demo.mp4        guided tour: camera tour → live cards → gallery → template page → light theme → 中文
//   docs/media/demo.gif        the first part of the tour, small enough for a README
//   node scripts/record-readme.mjs [--stills]
// Needs playwright (or playwright-core) and ffmpeg. Optional env: CHROME_PATH.
import { mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pw = (() => { for (const m of ["playwright", "playwright-core"]) try { return require(m); } catch {} console.error("npm i -D playwright"); process.exit(1); })();
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = (p) => pathToFileURL(join(root, "_site", p)).href;
const media = join(root, "docs/media");
const ff = (...a) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...a]);
const browser = await pw.chromium.launch({ executablePath: process.env.CHROME_PATH || undefined,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });

// ---- stills: the home hero in both themes, after the intro has played and the camera has moved once
for (const [theme, file] of [["dark", "hero.jpg"], ["light", "hero-light.jpg"]]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  await ctx.addInitScript((t) => { localStorage.setItem("theme", t); localStorage.setItem("lang", "en"); }, theme);
  const page = await ctx.newPage();
  await page.goto(site("index.html"));
  // Match both themes at the same pose, even when the machine is busy encoding video.
  await page.evaluate(() => document.fonts.ready);
  // Avoid scrolling a partially visible control into the middle of a short viewport.
  await page.getByRole("button", { name: "Show Exploded camera lens" }).evaluate(b => {
    b.focus({ preventScroll: true });
    b.click();
  });
  await page.waitForFunction(() => document.querySelector('.shot.focus video')?.readyState >= 2, null, { timeout: 15000 });
  await page.locator(".cam .playback").evaluate(b => b.click());
  await page.evaluate(() => document.activeElement.blur());
  await page.locator(".shot.focus video").evaluate(video => { video.currentTime = .12; });
  await page.waitForFunction(() => {
    const v = document.querySelector(".shot.focus video");
    return !v.seeking && v.readyState >= 2 && v.dataset.id === "exploded-lens";
  });
  await page.mouse.move(4, 4);
  await page.waitForTimeout(1400);
  await page.waitForFunction(() => {
    const title = document.querySelector("h1").getBoundingClientRect();
    const shot = document.querySelector(".shot.focus").getBoundingClientRect();
    const nav = document.querySelector(".nav").getBoundingClientRect();
    return scrollY === 0 && Math.min(title.top, shot.top) >= nav.bottom &&
      Math.max(title.bottom, shot.bottom) <= innerHeight;
  });
  await page.screenshot({ path: join(media, file), type: "jpeg", quality: 88 });
  await ctx.close();
  console.log("still", file);
}

if (process.argv.includes("--stills")) {
  await browser.close();
  process.exit(0);
}

// ---- the tour
const tmp = mkdtempSync(join(tmpdir(), "readme-"));
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: tmp, size: { width: 1280, height: 800 } } });
await ctx.addInitScript(() => { if (!sessionStorage.getItem("tour")) { localStorage.setItem("theme", "dark"); localStorage.setItem("lang", "en"); sessionStorage.setItem("tour", "1"); } });
const page = await ctx.newPage();
const t0 = Date.now();
const mark = () => (Date.now() - t0) / 1000;
const glide = async (dy, steps = 24) => { for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await page.waitForTimeout(28); } };
const sweep = async (x0, y0, x1, y1, n = 30) => { for (let i = 0; i <= n; i++) { const t = i / n; await page.mouse.move(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); await page.waitForTimeout(20); } };

await page.goto(site("index.html"));
const start = mark();
await page.waitForTimeout(9600);                                  // intro + two camera moves, including the lens
const gifEnd = Math.min(mark(), start + 9.6);
await glide(720); await page.waitForTimeout(600);                 // live stack cards
await sweep(200, 300, 1100, 520); await page.waitForTimeout(800);
await glide(560); await page.waitForTimeout(1400);
await page.goto(site("templates.html"));
await page.waitForTimeout(1600);
await page.locator('[data-set="new"]').click();
await page.waitForTimeout(570);
await glide(720); await page.waitForTimeout(1750);
await page.locator('.gallery [data-id="iris-transition"].item').click();
await page.waitForSelector('[data-pane="live"] iframe');
await page.waitForTimeout(1100);
const scene = page.frameLocator('[data-pane="live"] iframe').locator("#scene");
await scene.click({ position: { x: 130, y: 140 } });
await page.waitForTimeout(1280);
await scene.click({ position: { x: 510, y: 210 } });
await page.waitForTimeout(1150);
await page.click('[data-tab="code"]'); await page.waitForTimeout(1200);
await page.click('[data-tab="prompt"]'); await page.waitForTimeout(1400);
await page.click('[data-tab="live"]'); await page.waitForTimeout(550);
await page.click(".theme-toggle"); await page.waitForTimeout(1800);
await page.click(".lang-toggle"); await page.waitForTimeout(2150);
const end = mark();
const video = page.video();
await page.close(); await ctx.close();
const src = await video.path();

ff("-ss", String(start), "-to", String(end), "-i", src, "-vf", "fps=30,scale=1280:-2:flags=lanczos",
  "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", join(media, "demo.mp4"));
// GIF: two-pass palette, 10 fps, 720px wide (keeps it around 3 MB)
const pal = join(tmp, "pal.png");
ff("-ss", String(start + 0.6), "-to", String(gifEnd), "-i", src, "-vf", "fps=10,scale=720:-1:flags=lanczos,palettegen=max_colors=96:stats_mode=diff", pal);
ff("-ss", String(start + 0.6), "-to", String(gifEnd), "-i", src, "-i", pal, "-lavfi", "fps=10,scale=720:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle", join(media, "demo.gif"));
rmSync(tmp, { recursive: true, force: true });
await browser.close();
console.log(`tour ${(end - start).toFixed(1)}s, gif ${(gifEnd - start - 0.6).toFixed(1)}s`);
