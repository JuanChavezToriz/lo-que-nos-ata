// Cuenta llamadas al lienzo y tiempos de rAF. La pantalla física puede presentar menos cuadros.
const { chromium, webkit } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
(async () => {
  const b = await (process.env.ENGINE === "webkit"
    ? webkit.launch()
    : chromium.launch({ channel: "chrome" }));
  try {
    for (const file of process.argv.length > 2
      ? process.argv.slice(2)
      : ["docs/index.html"]) {
      const p = await b.newPage({
        offline: true,
        isMobile: true,
        hasTouch: true,
        viewport: { width: 390, height: 844 },
      });
      p.on("pageerror", (e) => console.log(e.message));
      await p.goto(pathToFileURL(path.resolve(file)).href);
      await p.waitForFunction(() => state.loading === 1);
      await p.evaluate(() => enter(get("home"), state.current));
      await p.waitForTimeout(550);
      const result = await p.evaluate(async () => {
        const trace = [];
        const frame = () => new Promise(requestAnimationFrame);
        const ctx = $("hilo").getContext("2d");
        let draws = 0;
        const clear = ctx.clearRect.bind(ctx);
        ctx.clearRect = (...args) => {
          draws++;
          clear(...args);
        };
        for (let kind of [
          "home",
          "village",
          "memories",
          "split",
          "pass",
          "split",
          ...(tiempos.encounter ? ["encounter"] : []),
          "shrine",
          ...(typeof tiempos.junko === "undefined"
            ? ["family"]
            : ["ceremony", "junko", "ritual", "family", "veil", "identity"]),
          "end",
        ]) {
          let times = [],
            a = await frame(),
            c = a;
          draws = 0;
          if (kind === "split") choose(0, false);
          else advance();
          while (state.transition) {
            let t = await frame();
            times.push(t - c);
            c = t;
          }
          const elapsed = (c - a) / 1000;
          trace.push([
            kind,
            Math.round(times.length / elapsed),
            Math.round(draws / elapsed),
            times.filter((t) => t > 50).length,
            Math.round(Math.max(...times)),
          ]);
          await new Promise((r) => setTimeout(r, 250));
        }
        return trace;
      });
      console.log(
        file,
        "rAF por segundo / redibujos por segundo / pausas >50 ms / máxima en ms",
        result,
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
