// Builds the work-section thumbnails: a desktop browser window and a phone on a brand-tinted backdrop.
// Captures each live site with your installed Chrome, then renders the composition and saves WebP.
//
//   npm i --no-save puppeteer-core && node scripts/project-thumbnails.cjs [id ...]
//
// Hero animations sometimes get caught mid-way. To reuse good captures, point SHOTS_DIR at a folder
// holding <id>-desktop.png and <id>-mobile.png; those sites are not captured again.
// Sites with a preloader or heavy hero image may need longer to settle: WAIT_MS=25000.
//
// Output: public/images/projects/thumbs/<id>-<hash>.webp (2880 × 1496, the card's 1440:748 ratio at 2x)
// and lib/project-thumbs.json mapping each id to its file. The hash changes with the image, so a
// regenerated thumbnail gets a new URL and no browser or CDN can keep showing the old one.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const sharp = require("sharp");
const puppeteer = require("puppeteer-core");

const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public/images/projects/thumbs");
const MANIFEST = path.join(ROOT, "lib/project-thumbs.json");
const REUSE = process.env.SHOTS_DIR;
const SHOTS = fs.mkdtempSync(path.join(os.tmpdir(), "thumbs-"));
// A regular desktop Chrome agent: some preloaders never finish for "HeadlessChrome".
const DESKTOP_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const IPHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

// A page-side check that an image whose URL contains `name` is fully shown (for carousels).
const shownImage = (name) => `[...document.images].some((img) => {
  if (!img.currentSrc.includes(${JSON.stringify(name)}) || !img.complete) return false;
  for (let el = img; el && el !== document.body; el = el.parentElement) {
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.99) return false;
  }
  return true;
})`;

// A page-side check that the element matching `selector` reads `text` and has finished animating in
// (for rotating headlines).
const shownText = (selector, text) => `(() => {
  const el = document.querySelector(${JSON.stringify(selector)});
  if (!el || el.textContent.trim() !== ${JSON.stringify(text)}) return false;
  const style = getComputedStyle(el);
  return Number(style.opacity) >= 0.99 && style.transform === "none";
})()`;

