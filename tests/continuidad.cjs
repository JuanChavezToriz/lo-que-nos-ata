// Sin adelantar relojes. El programa espera tanto como una persona ante las fotos.
const { chromium, webkit } = require("playwright-core"),
  { pathToFileURL } = require("node:url"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
(async () => {
  const browser = await engine.launch(
    engine === chromium ? { channel: "chrome" } : {},
  );
  try {
    const errors = [],
      log = [];
    const p = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
      offline: true,
      reducedMotion: "no-preference",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(23000);
    const now = Date.now();
    await p.goto(
      pathToFileURL(path.resolve(process.argv[2] || "docs/index.html")).href,
    );
    const arrival = async (kind) => {
      await p.waitForFunction(
        (k) => !state.transition && state.current.kind === k,
        kind,
      );
      log.push([kind, Math.round((Date.now() - now) / 100) / 10]);
      console.log(...log.at(-1));
    };
    await arrival("intro");
    await p.evaluate(() => {
      window.initialThread = $("hilo");
      window.heard = false;
      $("laugh").addEventListener("timeupdate", () => {
        if (!$("laugh").muted && $("laugh").currentTime > 0.2)
          window.heard = true;
      });
    });
    async function read(kind, n) {
      await p.waitForFunction(
        (n) => find(".lines").querySelectorAll(".spoken").length === n,
        n,
      );
      await p.waitForTimeout(1150);
      assert(
        await p.evaluate(
          (k) =>
            state.current.kind === k &&
            !state.transition &&
            Array.from(state.current.lines).every(
              (el) =>
                getComputedStyle(el).opacity === "1" &&
                el.getAttribute("aria-hidden") === "false",
            ),
          kind,
        ),
        kind,
      );
    }
    await read("intro", 2);
    await p.waitForFunction(() => state.loading === 1);
    await p.evaluate(async () => {
      if (decoded.size !== stillKeys.length + 2 + ids.length)
        throw Error("Hay imágenes duplicadas o sin preparar");
      for (const image of decoded.values())
        if (!image.naturalWidth) throw Error("Falta una imagen");
    });
    assert(await p.evaluate(() => $("music").paused));
    await p.tap("#introAudio");
    await p.tap("#skip");
    await arrival("home");
    assert.equal(await p.evaluate(() => state.loading), 1);
    await p.evaluate(async () => {
      const img = new Image();
      img.src = getComputedStyle(find(".sky")).backgroundImage.slice(5, -2);
      await img.decode();
      if (img.naturalWidth < 600) throw Error("No se cargó la portada");
    });
    const air = () => p.evaluate(() => $("aire").toDataURL().slice(-12000));
    const sky = await air();
    assert.equal(await p.getAttribute("#audio", "aria-pressed"), "true");
    await p.waitForFunction(() => $("music").currentTime > 0.28);
    assert.notEqual(await air(), sky);
    await p.tap("#start");
    await arrival("village");
    for (const [i, bit] of [..."10"].entries()) {
      await read(i ? "pass" : "village", 3);
      if (!i) {
        await p.waitForTimeout(2600);
        await read("village", 3);
        await p.tap("#forward");
        await arrival("memories");
        await read("memories", 3);
      }
      await p.tap("#forward");
      await arrival("split");
      const sel = '.live [data-side="' + bit + '"]';
      await p.tap(sel);
      await p.waitForTimeout(850);
      const share = await p
        .locator(sel)
        .evaluate((el) => el.clientHeight / innerHeight);
      assert(Math.abs(share - 0.5) < 0.005, String(share));
      await p.tap(sel);
      await arrival(i ? "encounter" : "pass");
    }
    assert.equal(await p.evaluate(() => state.current.id), "10");
    assert(await p.evaluate(() => window.heard), "Falta el eco del aula");
    await read("encounter", 3);
    assert.equal(await p.innerText(".live figcaption span"), "Corruptor");
    await p.tap("#forward");
    await arrival("shrine");
    await p.evaluate(() => {
      window.drops = 0;
      document.addEventListener("animationstart", (e) => {
        if (e.animationName === "dropPrint") window.drops++;
      });
    });
    await read("shrine", 3);
    for (const kind of [
      "ceremony",
      "junko",
      "ritual",
      "family",
      "veil",
      "identity",
      "end",
    ]) {
      await p.tap("#forward");
      await arrival(kind);
      if (kind === "junko")
        assert.equal(
          await p.evaluate(() => getComputedStyle(find(".oldPrint")).opacity),
          "0",
        );
      await read(kind, 3);
      if (kind === "junko")
        assert.equal(await p.evaluate(() => window.drops), 1);
    }
    for (const kind of ["other", "paper", "closing"]) {
      await p.tap("#forward");
      await arrival(kind);
      await read(kind, kind === "closing" ? 2 : 3);
    }
    await p.tap("#forward");
    await arrival("home");
    assert(
      await p.evaluate(
        () => window.initialThread === $("hilo") && collection.finished(),
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      browser.version(),
      "· Bucle real sin adelantar el reloj. Segundos totales",
      log.at(-1)[1],
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
