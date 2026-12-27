"use strict";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const portrait = matchMedia("(max-aspect-ratio: 1/1)");
const clamp = (n) => Math.max(0, Math.min(1, n));
const ease = (t) => t * t * (3 - 2 * t);
const state = {
  current: null,
  transition: null,
  age: 0,
  side: null,
  held: false,
  loading: 0,
};
const environment = initializeEnvironment();
const cache = new Map();
const blocked = () =>
  $("info").open || $("atlas").open || $("museum").open || document.hidden;
const find = (selector, scene = state.current) =>
  scene.node.querySelector(selector);
function get(kind, id = "") {
  const key = kind + id;
  if (!cache.has(key)) cache.set(key, buildScene(kind, id));
  return cache.get(key);
}
// El cierre no tiene sucesor automático. Solo el botón visible reinicia el relato.
const routePages = [
  "encounter",
  "shrine",
  "ceremony",
  "junko",
  "ritual",
  "family",
  "veil",
  "identity",
  "end",
  "other",
  "paper",
  "closing",
];
function next({ kind, id }) {
  if (kind === "intro") return get("home");
  if (kind === "home") return get("village");
  if (kind === "village") return get("memories");
  if (kind === "memories" || kind === "pass") return get("split", id);
  const i = routePages.indexOf(kind);
  if (i >= 0 && i + 1 < routePages.length) return get(routePages[i + 1], id);
}
function previous({ kind, id }) {
  if (kind === "village") return get("home");
  if (kind === "memories") return get("village");
  if (kind === "split") return id ? get("pass", id) : get("memories");
  if (kind === "pass" || kind === "encounter")
    return get("split", id.slice(0, -1));
  const i = routePages.indexOf(kind);
  if (i > 0) return get(routePages[i - 1], id);
}
function hold(value) {
  state.held = value;
  $("hold").setAttribute("aria-pressed", value);
  const label = value ? "Reanudar lectura" : "Pausar lectura";
  $("hold").setAttribute("aria-label", label);
  $("hold").title = label;
  $("hold")
    .querySelector("path")
    .setAttribute("d", value ? "M6 4L19 12L6 20Z" : "M8 5v14M16 5v14");
  document.body.classList.toggle("still", value);
}
$("hold").onclick = () => hold(!state.held);
function animateLines() {
  const { node, kind, lines, id } = state.current;
  const seq = tiempos[kind];
  if (!seq) return;
  let i = 0;
  while (i + 1 < seq.length && (reduced.matches || state.age >= seq[i + 1]))
    i++;
  if (node.dataset.line === String(i)) return;
  const prior = Number(node.dataset.line ?? -1);
  node.dataset.line = i;
  lines.forEach((p, j) => {
    p.classList.toggle("spoken", j <= i);
    p.setAttribute("aria-hidden", j > i);
  });
  if (kind === "encounter" && prior < 1 && i >= 1)
    atmosphere.detail(finales[id].encuentro.nombre);
  if (kind === "veil" && i === 2) atmosphere.hush();
  if (kind === "pass" && id === "1" && prior < 1 && i >= 1) atmosphere.laugh();
}
function hint() {
  const touch = matchMedia("(pointer: coarse)").matches;
  $("hint").textContent =
    state.side === null
      ? touch
        ? "Toca una imagen para explorar"
        : "Elige una imagen"
      : touch
        ? "Toca otra vez para elegir"
        : "Confirma tu elección";
}
function preview(side) {
  if (state.current.kind !== "split" || state.transition || state.side === side)
    return;
  state.side = side;
  const node = state.current.node;
  node.style.setProperty("--side", side === null ? 0 : side ? -1 : 1);
  node.querySelectorAll(".panel").forEach((panel, i) => {
    panel.classList.toggle("hot", i === side);
    panel.classList.toggle("cold", side !== null && i !== side);
    panel.setAttribute("aria-pressed", i === side);
  });
  atmosphere.focus(side);
  hint();
  if (reduced.matches) environment.measure(state.current);
  environment.render(performance.now(), true);
}
function alignPaper(scene) {
  if (scene?.kind === "split") {
    const slip = scene.slip;
    scene.node.paperBounds = {
      left: slip.offsetLeft - slip.offsetWidth / 2,
      top: slip.offsetTop,
      width: slip.offsetWidth,
      height: slip.offsetHeight,
    };
  }
  if (scene?.kind !== "encounter") return;
  const r = find(".trace .pin", scene).getBoundingClientRect();
  scene.node.pin = [r.left + r.width / 2, r.top + r.height / 2];
}
addEventListener("resize", () => {
  alignPaper(state.current);
  alignPaper(state.transition?.to);
  environment.render(performance.now(), true);
});
function retire(scene) {
  const { node, lines } = scene;
  node.hidden = true;
  node.inert = true;
  node.classList.remove("live");
  node.removeAttribute("style");
  delete node.dataset.line;
  for (const line of lines) {
    line.classList.remove("spoken");
    line.setAttribute("aria-hidden", "true");
  }
}
function enter(scene, old) {
  const { kind, id, node } = scene;
  state.current = scene;
  state.age = 0;
  state.side = null;
  hold(false);
  state.transition = null;
  if (old) retire(old);
  node.classList.remove("preload");
  node.hidden = false;
  node.inert = false;
  node.removeAttribute("style");
  node.classList.add("live");
  document.body.className = kind === "home" ? "home" : "dark";
  document.body.dataset.page = kind;
  if (kind === "end") collection.record(id);
  if (kind === "pass" && id === "0")
    node.classList.toggle(
      "revisited",
      collection.has("00") || collection.has("01"),
    );
  if (kind === "intro") $("skip").hidden = false;
  $("hint").hidden = kind !== "split";
  hint();
  $("back").hidden = ["intro", "home"].includes(kind);
  $("home").hidden = ["intro", "home", "closing"].includes(kind);
  const reading = Boolean(tiempos[kind]) && kind !== "intro";
  const again = kind === "closing";
  if (again) {
    const count = ids.filter(collection.has).length;
    find(".afterword span").textContent =
      count === ids.length
        ? "Descubriste los cuatro finales del homenaje"
        : count + " de " + ids.length + " finales del homenaje";
    find(".replay").textContent =
      count === ids.length ? "Volver a elegir →" : "Explorar otro final →";
  }
  const label = again ? "Volver al inicio" : "Continuar";
  $("forward").hidden = !reading;
  $("forward").querySelector("span").textContent = label;
  $("forward").setAttribute("aria-label", label);
  $("forward")
    .querySelector("use")
    .setAttribute("href", again ? "#rerun" : "#arrow");
  $("hold").hidden = !reading || again;
  delete node.dataset.line;
  atmosphere.scene(scene);
  animateLines();
  environment.flowers(scene);
  alignPaper(scene);
  environment.measure(scene);
  environment.render(performance.now(), true);
  if (old) {
    const target = find("h1,h2,.caption") || node;
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
  // Preparar los dos sentidos incluso al retroceder o cambiar de rama.
  const warm =
    kind === "split"
      ? [0, 1].map((bit) => get(id ? "encounter" : "pass", id + bit))
      : [next(scene)].filter(Boolean);
  const before = previous(scene);
  if (before) warm.push(before);
  for (const ahead of warm) ahead.node.classList.add("preload");
  for (const [key, value] of cache)
    if (value !== scene && !warm.includes(value)) {
      value.node.remove();
      cache.delete(key);
    }
}
function transitionType(from, to) {
  if (from.kind === "intro") return "dawn";
  if (to.kind === "home") return "return";
  if (from.kind === "home" && to.kind === "village") return "zoom";
  if (to.kind === "split") return "tear";
  if (from.kind === "paper" && to.kind === "closing") return "fold";
  if (to.kind === "other") return "retreat";
  if (to.kind === "veil") return "ink";
  if (to.kind === "encounter") return "fog";
  if (to.kind === "shrine") return "fog";
  if (to.kind === "end")
    return to.id === "00" ? "flowers" : to.id === "11" ? "ink" : "fog";
  if (to.kind === "pass") return to.id === "0" ? "fall" : "fog";
  return "pull";
}
function begin(to, manual = false) {
  const from = state.current;
  if (state.transition || !to || blocked()) return;
  if (to === from) {
    if (to.kind === "split") preview(null);
    return;
  }
  const type = transitionType(from, to);
  const duration = reduced.matches
    ? 80
    : {
        zoom: 1110,
        retreat: 1580,
        dawn: 1190,
        tear: 1040,
        fold: 1650,
        return: 1180,
        flowers: 1320,
        fall: 1030,
        shadow: 1550,
      }[type] || 940;
  const tr = (state.transition = {
    to,
    from,
    manual,
    p: 0,
    start: 0,
    duration,
    type,
    elapsed: 0,
    goal: 1,
  });
  document.body.dataset.transition = type;
  document.body.classList.add("moving");
  document.querySelector("header").inert = true;
  document.querySelector("footer").inert = true;
  to.node.classList.remove("preload");
  to.node.hidden = false;
  to.node.inert = true;
  to.node.style.zIndex = 2;
  alignPaper(to);
  if (type === "fold" || type === "tear") atmosphere.rustle();
  if (type === "flowers") atmosphere.bloom();
  if (
    from.kind === "split" &&
    state.side !== null &&
    to.id.length > from.id.length
  ) {
    tr.chosen = find(".panel.hot", from);
    tr.chosen.classList.add("entering");
  }
  $("bruma").className = type;
  paint(tr, 0);
  return tr;
}
function paint(tr, p) {
  tr.p = p;
  const { to, from, type } = tr,
    a = from.node.style,
    b = to.node.style;
  const part = (start, end) => ease(clamp((p - start) / (end - start)));
  b.opacity = part(0.24, 0.87);
  if (reduced.matches) {
    b.opacity = p;
    return;
  }
  const mist = $("bruma").style;
  const wave = Math.sin(Math.PI * p);
  if (!["encounter", "split", "intro"].includes(from.kind))
    a.transform = `scale(${1 + p * 0.105})`;
  switch (type) {
    case "zoom":
      a.setProperty("--zoom", p);
      b.transform = `scale(${1 + (1 - p) * 0.115})`;
      mist.opacity = wave * 0.86;
      break;
    case "tear": {
      b.opacity = 1;
      b.setProperty("--appear", part(0.06, 0.5));
      b.setProperty("--open", part(0.14, 0.94));
      b.setProperty("--labels", part(0.56, 0.99));
      a.setProperty("--fade", 1 - part(0, 0.24));
      break;
    }
    case "dawn":
      // La leyenda se retira antes de revelar el título. Una única línea
      // de tiempo permite invertir el gesto sin reiniciar la pregunta.
      a.setProperty("--fade", 1 - part(0, 0.31));
      b.opacity = part(0.13, 0.84);
      b.setProperty("--title-in", part(0.29, 0.72));
      b.setProperty("--question-in", part(0.5, 0.91));
      b.setProperty("--start-in", part(0.68, 1));
      break;
    case "retreat":
      a.transform = `scale(${1 - 0.38 * p})`;
      b.transform = `scale(${1 + 0.85 * (1 - p)})`;
      b.transformOrigin = "58% 35%";
      b.opacity = part(0.12, 0.81);
      break;
    case "fold": {
      a.transform = "none";
      a.setProperty("--shut", part(0, 0.48));
      b.opacity = part(0.14, 0.53);
      b.setProperty("--vanish", part(0.66, 0.98));
      fold(to.node, part(0.12, 0.63));
      mist.opacity = 0.68 * Math.sin(Math.PI * part(0.52, 1));
      break;
    }
    case "return":
      a.transform = `scale(${1 - p * 0.42})`;

      b.setProperty("--zoom", (1 - p) * 0.38);
      b.opacity = part(0.17, 0.93);
      mist.opacity = wave * 0.55;
      break;
    case "ink":
      mist.transform = `scale(${0.1 + 2.1 * p})`;
      mist.opacity = wave;
      break;
    case "shadow":
      mist.transform = `translateX(${(p - 0.5) * 90}%)`;
      mist.opacity = wave * 0.98;
      break;
    case "fog":
    case "fall":
      mist.opacity = wave * 0.66;

      break;
    case "flowers":
      mist.opacity = wave * 0.55;
      break;
    case "pull":
      b.transform = `translateY(${(1 - p) * 6}%) scale(${1.08 - 0.08 * p})`;
      break;
  }
  // Ampliar la foto elegida sin recalcular el ancho del texto y de las dos fotos.
  if (tr.chosen) {
    a.setProperty("--fade", 1 - part(0, 0.3));
    const zoom = portrait.matches ? 0.56 : 1;
    tr.chosen.style.transform = `scale(${1 + zoom * part(0.16, 0.93)})`;
    b.opacity = part(0.29, 0.93);
  }
}
function finish(tr) {
  const { to, from, goal } = tr;
  if (tr.chosen) {
    tr.chosen.classList.remove("entering");
    tr.chosen.style.removeProperty("transform");
  }
  $("bruma").removeAttribute("style");
  delete document.body.dataset.transition;
  document.body.classList.remove("moving");
  document.querySelector("header").inert = false;
  document.querySelector("footer").inert = false;
  if (!goal) {
    retire(to);
    to.node.classList.add("preload");
    const remembered = from.node.style.getPropertyValue("--side");
    from.node.removeAttribute("style");
    if (remembered) from.node.style.setProperty("--side", remembered);
    state.transition = null;
    environment.render(performance.now(), true);
    return;
  }
  if (from.kind === "split")
    from.node.querySelectorAll(".panel").forEach((el) => {
      el.classList.remove("hot", "cold");
      el.setAttribute("aria-pressed", "false");
    });
  enter(to, from);
}
function settle(cancel = false) {
  const tr = state.transition;
  if (!tr?.manual) return;

  tr.manual = false;
  tr.start = tr.p;
  tr.goal = !cancel && (tr.drag ?? tr.p) >= 0.18 ? 1 : 0;
  tr.duration *=
    Math.max(0.2, Math.abs(tr.goal - tr.p)) * (tr.goal ? 0.72 : 0.55);
  tr.elapsed = 0;
}
let lastTime = 0;
function tick(now) {
  const dt = lastTime ? Math.min(Math.max(0, now - lastTime), 64) : 0;
  lastTime = now;
  if (!blocked()) {
    const tr = state.transition;
    // Leer la geometría de las manos antes de cambiar la cámara en este cuadro.
    if ((!state.held || tr) && !reduced.matches)
      environment.measure(state.current, tr?.to);
    if (tr?.manual && tr.drag != null) {
      // Suavizar los saltos de la rueda sin perder la distancia real de un gesto rápido.
      const delta = tr.drag - tr.p;
      if (delta)
        paint(
          tr,
          Math.abs(delta) < 0.001
            ? tr.drag
            : tr.p + delta * (1 - Math.exp(-Math.min(32, dt) / 48)),
        );
    } else if (tr && !tr.manual) {
      tr.elapsed += dt;
      const u = clamp(tr.elapsed / tr.duration);
      paint(tr, tr.start + (tr.goal - tr.start) * ease(u));
      if (u >= 1) finish(tr);
    } else if (!tr && !state.held) {
      state.age += dt;
      animateLines();
    }
    if (!state.held || tr) environment.render(now);
  }
  requestAnimationFrame(tick);
}
function choose(side, explore) {
  if (state.transition || state.current.kind !== "split") return;
  if (state.side !== side) {
    preview(side);
    if (explore) return;
  }
  const id = state.current.id + side;
  begin(get(id.length === 2 ? "encounter" : "pass", id));
}
function advance() {
  if (!state.transition) begin(next(state.current));
}
function back() {
  if (!state.transition) begin(previous(state.current));
}
$("forward").onclick = () => {
  if (state.current.kind === "closing") begin(get("home"));
  else advance();
};
$("home").onclick = () => {
  $("atlas").close();
  begin(get("home"));
};
$("back").onclick = back;
let pointer = "",
  lastTap = 0;
$("stage").addEventListener("pointerdown", (e) => {
  pointer = e.pointerType;
});
$("stage").addEventListener("pointermove", (e) => {
  const panel = e.target.closest(".panel");
  if (panel && e.pointerType === "mouse" && performance.now() - lastTap > 380)
    preview(+panel.dataset.side);
});
$("stage").addEventListener("pointerleave", (e) => {
  if (e.pointerType === "mouse") preview(null);
});
$("stage").addEventListener("focusin", (e) => {
  if (e.target.matches(".panel:focus-visible")) preview(+e.target.dataset.side);
});
$("stage").onclick = (e) => {
  const b = e.target.closest("button");
  if (state.transition || blocked()) return;
  if (b?.matches(".replay")) return begin(get("split"));
  if (b?.id === "introAudio") return atmosphere.toggle();
  if (b?.id === "skip" || b?.id === "start") {
    advance();
    return;
  }
  if (!b) return;
  if (b.matches(".panel"))
    choose(
      +b.dataset.side,
      e.detail !== 0 &&
        (pointer === "touch" ||
          pointer === "pen" ||
          e.sourceCapabilities?.firesTouchEvents),
    );
};
document.addEventListener("keydown", (e) => {
  if (
    blocked() ||
    state.transition ||
    e.repeat ||
    e.metaKey ||
    e.altKey ||
    e.ctrlKey
  )
    return;
  if (e.key === " " && !$("hold").hidden && !e.target.closest("button")) {
    e.preventDefault();
    hold(!state.held);
  } else if (e.key === "Escape") preview(null);
  else if (["1", "2"].includes(e.key)) choose(+e.key - 1, true);
  else if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) advance();
  else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) back();
  else if (e.key === " " && !e.target.closest("button")) {
    e.preventDefault();
    advance();
  }
});
// La rueda y el gesto gobiernan la misma línea de tiempo. La inercia de
// un gesto terminado no puede iniciar otro ni confirmar una fotografía.
let origin = null,
  wheelEnd,
  lastWheel = -Infinity,
  bank = 0,
  swallow = false;
