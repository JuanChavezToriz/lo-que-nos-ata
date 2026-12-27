const { chromium, webkit } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const assert = require("node:assert/strict");
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
(async () => {
  const browser = await engine.launch(
    engine === chromium ? { channel: "chrome" } : {},
  );
  try {
    for (const input of process.argv.length > 2
      ? process.argv.slice(2)
      : ["docs/index.html"]) {
      const url = /^https?:/.test(input)
        ? input
        : pathToFileURL(path.resolve(input)).href;
      const p = await browser.newPage({
        offline: url.startsWith("file:"),
        isMobile: true,
        hasTouch: true,
        viewport: { width: 390, height: 844 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(12000);
      const errors = [];
      p.on("pageerror", (err) => errors.push(err.message));
      // Medir la señal de la música después del control de ganancia, sin sumar los efectos.
      await p.addInitScript(() => {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        const mediaSource = Context.prototype.createMediaElementSource;
        Context.prototype.createMediaElementSource = function (media) {
          const source = mediaSource.call(this, media);
          if (media.id === "music") {
            const connect = source.connect.bind(source);
            source.connect = (gain) => {
              const analyser = source.context.createAnalyser();
              gain.connect(analyser);
              const samples = new Float32Array(analyser.fftSize);
              window.hasSignal = () => {
                analyser.getFloatTimeDomainData(samples);
                return samples.some((v) => Math.abs(v) > 0.0001);
              };
              return connect(gain);
            };
          }
          return source;
        };
      });
      await p.goto(url);
      assert(await p.evaluate(() => $("music").paused));
      await p.tap("#skip");
      await p.waitForFunction(() => state.current.kind === "home");
      assert(
        await p.evaluate(
          () => $("music").paused && $("music").currentTime === 0,
        ),
      );
      await p.tap("#audio");
      await p.waitForFunction(
        () => state.current.kind === "home" && $("music").currentTime > 0.6,
      );
      const duration = await p.evaluate(() => $("music").duration);
      assert(Math.abs(duration - 370.67) < 0.5, String(duration));
      assert(await p.evaluate(() => $("music").loop && !$("music").muted));
      await p.waitForFunction(() =>
        window.hasSignal ? window.hasSignal() : $("music").volume > 0.01,
      );
      await p.tap("#start");
      await p.waitForFunction(() => state.current.kind === "village");
      assert(await p.evaluate(() => $("music").currentTime >= 0.6));
      await p.evaluate(() => {
        const m = $("music");
        m.currentTime = m.duration - 1.6;
      });
      await p.waitForFunction(
        () => !$("music").seeking && $("music").currentTime > 368,
      );
      await p.waitForFunction(() => {
        const m = $("music");
        return (
          !m.paused &&
          !m.ended &&
          !m.seeking &&
          m.currentTime > 0.5 &&
          m.currentTime < 6
        );
      });
      await p.waitForFunction(() =>
        window.hasSignal ? window.hasSignal() : $("music").volume > 0.01,
      );
      assert.equal(await p.evaluate(() => state.current.kind), "village");
      await p.tap("#audio");
      await p.waitForFunction(() => $("music").paused);
      const at = await p.evaluate(() => $("music").currentTime);
      await p.tap("#audio");
      await p.waitForFunction(
        (v) => !$("music").paused && $("music").currentTime > v + 0.15,
        at,
      );
      assert.deepEqual(errors, []);
      console.log(
        engine.name(),
        input,
        duration,
        "s · inicio, continuidad, repetición, silencio y reanudación correctos",
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
