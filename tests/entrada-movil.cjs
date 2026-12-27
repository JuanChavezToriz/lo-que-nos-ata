// Muestrea con movimiento activo y con el mismo reloj que ve el lector.
// Admite como argumento una URL de Pages o el HTML empaquetado.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright-core");

const file = process.argv[2] || "docs/index.html";
const url = /^https?:/.test(file)
  ? file
  : pathToFileURL(path.resolve(file)).href;
async function check(browser, width, height) {
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: "no-preference",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(15000);
  try {
    await p.goto(url);
    await p.waitForFunction(() => state.loading === 1);
    await p.evaluate(() => {
      window.sample = {
        faults: new Set(),
        frames: 0,
        cover: 0,
        pair: 0,
        gaps: [],
      };
      const s = sample;
      const rect = (el) => el.getBoundingClientRect();
      function opacity(el) {
        let n = 1;
        while (el && el !== document.body) {
          n *= Number(getComputedStyle(el).opacity);
          el = el.parentElement;
        }
        return n;
      }
      let last;
      function observe(now) {
        const { current, transition: tr } = state;
        if (tr || current.kind === "split") {
          if (last) s.gaps.push(now - last);
          last = now;
        } else last = 0;
        if (tr?.type === "dawn" || current.kind === "home") {
          const text = document.querySelector("#cover .introline p");
          const value = opacity(text);
          if (value + 0.015 < s.cover)
            s.faults.add("La pregunta de portada parpadeó");
          if (tr && value > 0.05 && opacity(find(".caption")) > 0.05)
            s.faults.add("Frases superpuestas");
          if (rect(text).right > innerWidth + 1 || rect(text).left < 0)
            s.faults.add("Portada fuera de pantalla");
          s.cover = value;
        }
        if (tr?.type === "tear") {
          const pair = find(".pair", tr.to);
          if (tr.caption && opacity(tr.caption) > 0.05 && opacity(pair) > 0.05)
            s.faults.add("La pregunta y el recuerdo se superponen");
          if (getComputedStyle(pair).clipPath !== "none")
            s.faults.add("Recorte parcial de fotos");
          const alpha = opacity(pair);
          if (alpha + 0.015 < s.pair) s.faults.add("Fotos intermitentes");
          s.pair = alpha;
        }
        if (current.kind === "split" && !tr) {
          s.frames++;
          const panels = [...current.node.querySelectorAll(".panel")];
          const [a, b] = panels.map((el) =>
            rect(el.querySelector(".response")),
          );
          const paper = rect(current.slip);
          const seam = rect(panels[0]).bottom;
          if (
            Math.abs(seam - innerHeight / 2) > 1 ||
            Math.abs(paper.top + paper.height / 2 - innerHeight / 2) > 1
          )
            s.faults.add("Se desplazó el centro de la decisión");
          if (
            Math.abs(seam - rect(panels[1]).top) > 2 ||
            Math.abs(seam - paper.top - paper.height / 2) > 3
          )
            s.faults.add("Se separaron las fotos del papel");
          if (
            a.bottom > paper.top ||
            b.top < paper.bottom ||
            a.top < rect(document.querySelector("header")).bottom - 1 ||
            b.bottom > rect(document.querySelector("footer")).top + 1
          )
            s.faults.add(
              "Respuesta fuera de su zona. Márgenes en píxeles " +
                [
                  a.top - rect(document.querySelector("header")).bottom,
                  paper.top - a.bottom,
                  b.top - paper.bottom,
                  rect(document.querySelector("footer")).top - b.bottom,
                ]
                  .map(Math.round)
                  .join(", "),
            );
          if (paper.x < 0 || paper.right > innerWidth + 1)
            s.faults.add("Papel recortado");
        }
        requestAnimationFrame(observe);
      }
      requestAnimationFrame(observe);
    });
    const kind = (k) =>
      p.waitForFunction(
        (k) => state.current.kind === k && !state.transition,
        k,
      );
    await p.tap("#skip");
    await kind("home");
    await p.waitForTimeout(580);
    assert.equal(await p.evaluate(() => sample.cover), 1);
    await p.evaluate(() => {
      enter(get("memories"), state.current);
      state.age = 15000;
      animateLines();
    });
    await p.tap("#forward");
    await kind("split");
    const tap = (side) =>
      p.touchscreen.tap(
        Math.round(width * 0.45),
        Math.round(height * (side ? 0.79 : 0.26)),
      );
    for (const [bit, ms] of [
      [0, 630],
      [1, 140],
      [0, 120],
      [1, 640],
    ]) {
      await tap(bit);
      await p.waitForTimeout(ms);
      assert.equal(await p.evaluate(() => state.side), bit);
    }
    await tap(1);
    await kind("pass");
    await p.evaluate(() => (sample.pair = 0));
    await p.tap("#back");
    await kind("split");
    assert.equal(await p.evaluate(() => state.side), null);
    await tap(0);
    await p.waitForTimeout(100);
    await tap(0);
    await kind("pass");
    assert.equal(await p.evaluate(() => state.current.id), "0");
    const result = await p.evaluate(() => ({
      faults: [...sample.faults],
      frames: sample.frames,
      p95: Math.round(
        sample.gaps.sort((a, b) => a - b)[
          Math.floor(sample.gaps.length * 0.95)
        ],
      ),
    }));
    console.log(browser.browserType().name(), width, height, result);
    assert(result.frames > 5);
    assert.deepEqual([...errors, ...result.faults], []);
  } finally {
    await p.close();
  }
}
(async () => {
  for (const engine of [webkit, chromium]) {
    if (process.env.ENGINE && process.env.ENGINE !== engine.name()) continue;
    const browser = await engine.launch(
      engine === chromium ? { channel: "chrome" } : {},
    );
    try {
      for (const dims of [
        [390, 844],
        [320, 568],
        [430, 932],
      ])
        await check(browser, ...dims);
    } finally {
      await browser.close();
    }
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