function scrub(distance) {
  if (reduced.matches && Math.abs(distance) < 0.18) return;
  let tr = state.transition;
  if (!tr) {
    if (
      Math.abs(distance) < 0.018 ||
      (state.current.kind === "split" && distance > 0)
    )
      return;
    tr = begin(
      distance > 0 ? next(state.current) : previous(state.current),
      true,
    );
    if (tr) tr.dir = Math.sign(distance);
  }
  if (tr?.manual) tr.drag = clamp(distance * tr.dir) * 0.92;
}
addEventListener(
  "wheel",
  (e) => {
    if (blocked() || origin !== null || e.ctrlKey || e.target.closest("dialog"))
      return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 270) {
      bank = 0;
      swallow = false;
    }
    lastWheel = now;
    if (state.transition && !state.transition.manual) swallow = true;
    if (swallow) return;
    bank += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 500 : 1);
    scrub(bank / 500);
    clearTimeout(wheelEnd);
    const gesture = state.transition;
    wheelEnd = setTimeout(() => {
      swallow = true;
      if (gesture === state.transition) settle();
    }, 82);
  },
  { passive: false },
);
addEventListener(
  "touchstart",
  (e) => {
    lastTap = performance.now();
    origin = null;
    if (
      e.touches.length === 1 &&
      !blocked() &&
      !state.transition &&
      !e.target.closest("header,footer,dialog")
    )
      origin = e.touches[0].clientY;
  },
  { passive: true },
);
addEventListener(
  "touchmove",
  (e) => {
    if (origin === null || e.touches.length !== 1) return;
    const dy = origin - e.touches[0].clientY;
    if (Math.abs(dy) > 6 || state.transition?.manual) {
      e.preventDefault();
      scrub(dy / Math.min(innerHeight * 0.48, 420));
    }
  },
  { passive: false },
);
for (const name of ["touchend", "touchcancel"])
  addEventListener(name, () => {
    if (origin === null) return;
    origin = null;
    lastTap = performance.now();
    settle(name === "touchcancel");
  });
