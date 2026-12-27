// Servir la carpeta local desde rutas controladas sin depender de un CDN.
// La interceptación desactiva la caché HTTP. Se retrasa también cada criatura.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const root = path.resolve(__dirname, "../docs");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function run() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const route of ["00", "01", "10", "11"]) {
      const page = await browser.newPage({
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 3,
        viewport: { width: 360, height: 650 },
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", async (request) => {
        const file = new URL(request.request().url()).pathname.slice(1);
        const target = path.resolve(root, file);
        if (!target.startsWith(root + path.sep)) return request.abort();
        if (file.endsWith(".webp")) {
          await wait(
            file === "planos/calle.webp"
              ? 2000
              : file.startsWith("galeria/")
                ? 1100
                : 180,
          );
        }
        await request.fulfill({ path: target });
      });
      await page.goto("http://relato.test/index.html", {
        waitUntil: "domcontentloaded",
      });
      const result = await page.evaluate(async (id) => {
        const frame = () => new Promise(requestAnimationFrame);
        const missing = new Set(),
          visits = [],
          blocks = new Set();
        let checked = 0;
        function check(scene) {
          for (const el of scene.node.querySelectorAll(
            ".sky,[class*='shot-']",
          )) {
            const url = getComputedStyle(el).backgroundImage.slice(5, -2);
            if (!decoded.get(url)?.naturalWidth)
              missing.add(scene.kind + " " + el.className);
            checked++;
          }
        }
        const start = performance.now();
        while (visits.length < 25) {
          const scene = state.current;
          visits.push(scene.kind);
          if (scene.kind === "closing") break;
          if (scene.kind === "split") choose(+id[scene.id.length], false);
          else advance();
          const t = state.transition;
          if (!t) throw Error("No hay destino desde " + scene.kind);
          // Acelerar la navegación para alcanzar la descarga en curso.
          t.duration = 150;
          let checkedInput = false;
          while (state.transition) {
            if (performance.now() - start > 20000)
              throw Error("Espera excesiva");
            if (t.preparing) {
              blocks.add(t.to.kind);
              if (
                t.p !== 0 ||
                Number(t.to.node.style.opacity) !== 0 ||
                getComputedStyle(scene.node).opacity !== "1"
              )
                throw Error("Se reveló una foto antes de tiempo");
            }
            if (t.p > 0 && !checkedInput) {
              check(t.to);
              checkedInput = true;
            }
            if (scene.node.style.transform || t.to.node.style.transform)
              throw Error("Se movió la escena completa");
            await frame();
          }
          check(state.current);
        }
        return {
          visited: visits.length,
          checked,
          missing: [...missing],
          blocks: [...blocks],
          id: state.current.id,
          kind: state.current.kind,
        };
      }, route);
      console.log(route, result);
      assert.equal(result.id, route);
      assert.equal(result.kind, "closing");
      assert(result.blocks.includes("village"));
      assert(result.checked > 30);
      assert.deepEqual([...result.missing, ...errors], []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