// base: backdrop colour; ready (optional): a page-side condition to wait for before the shot; glow: the brand accent that lights the top-left corner.
const PROJECTS = [
  { id: "acrylica", url: "https://acrylicaa.com/", base: "#0b2b2a", glow: "#1aa39b" },
  // A project whose site is offline can take its views from a saved full-page capture instead:
  // fromImage: { file: "public/images/projects/<id>-full.webp", desktopTop: 0, detailTop: 6080, detailHeight: 1500 }
  { id: "bitlogicx", url: "https://bitlogicx.com/", base: "#1a0709", glow: "#c3202f" },
  { id: "ai-export", url: "https://ai-export.vercel.app/", base: "#04201f", glow: "#18c2a3" },
  { id: "psi-algebra", url: "https://psialgebra.com/", base: "#080c2a", glow: "#3a5ee0" },
  // The hero is a carousel: wait for its strongest slide.
  { id: "cleovici", url: "https://cleovici.com/", base: "#06232b", glow: "#17a7a2", ready: shownImage("hero-section2") },
  { id: "lssu", url: "https://lssu.ola.om/", base: "#0c2416", glow: "#2fbf5b" },
  // The headline's second line rotates: wait for "Energy Sector." to settle.
  { id: "sip", url: "https://sip.opaloman.om/", base: "#071d40", glow: "#2a73d6", ready: shownText("h1 span.inline-block", "Energy Sector.") },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function capture(browser, project, kind) {
  const page = await browser.newPage();
  await page.bringToFront();
  if (kind === "mobile") {
    await page.setUserAgent(IPHONE_UA);
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  } else {
    await page.setUserAgent(DESKTOP_UA);
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  }
  await page.goto(project.url, { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
  // Nudge scroll-driven intros, then let hero animations and lazy images settle.
  await wait(4000);
  await page.evaluate(() => window.scrollBy(0, 5)).catch(() => {});
  await wait(800);
  await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
  await wait(Number(process.env.WAIT_MS) || 12000);
  if (project.ready) await page.waitForFunction(project.ready, { timeout: 30000, polling: 100 }).catch(() => console.warn(`${project.id} ${kind}: ready check timed out`));
  const file = path.join(SHOTS, `${project.id}-${kind}.png`);
  await page.screenshot({ path: file });
  await page.close();
  return file;
}

async function fromImage(project) {
  const { file, desktopTop, detailTop, detailHeight } = project.fromImage;
  const source = path.join(ROOT, file);
  const desktop = path.join(SHOTS, `${project.id}-desktop.png`);
  const detail = path.join(SHOTS, `${project.id}-detail.png`);
  await sharp(source).extract({ left: 0, top: desktopTop, width: 1280, height: 800 }).png().toFile(desktop);
  await sharp(source).extract({ left: 0, top: detailTop, width: 1280, height: detailHeight }).png().toFile(detail);
  return { desktop, detail };
}

// The phone's status bar takes the colour of the top of the site, like a real iPhone screenshot.
async function statusColour(file) {
  const { channels } = await sharp(file).extract({ left: 0, top: 0, width: 300, height: 6 }).stats();
  const [r, g, b] = channels.map((c) => Math.round(c.mean));
  const light = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.55;
  return { bg: `rgb(${r},${g},${b})`, fg: light ? "#000" : "#fff" };
}

function html(project, shots) {
  const host = new URL(project.url).hostname;
  const bar = shots.status;
  const side = shots.mobile
    ? `<div class="phone"><div class="screen">
        <div class="status" style="background:${bar.bg};color:${bar.fg}"><span>9:41</span><span class="icons">
          <svg viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>
          <svg viewBox="0 0 15 11"><path d="M7.5 2.2c2.2 0 4.2.9 5.7 2.3l1.1-1.1A9.6 9.6 0 0 0 7.5.6 9.6 9.6 0 0 0 .7 3.4l1.1 1.1a8 8 0 0 1 5.7-2.3zm0 3.2c1.3 0 2.5.5 3.4 1.3l1.1-1.1a6.4 6.4 0 0 0-9 0l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3zm0 3.2c.5 0 .9.2 1.2.5L7.5 10.3 6.3 9.1c.3-.3.7-.5 1.2-.5z"/></svg>
          <svg viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="18" height="8" rx="1.8"/><rect x="22.6" y="4" width="1.6" height="4" rx=".8" opacity=".4"/></svg>
        </span></div><img src="file://${shots.mobile}"></div><span class="island"></span></div>`
    : `<div class="detail"><img src="file://${shots.detail}"></div>`;
  return `<!doctype html><html><head><style>
  *{box-sizing:border-box;margin:0}
  html,body{width:1440px;height:748px;overflow:hidden}
  body{position:relative;font-family:-apple-system,"SF Pro Text",Inter,system-ui,sans-serif;
    background:
      radial-gradient(900px 600px at 8% -10%, ${project.glow}66, transparent 70%),
      radial-gradient(700px 500px at 105% 110%, ${project.glow}33, transparent 70%),
      linear-gradient(160deg, ${project.base}, #050807 120%);}
  /* Faint grid that fades out towards the bottom right. */
  body::before{content:"";position:absolute;inset:0;
    background-image:linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px);
    background-size:48px 48px;-webkit-mask-image:radial-gradient(1000px 700px at 20% 0%,#000,transparent 75%)}
  .window{position:absolute;left:88px;top:84px;width:990px;height:720px;border-radius:14px;overflow:hidden;
    background:#111;box-shadow:0 0 0 1px #ffffff1f,0 40px 80px -20px #000000b3,0 18px 36px -18px #00000080}
  .bar{display:grid;grid-template-columns:1fr 420px 1fr;align-items:center;height:38px;padding:0 16px;background:#1d1f21;border-bottom:1px solid #2b2d30}
  .lights{display:flex;gap:8px}.lights i{width:12px;height:12px;border-radius:50%;background:#ff5f57}
  .lights i:nth-child(2){background:#febc2e}.lights i:nth-child(3){background:#28c840}
  .url{display:flex;align-items:center;justify-content:center;gap:6px;height:24px;border-radius:7px;background:#2b2d30;color:#c9cbd0;font-size:12px;letter-spacing:.01em}
  .url svg{width:10px;height:10px;fill:#9a9ca3}
  .window img{display:block;width:100%;height:auto}
  .phone{position:absolute;left:1070px;top:140px;width:262px;height:566px;padding:9px;border-radius:46px;background:#0b0b0c;
    box-shadow:0 0 0 1.5px #3a3b3e,0 0 0 3px #111,0 50px 90px -20px #000000cc,0 20px 40px -20px #00000099}
  .screen{width:100%;height:100%;border-radius:38px;overflow:hidden;background:#fff}
  .screen img{display:block;width:100%;height:auto}
  .status{display:flex;justify-content:space-between;align-items:center;height:34px;padding:2px 22px 0 28px;font-size:12px;font-weight:600;letter-spacing:-.01em}
  .icons{display:flex;align-items:center;gap:4px}.icons svg{height:9px;width:auto;fill:currentColor}
  .island{position:absolute;top:17px;left:50%;width:84px;height:24px;margin-left:-42px;border-radius:20px;background:#000}
  .detail{position:absolute;left:1010px;top:170px;width:330px;height:480px;border-radius:16px;overflow:hidden;background:#fff;
    box-shadow:0 0 0 1px #ffffff26,0 50px 90px -20px #000000cc,0 20px 40px -20px #00000099}
  .detail img{display:block;width:100%;height:100%;object-fit:cover;object-position:center top}
  </style></head><body>
  <div class="window"><div class="bar"><span class="lights"><i></i><i></i><i></i></span>
    <span class="url"><svg viewBox="0 0 10 12"><path d="M2 5V3.5a3 3 0 0 1 6 0V5h.5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1.3 0h3.4V3.5a1.7 1.7 0 0 0-3.4 0z"/></svg>${host}</span><span></span></div>
    <img src="file://${shots.desktop}"></div>
  ${side}
  </body></html>`;
}

(async () => {
  const only = process.argv.slice(2);
  const list = only.length ? PROJECTS.filter((p) => only.includes(p.id)) : PROJECTS;
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: true, protocolTimeout: 180000,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars", "--allow-file-access-from-files"],
  });
  const shots = {};
  for (const project of list) {
    const saved = REUSE && ["desktop", "mobile"].map((kind) => path.join(REUSE, `${project.id}-${kind}.png`));
    if (project.fromImage) shots[project.id] = await fromImage(project);
    else if (saved && saved.every((file) => fs.existsSync(file))) shots[project.id] = { desktop: saved[0], mobile: saved[1] };
    else {
      // One page at a time: only the front tab runs animation frames, so a background page
      // would stay stuck on its preloader or first animation frame.
      const desktop = await capture(browser, project, "desktop");
      const mobile = await capture(browser, project, "mobile");
      shots[project.id] = { desktop, mobile };
    }
    if (shots[project.id].mobile) shots[project.id].status = await statusColour(shots[project.id].mobile);
    console.log("captured", project.id);
  }
  for (const project of list) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 748, deviceScaleFactor: 2 });
    const file = path.join(SHOTS, `${project.id}.html`);
    fs.writeFileSync(file, html(project, shots[project.id]));
    await page.goto(`file://${file}`, { waitUntil: "load" });
    const png = await page.screenshot({ type: "png" });
    await page.close();
    const webp = await sharp(png).webp({ quality: 84, effort: 6 }).toBuffer();
    const name = `${project.id}-${crypto.createHash("sha1").update(webp).digest("hex").slice(0, 8)}.webp`;
    // Drop this project's previous thumbnails, then record the new one.
    for (const old of fs.readdirSync(OUT)) if (old.startsWith(`${project.id}-`) && old !== name) fs.rmSync(path.join(OUT, old));
    fs.writeFileSync(path.join(OUT, name), webp);
    const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
    manifest[project.id] = `/images/projects/thumbs/${name}`;
    fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log("wrote", name, `${Math.round(webp.length / 1024)} KB`);
  }
  await browser.close();
  fs.rmSync(SHOTS, { recursive: true, force: true });
})();
