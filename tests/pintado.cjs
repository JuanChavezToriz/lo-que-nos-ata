// Examina la salida del compositor de Chrome con las proporciones y la densidad de la grabación.
// Colapsar a 1/5 reduce el ruido de compresión al buscar límites rectos.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const input = process.argv[2] || "docs/index.html";
const url = /^https?:/.test(input)
  ? input
  : pathToFileURL(path.resolve(input)).href;
function examine() {
  const canvas = document.createElement("canvas");
  const w = (canvas.width = 216),
    h = (canvas.height = 390);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  window.scoreImage = (image) => {
    ctx.drawImage(image, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    let maxRow = 0,
      row = 0,
      maxCol = 0,
      col = 0;
    const columns = new Uint16Array(w);
    for (let y = 3; y < h - 3; y++) {
      let count = 0;
      for (let x = 3; x < w - 3; x++) {
        const i = (y * w + x) * 4 + 1;
        count = Math.abs(pixels[i] - pixels[i - 4 * w]) > 42 ? count + 1 : 0;
        columns[x] =
          Math.abs(pixels[i] - pixels[i - 4]) > 42 ? columns[x] + 1 : 0;
        if (columns[x] > maxCol) {
          maxCol = columns[x];
          col = x;
        }
        if (Math.abs(y / h - 0.5) > 0.135 && count > maxRow) {
          maxRow = count;
          row = y;
        }
      }
      // El recorte central tiene bordes horizontales deliberados.
    }
    return [maxRow / w, row / h, maxCol / h, col / w].map((v) => +v.toFixed(3));
  };
}
async function run() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 650 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      reducedMotion: "no-preference",
    });
    const errors = [],
      frames = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(() => state.loading === 1);
    const session = await page.context().newCDPSession(page);
    let phase = "inicio";
    session.on("Page.screencastFrame", ({ data, sessionId }) => {
      frames.push({ phase, data });
      session.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    });
    await session.send("Page.startScreencast", {
      format: "jpeg",
      quality: 84,
      maxWidth: 540,
      maxHeight: 975,
      everyNthFrame: 1,
    });
    async function go(selector, name) {
      phase = name;
      await page.tap(selector);
      await page.waitForFunction(() => !state.transition);
      await page.waitForTimeout(130);
      assert(
        frames.some((f) => f.phase === name),
        "Sin fotogramas en " + name,
      );
    }
    await go("#skip", "portada");
    await go("#start", "pueblo");
    await go("#forward", "camino");
    await go("#forward", "pregunta");
    for (const name of ["primera", "segunda"]) {
      phase = name;
      for (const y of [170, 510, 170]) {
        await page.touchscreen.tap(140, y);
        await page.waitForTimeout(360);
      }
      if (name === "primera") {
        await go(".live .panel.hot", "recuerdo");
        await go("#forward", "familia");
      }
    }
    for (const name of [
      "muñeca",
      "decisión",
      "volver-camino",
      "volver-pueblo",
      "volver-portada",
    ])
      await go("#back", name);
    await go("#start", "repetición");
    await session.send("Page.stopScreencast");
    assert.equal(await page.evaluate(() => state.current.kind), "village");
    await page.evaluate(examine);
    const results = [];
    for (let i = 0; i < frames.length; i += 12) {
      const scores = await page.evaluate(
        async (batch) =>
          Promise.all(
            batch.map(async (data) => {
              const image = new Image();
              image.src = "data:image/jpeg;base64," + data;
              await image.decode();
              return scoreImage(image);
            }),
          ),
        frames.slice(i, i + 12).map((f) => f.data),
      );
      for (const [j, s] of scores.entries())
        results.push({ n: i + j, phase: frames[i + j].phase, s });
    }
    const faults = results.filter(({ s }) => s[0] > 0.32 || s[2] > 0.21);
    console.log(
      "Cuadros",
      frames.length,
      "Mayor discontinuidad horizontal/vertical",
      Math.max(...results.map((r) => r.s[0])),
      Math.max(...results.map((r) => r.s[2])),
      "Sospechosos",
      faults.length,
      faults.slice(0, 6),
    );
    assert(frames.length > 50);
    assert.deepEqual(errors, []);
    assert.equal(faults.length, 0);
  } finally {
    await browser.close();
  }
}
if (require.main === module)
  run().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = examine;
