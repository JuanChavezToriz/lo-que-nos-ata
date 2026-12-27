// Recorre las escenas con animación real. Sólo se adelanta la espera entre frases.
const { chromium, webkit } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const assert = require("node:assert/strict");
const source = process.argv[2] || "docs/index.html";
async function run(engine) {
  const mobile = engine === webkit || process.env.MOBILE === "1";
  const browser = await engine.launch(
    engine === webkit ? {} : { channel: "chrome" },
  );
  try {
    const p = await browser.newPage({
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: process.env.MOBILE === "1" ? 3 : 1,
      viewport: mobile
        ? process.env.MOBILE === "1"
          ? { width: 360, height: 650 }
          : { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      reducedMotion: "no-preference",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(
      /^https?:/.test(source)
        ? source
        : pathToFileURL(path.resolve(source)).href,
    );
    await p.waitForFunction(() => state.loading === 1);
    // Cancelar en plena vuelta, reanudar y comprobar que el siguiente gesto responde.
    await p.evaluate(() => enter(get("memories"), state.current));
    await p.evaluate((mobile) => {
      const node = state.current.node;
      if (mobile) {
        for (const [type, y] of [
          ["touchstart", 200],
          ["touchmove", 430],
          ["touchcancel", 0],
        ]) {
          const event = new Event(type, { cancelable: true, bubbles: true });
          Object.defineProperty(event, "touches", {
            value: y ? [{ clientY: y }] : [],
          });
          node.dispatchEvent(event);
        }
      } else
        node.dispatchEvent(
          new WheelEvent("wheel", {
            deltaY: -35,
            cancelable: true,
            bubbles: true,
          }),
        );
      if (!state.transition) throw Error("Gesto ignorado");
    }, mobile);
    await p.waitForFunction(() => !state.transition);
    assert.equal(await p.evaluate(() => state.current.kind), "memories");
    await p.locator("#hold").click();
    await p.locator("#brand").click();
    await p.locator("#info form button").click();
    await p.waitForFunction(() => !document.body.classList.contains("paused"));
    assert(await p.evaluate(() => state.held));
    await p.locator("#hold").click();
    await p.waitForFunction(() => !state.held && state.age > 500);
    const result = await p.evaluate(async () => {
      const glitches = new Set(),
        times = [];
      const frame = () => new Promise(requestAnimationFrame);
      let visits = 0;
      const slow = {};
      async function go(kind, action) {
        const start = await frame();
        let prev = start;
        action();
        if (!state.transition) throw Error("No comenzó " + kind);
        while (state.transition) {
          const t = await frame();
          times.push(t - prev);
          if (t - prev > 50) slow[kind] = (slow[kind] || 0) + 1;
          prev = t;
          if (t - start > 4000) throw Error("Bloqueo en " + kind);
          const tr = state.transition;
          if (tr && tr.p > 0.4) {
            const el = find(".caption .kicker, .inside", tr.to);
            if (
              el &&
              el.checkVisibility({
                checkOpacity: true,
                checkVisibilityCSS: true,
              })
            )
              glitches.add("Texto antes de tiempo en " + kind);
          }
        }
        visits++;
        const { node, lines, kind: actual } = state.current;
        if (
          kind !== actual ||
          document.querySelectorAll(".scene.live").length !== 1 ||
          node.hidden ||
          node.inert ||
          node.style.transform ||
          document.body.classList.contains("moving")
        )
          throw Error("Estado incorrecto " + kind + " / " + actual);
        if (
          lines.length &&
          (node.dataset.line !== "0" ||
            node.querySelectorAll(".spoken").length !== 1)
        )
          throw Error("Texto anterior " + kind);
        if (
          actual === "split" &&
          (state.side !== null || find(".hot,.cold,.entering"))
        )
          throw Error("Selección anterior");
        if (tiempos[kind]) {
          state.age = tiempos[kind].at(-1) + 100;
          animateLines();
        }
        await frame();
      }
      const forward = () => $("forward").click(),
        backward = () => $("back").click();
      enter(get("village"), state.current);
      for (let i = 0; i < 2; i++) {
        await go("memories", forward);
        await go("village", backward);
      }
      await go("memories", forward);
      await go("split", forward);
      await go("pass", () => choose(0, false));
      await go("split", backward);
      await go("pass", () => choose(1, false));
      await go("split", forward);
      await go("encounter", () => choose(0, false));
      await go("split", backward);
      await go("encounter", () => choose(1, false));
      await go("shrine", forward);
      await go("encounter", backward);
      for (const kind of routePages.slice(1)) {
        await go(kind, forward);
        if (["junko", "family", "identity", "closing"].includes(kind)) {
          await go(routePages[routePages.indexOf(kind) - 1], backward);
          await go(kind, forward);
        }
      }
      times.sort((a, b) => a - b);
      return {
        visits,
        slow,
        p95: Math.round(times[Math.floor(times.length * 0.95)]),
        over50: times.filter((t) => t > 50).length,
        frames: times.length,
        glitches: [...glitches],
      };
    });
    console.log(engine.name(), result);
    assert.deepEqual(errors, []);
    assert.deepEqual(result.glitches, []);
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const engine of [chromium, webkit])
    if (!process.env.ENGINE || engine.name() === process.env.ENGINE)
      await run(engine);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