function pause() {
  lastTime = 0;
  origin = null;
  clearTimeout(wheelEnd);
  const stopped = blocked();
  document.body.classList.toggle("paused", stopped);
  atmosphere.pause(stopped);
  settle(true);
}
function openBook(which) {
  if (state.transition) return;
  if (which === "atlas") {
    collection.show();
    $("prefs").hidden = true;
    $("verify").hidden = true;
    $("clearMap").hidden = false;
  }
  $(which).showModal();
  $(which).scrollTop = 0;
  pause();
}
$("brand").onclick = () => openBook("info");
$("resume").onclick = () => $("atlas").close();
for (const d of [$("atlas"), $("info"), $("museum")]) d.onclose = pause;
$("museum").addEventListener("toggle", pause);
$("board").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.route) {
    collection.show(b.dataset.route);
    $("board").querySelector(".album").scrollIntoView({ block: "nearest" });
    return;
  }
  if (b.dataset.encounter && collection.has(b.dataset.encounter)) {
    $("atlas").close();
    begin(get("encounter", b.dataset.encounter));
    return;
  }
  if (b.dataset.jump !== undefined || b.dataset.end || b.dataset.branch) {
    $("atlas").close();
    begin(
      b.dataset.end
        ? get("end", b.dataset.end)
        : b.dataset.branch
          ? get("pass", b.dataset.branch)
          : get("split", b.dataset.jump),
    );
  }
};
$("settings").onclick = () => {
  $("prefs").hidden = !$("prefs").hidden;
  if (!$("prefs").hidden) $("prefs").scrollIntoView({ block: "nearest" });
};
$("clearMap").onclick = () => {
  $("clearMap").hidden = true;
  $("verify").hidden = false;
  $("cancel").focus();
};
$("cancel").onclick = () => {
  $("verify").hidden = true;
  $("clearMap").hidden = false;
};
$("erase").onclick = () => {
  collection.reset();

  $("atlas").close();
  for (const s of cache.values()) s.node.remove();
  cache.clear();
  enter(get("home"));
};

