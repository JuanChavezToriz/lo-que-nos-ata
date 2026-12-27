// Muestrea la entrada, la vuelta atrás y un gesto cancelado sin saltar el pliegue final.
const { chromium, webkit } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const b = await engine.launch(
    engine === chromium ? { channel: "chrome" } : {},
  );
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      offline: true,
      isMobile: true,
      hasTouch: true,
    });
    p.setDefaultTimeout(9000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(
      pathToFileURL(path.resolve(process.argv[2] || "docs/index.html")).href,
    );
    await p.waitForFunction(() => state.loading === 1);
    await p.evaluate(() => {
      enter(get("ceremony", "10"), state.current);
      window.drops = 0;
      document.addEventListener("animationstart", (e) => {
        if (e.animationName === "dropPrint") window.drops++;
      });
      window.checkPhoto = () => {
        const tr = begin(get("junko", "10"), true);
        for (const pos of [0, 0.2, 0.6, 0.9, 1]) {
          paint(tr, pos);
          if (getComputedStyle(find(".oldPrint", tr.to)).opacity !== "0")
            throw Error("La foto se adelantó");
        }
        return tr;
      };
      const cancelled = checkPhoto();
      cancelled.goal = 0;
      finish(cancelled);
    });
    for (let i = 1; i <= 2; i++) {
      await p.evaluate(() => {
        finish(checkPhoto());
        state.age = tiempos.junko[2] - 650;
      });
      await p.waitForTimeout(200);
      assert.equal(
        await p.evaluate(() => getComputedStyle(find(".oldPrint")).opacity),
        "0",
      );
      await p.waitForFunction(
        () => Number(getComputedStyle(find(".oldPrint")).opacity) > 0.95,
      );
      assert.equal(await p.evaluate(() => window.drops), i);
      if (i === 1) {
        await p.tap("#forward");
        await p.waitForFunction(() => state.current.kind === "ritual");
      }
    }
    await p.evaluate(() => enter(get("paper", "10"), state.current));
    await p.tap("#forward");
    await p.waitForFunction(
      () =>
        state.current.kind === "closing" &&
        state.current.node.dataset.line === "1",
    );
    await p.mouse.move(195, 802);
    if (engine === webkit) {
      // WebKit con emulación móvil no admite la rueda de Playwright.
      await p.evaluate(() =>
        document.body.dispatchEvent(
          new WheelEvent("wheel", {
            deltaY: 1200,
            bubbles: true,
            cancelable: true,
          }),
        ),
      );
    } else await p.mouse.wheel(0, 1200);
    await p.waitForTimeout(1300);
    assert(
      await p.evaluate(
        () =>
          state.current.kind === "closing" &&
          !state.transition &&
          getComputedStyle($("forward").parentNode).opacity === "1" &&
          getComputedStyle(state.current.lines[1]).opacity === "1",
      ),
    );
    await p.tap("#forward");
    await p.waitForFunction(() => state.current.kind === "home");
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "· Foto oculta durante la transición, una caída en cada visita y regreso explícito tras el pliegue.",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
