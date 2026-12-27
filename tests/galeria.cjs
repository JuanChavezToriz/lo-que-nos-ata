const { chromium, webkit } = require("playwright-core");
const assert = require("node:assert/strict"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url");
(async () => {
  const b = await (process.env.ENGINE === "webkit"
    ? webkit.launch()
    : chromium.launch({ channel: "chrome" }));
  try {
    for (const file of process.argv.length > 2
      ? process.argv.slice(2)
      : ["docs/galeria.html", "docs/index.html"]) {
      const p = await b.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        offline: true,
        reducedMotion: "reduce",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("request", (r) => {
        if (/^https?:/.test(r.url())) errors.push(r.url());
      });
      p.setDefaultTimeout(8000);
      await p.goto(pathToFileURL(path.resolve(file)).href);
      const embed = !!(await p.locator("#skip").count());
      if (embed) {
        await p.tap("#skip");
        await p.waitForFunction(() => state.current.kind === "home");
        await p.tap("#gallery");
      }
      const count = async (n) =>
        assert.equal(await p.locator(".print7").count(), n);
      await count(26);
      for (const width of [320, 390, 430, 860]) {
        await p.setViewportSize({ width, height: width === 860 ? 420 : 844 });
        assert(
          await p.evaluate(() => {
            const m = document.querySelector("#museum");
            return (
              m.scrollWidth <= m.clientWidth + 1 &&
              m.clientWidth <= document.documentElement.clientWidth + 1
            );
          }),
          String(width),
        );
      }
      await p.setViewportSize({ width: 390, height: 844 });
      const keys = new Set();
      for (const [i, n] of [
        [1, 4],
        [2, 7],
        [3, 6],
        [4, 9],
        [5, 4],
      ]) {
        await p.tap('[data-cat="' + i + '"]');
        if (i === 5) {
          await count(0);
          await p.tap("#warn7 button");
        }
        await count(n);
        await p.tap(".print7");
        for (let j = 0; j < n; j++) {
          await p.waitForSelector("#detail7[open]:not([aria-busy])");
          await p.locator("#photo7").evaluate((img) => img.decode());
          const [width, name, source] = await p.evaluate(() => [
            document.querySelector("#photo7").naturalWidth,
            document.querySelector("#title7").textContent,
            document.querySelector("#original7").getAttribute("href"),
          ]);
          keys.add(await p.getAttribute("#save7", "download"));
          assert(width >= (i === 1 ? 1200 : 418), name);
          if (i === 1) {
            assert(source.includes(name.toLowerCase() + "_"), source);
            if (j === 2) assert.equal(name, "Corruptor");
          } else assert.equal(source, null);
          if (i === 1 && j < 2) {
            await p.locator("#photo7").evaluate((photo) => {
              for (const [type, x] of [
                ["touchstart", 240],
                ["touchend", 70],
              ]) {
                const event = new Event(type, { bubbles: true });
                const point = { clientX: x, clientY: 180 };
                Object.assign(event, {
                  touches: [point],
                  changedTouches: [point],
                });
                photo.dispatchEvent(event);
              }
            });
          } else await p.tap("#next7");
        }
        await p.keyboard.press("Escape");
      }
      const fs = require("node:fs");
      assert.deepEqual(
        keys,
        new Set([
          "inicio.webp",
          "lirio.webp",
          ...["planos", "galeria"].flatMap((dir) =>
            fs
              .readdirSync(path.join(__dirname, "../docs", dir))
              .filter((file) => file.endsWith(".webp")),
          ),
        ]),
      );
      await p.tap('[data-cat="6"]');
      assert.equal(
        await p.locator('.sources7 a[href*="1920x1080"]').count(),
        9,
      );
      if (embed) {
        await p.tap("#exit7");

        await p.waitForFunction(
          () => !blocked() && state.current.kind === "home",
        );
      }
      assert.deepEqual(errors, []);
      await p.close();
      console.log(
        file,
        "· 30 ilustraciones, 4 comparativas, 9 enlaces, 4 tamaños y lectura sin conexión.",
      );
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
