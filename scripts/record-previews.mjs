// Records short looping preview videos for each template, in both themes:
//   templates/<id>/preview.mp4 + preview.jpg              (dark)
//   templates/<id>/preview-light.mp4 + preview-light.jpg  (?theme=light)
// Take posters from the finished clip. check.posterAt (seconds) pins a readable state
// for text and controls. Other templates use the frame with the most detail.
//   node scripts/record-previews.mjs [template-id ...]
//   node scripts/record-previews.mjs --posters [template-id ...]   re-pick posters from existing videos only
// Needs playwright (or playwright-core) and ffmpeg on PATH. Optional env: CHROME_PATH.
// While recording it moves the pointer in a figure-eight, and clicks or scrolls when the
// template's meta.json asks for it (check.click / check.scroll), so hover effects show.
// For controls outside the centre, check.sequence lists timed actions in seconds.
// Example: [{ "at": 0.4, "down": "#hold" }, { "at": 1.7, "up": true }].
// check.sweep optionally moves across the named element between these actions.
import { readdirSync, existsSync, readFileSync, mkdtempSync, rmSync, statSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pw = (() => { for (const m of ["playwright", "playwright-core"]) try { return require(m); } catch {} console.error("npm i -D playwright"); process.exit(1); })();
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tdir = join(root, "templates");
const postersOnly = process.argv.includes("--posters");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const ids = readdirSync(tdir, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(tdir, d.name, "index.html")))
  .map((d) => d.name).filter((id) => !only.length || only.includes(id));

if (only.some(id => !ids.includes(id))) throw new Error("Unknown template: " + only.filter(id => !ids.includes(id)).join(", "));
function poster(video, jpg, at) {
  if (at !== undefined) {
    if (!Number.isFinite(at) || at < 0 || at >= 4.6) throw new Error("Invalid posterAt for " + video);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(at), "-i", video, "-frames:v", "1", "-q:v", "3", jpg]);
    return;
  }
  const tmp = mkdtempSync(join(tmpdir(), "poster-"));
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", "0.5", "-i", video, "-vf", "fps=10/3", "-q:v", "3", join(tmp, "f%03d.jpg")]);
  const best = readdirSync(tmp).map((f) => ({ f, size: statSync(join(tmp, f)).size })).sort((a, b) => b.size - a.size)[0];
  copyFileSync(join(tmp, best.f), jpg);
  rmSync(tmp, { recursive: true, force: true });
}
if (postersOnly) {
  for (const id of ids) for (const sfx of ["", "-light"]) {
    const v = join(tdir, id, `preview${sfx}.mp4`);
    const meta = JSON.parse(readFileSync(join(tdir, id, "meta.json"), "utf8"));
    if (existsSync(v)) poster(v, join(tdir, id, `preview${sfx}.jpg`), meta.check?.posterAt);
  }
  console.log(`posters: ${ids.length} templates`);
  process.exit(0);
}

const VW = 1280, VH = 800, SECONDS = 5;

async function interact(page, check) {
  const events = [...(check.sequence || [])];
  const track = check.sweep && await page.locator(check.sweep).boundingBox({ timeout: 4000 });
  if (check.sweep && !track) throw new Error("Missing sweep area: " + check.sweep);
  const started = performance.now();
  let pressed = false;
  while (performance.now() - started < SECONDS * 1000) {
    const now = (performance.now() - started) / 1000;
    while (events.length && events[0].at <= now) {
      const step = events.shift();
      if (step.click) await page.locator(step.click).click({ timeout: 4000, position: step.position });
      else if (step.down) {
        await page.locator(step.down).hover({ timeout: 4000 });
        await page.mouse.down();
        pressed = true;
      } else if (step.up && pressed) {
        await page.mouse.up();
        pressed = false;
      } else throw new Error("Invalid preview action: " + JSON.stringify(step));
    }
    if (track) {
      const t = now / SECONDS * Math.PI * 2;
      await page.mouse.move(track.x + track.width * (.5 + .42 * Math.sin(t)), track.y + track.height * .5);
    }
    await page.waitForTimeout(track ? 16 : 30);
  }
  if (pressed || events.length) throw new Error("Preview ended before the action sequence finished");
}

