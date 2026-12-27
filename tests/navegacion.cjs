const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path"),
  assert = require("node:assert/strict");
const url = pathToFileURL(
  path.resolve(process.argv[2] || "docs/index.html"),
).href;
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const errors = [];
  try {
    const open = async (mobile) => {
      const p = await browser.newPage({
        offline: true,
        reducedMotion: "reduce",
        isMobile: mobile,
        hasTouch: mobile,
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1280, height: 720 },
      });
      p.setDefaultTimeout(15000);
      p.on("pageerror", (err) => errors.push(err.stack));
      p.on("request", (r) => {
        if (/^https?:/.test(r.url())) errors.push("Petición externa");
      });
      await p.goto(url);
      await p.evaluate(() => document.fonts.ready);
      return p;
    };
    const p = await open(true);
    const idle = () => p.waitForFunction(() => !state.transition);
    const tap = async (q) => {
      await p.tap(q);
      await idle();
    };
    const kind = async (k) =>
      assert.equal(await p.evaluate(() => state.current.kind), k);
    async function start() {
      if (await p.evaluate(() => state.current.kind === "intro"))
        await tap("#skip");
      await idle();
      await kind("home");
    }
    assert.equal(await p.locator("#map").count(), 0);
    assert.equal(await p.getAttribute("#introAudio", "aria-pressed"), "false");
    await tap("#introAudio");
    await start();
    await p.waitForFunction(() => state.loading === 1);
    assert.equal(await p.getAttribute("#audio", "aria-pressed"), "true");
    await p.waitForFunction(() => $("music").currentTime > 0);
    assert(
      await p.evaluate(
        () => $("music").loop && Math.abs($("music").duration - 370.67) < 0.5,
      ),
    );
    assert.match(await p.title(), /^Lo que nos ata/);
    assert.equal(
      (await p.innerText("#cover h1")).replace(/\s+/g, " "),
      "Lo que nos ata",
    );
    assert.equal(
      await p.innerText("#cover .introline p"),
      await p.evaluate(() => centro),
    );
    assert.doesNotMatch(await p.title(), /boda|novia|matrimonio/i);
    await tap("#brand");
    assert.equal(
      await p.locator("#info details").evaluate((el) => el.open),
      false,
    );
    await tap("#info summary");
    assert.match(await p.innerText("#info details"), /Junko/);
    await tap("#info summary");
    await p.waitForFunction(() => $("music").paused);
    await tap("#info button");
    await tap("#audio");
    await p.evaluate(() => openBook("atlas"));
    assert.equal(await p.locator(".card:disabled").count(), 4);
    await tap("#resume");
    const cdp = await p.context().newCDPSession(p);
    async function swipe() {
      for (const [type, y] of [
        ["touchStart", 630],
        ["touchMove", 498],
        ["touchMove", 238],
        ["touchEnd", 0],
      ])
        await cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: y ? [{ x: 175, y }] : [],
        });
      await idle();
    }
    await swipe();
    await kind("village");
    await tap("#hold");
    const age = await p.evaluate(() => state.age);
    await p.waitForTimeout(220);
    assert.equal(await p.evaluate(() => state.age), age);
    await tap("#forward");
    await swipe();
    await kind("split");
    assert.equal(await p.locator(".hot").count(), 0);
    for (const bit of "01") {
      const panel = '.live [data-side="' + bit + '"]';
      await tap(panel);
      await kind("split");
      assert.equal(await p.locator(".hot").count(), 1);
      await swipe();
      await kind("split");
      await tap(panel);
      if (await p.evaluate(() => state.current.kind === "pass")) {
        assert.equal(
          await p.evaluate(() =>
            localStorage.getItem("del-otro-lado.hilos.v4"),
          ),
          null,
        );
        await tap("#forward");
      }
    }
    await kind("encounter");
    assert.equal(await p.innerText(".live figcaption span"), "Ara-abare");
    await tap("#back");
    await kind("split");
    await tap('.live [data-side="0"]');
    await tap('.live [data-side="0"]');
    await kind("encounter");
    assert.equal(await p.innerText(".live figcaption span"), "Kashimashi");
    await tap("#back");
    await kind("split");
    await tap('.live [data-side="1"]');
    await tap('.live [data-side="1"]');
    await swipe();
    await kind("shrine");
    await tap("#back");
    await kind("encounter");
    assert.equal(await p.innerText(".live figcaption span"), "Ara-abare");
    await tap("#forward");
    await kind("shrine");
    await tap("#forward");
    await kind("ceremony");
    await tap("#forward");
    await kind("junko");
    await tap("#forward");
    await kind("ritual");
    await tap("#forward");
    await kind("family");
    assert.equal(await p.locator(".live figure").count(), 2);
    await tap("#back");
    await kind("ritual");
    await tap("#back");
    await kind("junko");
    await tap("#back");
    await kind("ceremony");
    await tap("#back");
    await kind("shrine");
    await tap("#forward");
    await tap("#forward");
    await tap("#forward");
    await tap("#forward");
    await tap("#forward");
    await kind("veil");
    await tap("#forward");
    await kind("identity");
    await tap("#forward");
    await kind("end");
    await tap("#forward");
    await kind("other");
    await tap("#forward");
    await kind("paper");
    assert.equal(await p.locator("textarea,input").count(), 0);
    assert.match(await p.innerText(".live .note"), /tren/);
    await p.evaluate(() => (state.age = 60000));
    await p.waitForTimeout(200);
    await kind("paper");
    await tap("#forward");
    await kind("closing");
    assert.deepEqual(await p.evaluate(() => Object.values(localStorage)), [
      '["01"]',
    ]);
    await p.evaluate(() => (state.age = 10900));
    await p.waitForTimeout(200);
    await kind("closing");
    await swipe();
    await kind("closing");
    await p.mouse.move(170, 790);
    await p.mouse.wheel(0, 1500);
    await p.keyboard.press("ArrowDown");
    await p.waitForTimeout(400);
    await kind("closing");
    assert.equal(
      await p.locator("footer").evaluate((n) => getComputedStyle(n).opacity),
      "1",
    );
    assert.match(await p.innerText("#forward"), /volver al inicio/i);
    assert.match(await p.innerText(".live .afterword"), /1 de 4 finales/);
    await tap("#gallery");
    assert.equal(await p.locator(".print7").count(), 30);
    await tap("#exit7");
    await kind("closing");
    await tap(".live .replay");
    await kind("split");
    assert.equal(await p.evaluate(() => state.current.id), "");
    await tap("#back");
    await kind("memories");
    await tap("#back");
    await kind("village");
    await tap("#back");
    await kind("home");
    await p.reload();
    await start();
    await p.evaluate(() => openBook("atlas"));
    assert.equal(await p.locator(".card:enabled").count(), 1);
    assert(await p.locator(".card:enabled .photo").isVisible());
    await tap('[data-encounter="01"]');
    await kind("encounter");
    assert.equal(await p.innerText(".live figcaption span"), "Ara-abare");
    await p.evaluate(() => openBook("atlas"));
    await tap('[data-branch="1"]');
    await kind("pass");
    assert.equal(await p.evaluate(() => state.current.id), "1");
    await tap("#back");
    await kind("split");
    await p.evaluate(() => openBook("atlas"));
    await tap("#settings");
    await tap("#clearMap");
    await tap("#cancel");
    await tap("#clearMap");
    await tap("#erase");
    await kind("home");
    await p.reload();
    await start();
    await p.evaluate(() => openBook("atlas"));
    assert.equal(await p.locator(".card:enabled").count(), 0);
    await tap("#resume");
    console.log(
      "Móvil · gesto, doble toque, audio, pausa, zorro sin formulario, bucle, mapa y borrado.",
    );
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [430, 932],
      [360, 640],
      [844, 390],
      [768, 1024],
    ]) {
      await p.setViewportSize({ width, height });
      const failures = await p.evaluate(() => {
        const result = [];
        const bounds = (n) => n.getBoundingClientRect();
        function check(selector) {
          const b = bounds(find(selector));
          if (
            b.top < bounds(document.querySelector("header")).bottom - 4 ||
            b.bottom > bounds(document.querySelector("footer")).top + 4 ||
            b.x < 0 ||
            b.right > innerWidth + 1
          )
            result.push([
              selector,
              state.current.id,
              Math.round(b.top),
              Math.round(b.bottom),
            ]);
        }
        for (const id of Object.keys(escenas)) {
          enter(get("split", id), state.current);
          for (const i of [null, 0, 1]) {
            preview(i);
            const labels = state.current.node.querySelectorAll(".response"),
              q = bounds(find(".slip h2"));
            if (
              innerWidth <= innerHeight &&
              Math.abs(
                state.current.node.paperTop - bounds(find(".slip")).top,
              ) > 2
            )
              result.push(["hilo", id, i]);
            const a = bounds(labels[0]),
              b = bounds(labels[1]);
            if (
              innerWidth <= innerHeight &&
              (a.bottom > q.top ||
                b.top < q.bottom ||
                a.top < bounds(document.querySelector("header")).bottom - 2 ||
                b.bottom > bounds(document.querySelector("footer")).top + 2)
            )
              result.push(
                [
                  "split",
                  id,
                  i,
                  a.top,
                  a.bottom,
                  q.top,
                  q.bottom,
                  b.top,
                  b.bottom,
                ].map((n) => (typeof n === "number" ? Math.round(n) : n)),
              );
          }
          enter(id ? get("pass", id) : get("village"), state.current);
          check(".caption");
        }
        for (const id of ids) {
          enter(get("encounter", id), state.current);
          check(".caption");
          check(".evidence");
          const photo = bounds(find(".evidence")),
            caption = bounds(find(".caption"));
          if (photo.bottom > caption.top && photo.left < caption.right)
            result.push(["superposición", id]);
          enter(get("end", id), state.current);
          check(".caption");
        }
        for (const key of [
          "memories",
          "shrine",
          "ceremony",
          "junko",
          "ritual",
          "family",
          "veil",
          "identity",
        ]) {
          enter(get(key, key === "memories" ? "" : "00"), state.current);
          check(".caption");
        }
        enter(get("other", "00"), state.current);
        check(".caption");
        for (const id of ids) {
          enter(get("paper", id), state.current);
          check(".inside");
        }
        enter(get("closing", "00"), state.current);
        check(".caption");
        enter(get("intro"), state.current);
        check(".caption");
        enter(get("home"), state.current);
        check("#cover");
        return result;
      });
      if (failures.length) errors.push([width, height, failures.slice(0, 5)]);
    }
    console.log("Medidas", JSON.stringify(errors));
    await p.close();
    const d = await open(false);
    await d.click("#skip");
    await d.waitForFunction(() => state.current.kind === "home");
    await d.mouse.wheel(0, 1500);
    await d.waitForFunction(() => state.current.kind === "village");
    await d.waitForTimeout(380);
    await d.keyboard.press("ArrowRight");
    await d.waitForFunction(() => state.current.kind === "memories");
    await d.keyboard.press("ArrowRight");
    await d.waitForFunction(() => state.current.kind === "split");
    await d.locator(".live .panel").first().hover();
    await d.mouse.wheel(0, 2300);
    await d.waitForTimeout(310);
    assert.equal(await d.locator(".live .hot").count(), 1);
    await d.locator(".live .panel").first().click();
    await d.waitForFunction(() => state.current.id === "0");
    await d.evaluate(() => openBook("atlas"));
    await d.click("#home");
    await d.waitForFunction(() => state.current.kind === "home");
    await d.evaluate(async () => {
      async function click(s) {
        const b = document.querySelector(s);
        if (!b || b.hidden) throw Error(s);
        b.click();
        while (state.transition) await new Promise(requestAnimationFrame);
      }
      for (const id of ids) {
        await click("#start");
        await click("#forward");
        for (let i = 0; i < 2; i++) {
          await click("#forward");
          if (find("h2").innerText !== escenas[id.slice(0, i)].pregunta)
            throw Error(id + " pregunta");
          await click('.live [data-side="' + id[i] + '"]');
        }
        if (
          state.current.kind !== "encounter" ||
          !find("figcaption small").textContent.includes(
            "Recreación de un enemigo de Silent Hill f",
          ) ||
          find("figcaption span").textContent !==
            finales[id].encuentro.nombre ||
          !find(".trace .shot-" + escenas[id[0]].opciones[id[1]][1]) ||
          find(".lines p:last-child").textContent !==
            finales[id].encuentro.frases[2]
        )
          throw Error("Aparición incorrecta " + id);
        const image = new Image();
        image.src = getComputedStyle(find(".plate")).backgroundImage.slice(
          5,
          -2,
        );
        await image.decode();
        if (image.naturalWidth < 1200)
          throw Error("No se cargó la lámina " + id);
        await click("#forward");
        if (
          state.current.kind !== "shrine" ||
          find(".lines p").textContent !== finales[id].umbral
        )
          throw Error("Falta el santuario");
        await click("#forward");
        if (state.current.kind !== "ceremony") throw Error("ceremony");
        await click("#forward");
        if (
          state.current.kind !== "junko" ||
          !find(".lines").textContent.includes("Junko")
        )
          throw Error("Falta Junko");
        await click("#forward");
        if (state.current.kind !== "ritual") throw Error("ritual");
        await click("#forward");
        if (
          state.current.kind !== "family" ||
          find(".portraits").children.length !== 2
        )
          throw Error("Faltan los padres");
        await click("#forward");
        if (state.current.kind !== "veil" || !find(".insideVeil"))
          throw Error("Falta Shiromuku");
        await click("#forward");
        if (state.current.kind !== "identity") throw Error("identity");
        await click("#forward");
        if (
          state.current.kind !== "end" ||
          !find(".kicker").textContent.includes(finales[id].titulo)
        )
          throw Error(id + " final");
        await click("#forward");
        await click("#forward");
        if (
          find(".note").firstChild.textContent !== finales[id].nota ||
          find(".note .author").textContent !== "Sin firma"
        )
          throw Error("nota incorrecta");
        await click("#forward");
        if (
          id === "11" &&
          !find(".afterword").textContent.includes("cuatro finales")
        )
          throw Error("Falta final del álbum");
        if (!find(".lastFox") || state.current.kind !== "closing")
          throw Error("cierre");
        await click("#forward");
        if (state.current.kind !== "home") throw Error("portada");
        if ($("stage").children.length > 3) throw Error("Escenas retenidas");
      }
    });
    await d.reload();
    await d.click("#skip");
    await d.waitForFunction(() => state.current.kind === "home");
    await d.evaluate(() => openBook("atlas"));
    assert.equal(await d.locator(".card:enabled").count(), 4);
    // El navegador podría bloquear el almacenamiento incluso al abrir un HTML local.
    await d.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("Bloqueado", "SecurityError");
        },
      });
    });
    await d.goto(url + "#mapa");
    await d.reload();
    await d.waitForSelector("#atlas[open]");
    assert.match(await d.innerText("#mapCount"), /Solo en esta pestaña/);
    await d.click('[data-branch="0"]');
    await d.waitForFunction(() => state.current.kind === "pass");
    await d.click("#forward");
    await d.waitForFunction(() => state.current.kind === "split");
    await d.click('.live [data-side="0"]');
    for (const key of [
      "encounter",
      "shrine",
      "ceremony",
      "junko",
      "ritual",
      "family",
      "veil",
      "identity",
    ]) {
      await d.waitForFunction((k) => state.current.kind === k, key);
      await d.click("#forward");
    }
    await d.waitForFunction(() => state.current.kind === "end");
    await d.evaluate(() => openBook("atlas"));
    assert.equal(await d.locator(".card:enabled").count(), 1);
    assert.deepEqual(errors, []);
    console.log(
      "Escritorio · rueda, teclado, ratón, cuatro finales y progreso después de recargar. Siete tamaños verificados.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