document.addEventListener("visibilitychange", pause);
document.fonts.ready.then(() => {
  alignPaper(state.current);
  environment.render(performance.now(), true);
});
const decoded = new Map();
enter(get("intro"));
requestAnimationFrame(tick);
loadAssets();
if (location.hash === "#mapa") {
  enter(get("home"), state.current);
  openBook("atlas");
}
// Resolver de una sola vez las rutas del CSS, incluidas las URL blob del HTML autónomo.
async function loadAssets() {
  const probes = ["sky", "bulb", ...stillKeys.map((k) => "shot-" + k)].map(
    (cls) => {
      const el = document.createElement("span");
      el.className = cls;
      el.hidden = true;
      return el;
    },
  );
  document.body.append(...probes);
  const urls = probes.map((el) =>
    getComputedStyle(el).backgroundImage.slice(5, -2),
  );
  probes.forEach((el) => el.remove());
  // El resto del álbum no debe competir con la portada y la primera decisión.
  const initial = new Set([
    "sky",
    "shot-calle",
    "shot-camino",
    "shot-familiaCasa",
    "shot-amigos",
  ]);
  const queue = urls.map((url, i) => {
    const image = new Image();
    image.decoding = "async";
    image.fetchPriority = initial.has(probes[i].className) ? "high" : "low";
    image.src = url;
    decoded.set(url, image);
    return image.decode();
  });
  queue.push(
    document.fonts.load("500 30px Novela"),
    document.fonts.load("italic 500 30px Novela"),
    document.fonts.load("600 16px DM"),
  );

  let ready = 0;
  const completed = () => {
    state.loading = ++ready / queue.length;
    if (
      reduced.matches &&
      state.current.kind === "intro" &&
      ready === queue.length
    )
      environment.render(performance.now(), true);
  };
  await Promise.allSettled(queue.map((job) => job.finally(completed)));
}