const browser = await pw.chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });

for (const id of ids) for (const theme of ["dark", "light"]) {
  const meta = JSON.parse(readFileSync(join(tdir, id, "meta.json"), "utf8"));
  const suffix = theme === "light" ? "-light" : "";
  const tmp = mkdtempSync(join(tmpdir(), "rec-"));
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, recordVideo: { dir: tmp, size: { width: VW, height: VH } } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  // Templates with an embed mode (?embed) are filmed edge to edge, without their page title
  const embed = readFileSync(join(tdir, id, "index.html"), "utf8").includes('classList.add("embed")');
  const query = [embed && "embed", theme === "light" && "theme=light"].filter(Boolean).join("&");
  await page.goto(pathToFileURL(join(tdir, id, "index.html")).href + (query ? `?${query}` : ""), { waitUntil: "load" });
  // A fallback can paint well before a dynamically imported renderer is ready.
  if (meta.check?.ready) await page.locator(meta.check.ready).first().waitFor({ state: "visible", timeout: 15000 });
  await page.waitForTimeout(meta.check?.settle ?? 1200);

  // Where to crop: the same box the still preview uses
  const sel = embed ? (meta.check?.embedShot ?? "viewport") : (meta.check?.shot ?? ".stage, main");
  let clip = { x: 0, y: 0, w: VW, h: VH };
  if (sel !== "viewport") {
    const box = await page.evaluate((sel) => {
      const el = sel.split(",").map((s) => document.querySelector(s.trim())).find(Boolean); if (!el) return null;
      const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };
    }, sel);
    if (box?.w && box?.h) {
      let w = box.w + 48, h = box.h + 48;
      if (w / h > 1.6) h = w / 1.6; else w = h * 1.6;
      w = Math.min(w, VW); h = Math.min(h, VH);
      clip = { x: Math.max(0, Math.min(VW - w, box.x + box.w / 2 - w / 2)), y: Math.max(0, Math.min(VH - h, box.y + box.h / 2 - h / 2)), w, h };
    }
  }
  const startAt = (Date.now() - t0) / 1000;
  const steps = SECONDS * 30, scrollTotal = meta.check?.scroll ?? 0;
  if (meta.check?.sequence || meta.check?.sweep) await interact(page, meta.check);
  else for (let i = 0; i < steps; i++) {
    const t = i / steps;
    await page.mouse.move(clip.x + clip.w * (0.5 + 0.34 * Math.sin(t * Math.PI * 2)), clip.y + clip.h * (0.5 + 0.28 * Math.sin(t * Math.PI * 4)));
    if (meta.check?.click && i % 45 === 20) await page.mouse.click(clip.x + clip.w / 2, clip.y + clip.h / 2);
    if (scrollTotal && i % 3 === 0) await page.mouse.wheel(0, scrollTotal / (steps / 3));
    await page.waitForTimeout(1000 / 30);
  }
  const video = page.video();
  await page.close(); await ctx.close();
  const src = await video.path();
  const out = join(tdir, id, `preview${suffix}.mp4`);
  const even = (n) => Math.floor(n / 2) * 2;
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(startAt + 0.2), "-t", String(SECONDS - 0.4), "-i", src,
    "-vf", `crop=${even(clip.w)}:${even(clip.h)}:${even(clip.x)}:${even(clip.y)},scale=800:500:flags=lanczos,fps=30`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out]);
  poster(out, join(tdir, id, `preview${suffix}.jpg`), meta.check?.posterAt);
  rmSync(tmp, { recursive: true, force: true });
  console.log("rec", id, theme);
}
await browser.close();
