// Una sola curva para todo el viaje. Sus anclas cambian con el encuadre.
// El aire se compone a menor resolución que la fibra del hilo.
function initializeEnvironment() {
  const thread = $("hilo").getContext("2d"),
    air = $("aire").getContext("2d"),
    garden = $("jardin");
  const lite =
    (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory || 8) <= 4;
  document.documentElement.classList.toggle("lightFilm", lite);
  const blooms = Array.from({ length: 9 }, (_, i) => {
    const n = document.createElement("i");
    garden.append(n);
    n.style.cssText = `--angle:${(i % 2 ? -1 : 1) * (8 + i * 2)}deg;--speed:${5 + ((i * 1.87) % 5)}s;--delay:-${i * 2.23}s;--scale:${0.65 + ((i * 1.33) % 0.8)};${i % 2 ? "right" : "left"}:${[-4, -2, 0, 3, -6, -5, 5, 8, 0][i]}%;bottom:${[-6, -9, -4, 6, 19, 27, -9, -11, 39][i]}%`;
    return n;
  });
  // Textura diminuta repetida en la GPU, sin regenerar ruido en cada cuadro.
  const grain = document.createElement("canvas");
  grain.width = grain.height = 152;
  const gc = grain.getContext("2d"),
    bytes = gc.createImageData(152, 152);
  for (let i = 0; i < bytes.data.length; i += 4) {
    bytes.data[i] = bytes.data[i + 1] = bytes.data[i + 2] = Math.random() * 255;
    bytes.data[i + 3] = 255;
  }
  gc.putImageData(bytes, 0, 0);
  $("polvo").style.backgroundImage = "url(" + grain.toDataURL() + ")";
  const smoke = document.createElement("canvas");
  smoke.width = smoke.height = 128;
  const c = smoke.getContext("2d"),
    g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#ece2cd");
  g.addColorStop(1, "#ece2cd00");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  let loadingShown = 0;
  let w,
    h,
    vertical,
    time = 0,
    last = 0,
    lean = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  const dust = Array.from({ length: lite ? 35 : 73 }, (_, i) => [
    Math.random(),
    Math.random(),
    Math.random(),
    i % 11 === 0,
  ]);
  function size() {
    w = $("stage").clientWidth;
    h = $("stage").clientHeight;
    vertical = w <= h;
    for (const [ctx, s] of [
      [thread, Math.min(devicePixelRatio, lite ? 1 : 1.6)],
      [air, Math.min(lite ? 0.7 : 1, 930 / w, 1100 / h)],
    ]) {
      ctx.canvas.width = w * s;
      ctx.canvas.height = h * s;
      ctx.setTransform(s, 0, 0, s, 0, 0);
    }
    last = 0;
  }
  function flowers({ kind, id }) {
    const end = kind === "end",
      n =
        kind === "home"
          ? collection.finished()
            ? 3
            : 2
          : [
                "intro",
                "closing",
                "paper",
                "other",
                "encounter",
                "family",
                "veil",
                "junko",
                "shrine",
                "ceremony",
                "ritual",
                "identity",
              ].includes(kind)
            ? 0
            : !id && kind !== "split"
              ? 1
              : end
                ? 7
                : 3 + id.length * 2;
    garden.dataset.bloom =
      kind === "home"
        ? "start"
        : kind === "closing"
          ? "fall"
          : end
            ? ["open", "stay", "fall", "wilt"][parseInt(id, 2)]
            : "";
    blooms.forEach((b, i) => {
      b.classList.toggle("grown", i < n);
      b.style.setProperty("--change", id[0] === "1" ? ".84" : "1");
    });
  }
  function point({ kind, id, node }, u) {
    const wave = Math.sin(u * 6 + time * 0.55),
      s = Math.sin(u * Math.PI);
    let a, b;
    if (kind === "home") {
      const H = vertical ? h * 0.55 : h,
        W = Math.max(w, (H * 16) / 9),
        Z = (W * 9) / 16;
      const left = (w - W) * (vertical ? 0.75 : 0.55),
        top = h - H + (H - Z) * 0.44;
      const pinX = left + W * 0.622,
        pinY = top + Z * 0.725;
      a = pinX + u * (w * 1.03 - pinX);
      b =
        pinY +
        Z * (0.303 * u + 0.07 * Math.sin(2 * Math.PI * u)) +
        s * 6 * wave;
      if (collection.finished() && u < 0.23) {
        a += Math.sin((u / 0.23) * 2 * Math.PI) * 17;
        b += (1 - Math.cos((u / 0.23) * 2 * Math.PI)) * 10;
      }
    } else if (kind === "encounter") {
      // La hebra pasa por la foto escogida y sale por el margen.
      const pin = node.pin || [
        w * (vertical ? 0.2 : 0.59),
        h * (vertical ? 0.42 : 0.7),
      ];
      const v = 1 - u;
      a = pin[0] + (w * 1.06 - pin[0]) * u;
      b =
        pin[1] +
        (h * (vertical ? 0.38 : 0.62) - pin[1]) * u +
        Math.sin(u * 2 * Math.PI) * h * 0.037 * v +
        s * wave * 4;
    } else if (kind === "shrine" || kind === "ceremony") {
      // Entra por el margen y se recoge a la izquierda del retrato.
      const v = 1 - u;
      a =
        w *
        ((vertical ? 0.45 : 0.652) -
          (vertical ? 0.48 : 0.07) * v * v +
          0.045 * s * Math.sin(u * 9 + time * 0.31));
      b =
        h * ((vertical ? 0.32 : 0.48) + v * (vertical ? 0.157 : 0.57)) +
        wave * 2;
    } else if (kind === "veil" || kind === "junko") {
      a = w * u;
      b =
        h * ((vertical ? 0.48 : 0.85) - Math.sin(Math.PI * u) * 0.035) +
        wave * 3;
    } else if (kind === "family") {
      a = w * u;
      b =
        h * (vertical ? 0.465 : 0.868) +
        Math.sin(8 * u + time * 0.42) * h * 0.017;
    } else if (kind === "split") {
      if (vertical) {
        a = u * w;
        // El borde del recorte y el hilo se desplazan juntos incluso si
        // se cambia de foto a mitad de una previsualización.
        const top = node.paperTop ?? (h - node.paperBounds.height) / 2;
        b = top - 3 + wave * 3 + 9 * Math.cos(u * Math.PI * 2);
      } else {
        a = w * (0.5 + lean * 0.15) + wave * 7;
        b = h * u;
      }
    } else if (kind === "intro") {
      a = w * u;
      b =
        h * (vertical ? 0.64 : 0.697) +
        Math.sin(u * 8 + time * 0.65) * h * 0.014;
    } else if (
      kind === "other" ||
      ((kind === "pass" || kind === "end") && id[0] === "0" && id !== "01")
    ) {
      // El hilo se fija a las muñecas y a los dedos en coordenadas de la foto.
      const { left, top, width } = node.filmRect || {
        left: 0,
        top: 0,
        width: w,
      };
      const hand = kind === "other";
      const x1 = left + width * (hand ? 0.237 : 0.53),
        x2 = left + width * (hand ? 0.714 : 0.78);
      const y1 = top + width * (hand ? 0.464 : 0.741),
        y2 = top + width * (hand ? 0.66 : 0.744);
      const loose = kind === "end" ? ease(clamp((state.age - 700) / 6800)) : 0;
      const t = clamp((u - 0.34) / 0.32);
      if (u < 0.34) {
        const f = u / 0.34;
        a = x1 * f;
        b = y1 + Math.sin((1 - f) * 3.7) * width * (0.046 + loose * 0.075);
      } else if (u > 0.66) {
        const f = (u - 0.66) / 0.34;
        a = x2 + (w - x2) * f;
        b = y2 + Math.sin(f * 4.4) * width * (0.06 + 0.04 * loose);
      } else {
        a = x1 + t * (x2 - x1);
        b =
          y1 * (1 - t) +
          y2 * t +
          Math.sin(Math.PI * t) * width * (hand ? 0.166 : 0.022 + 0.13 * loose);
      }
      return [a, b + wave * 1.5];
    } else if (kind === "closing" || kind === "paper") {
      const angle = u * 6.6 - 2.45;

      a =
        w * 0.5 +
        Math.sign(Math.cos(angle)) *
          Math.abs(Math.cos(angle)) ** 0.64 *
          Math.min(w * 0.48, h * 0.58, 421);
      b =
        h * 0.5 +
        Math.sign(Math.sin(angle)) *
          Math.abs(Math.sin(angle)) ** 0.62 *
          Math.min(h * 0.393, 358) +
        wave * 7;
    } else {
      const road = kind === "village" || kind === "memories";
      a = w * u;
      b =
        h *
          ((vertical ? (road ? 0.43 : 0.486) : 0.845) +
            (vertical ? (road ? 0.032 : 0.054) : 0.055) *
              Math.sin(5 * u + id.length * 0.71) +
            0.08 * lean * s) +
        wave * 8;
    }
    return [
      a + s * (x * 18 + wave * 3),
      b + s * (y * 15 + Math.sin(u * 21 + time) * 2),
    ];
  }
  // Leer las anclas una sola vez antes de dibujar los puntos de la hebra.
  function measure(...scenes) {
    for (const scene of scenes) {
      if (vertical && scene?.kind === "split") {
        scene.node.paperTop = scene.slip.getBoundingClientRect().top;
      }
      if (
        scene &&
        (scene.kind === "other" ||
          (scene.kind === "pass" && scene.id === "0") ||
          (scene.kind === "end" && scene.id === "00"))
      ) {
        scene.node.filmRect = scene.film.getBoundingClientRect();
      }
    }
  }
  function weave(current, next, p) {
    thread.clearRect(0, 0, w, h);
    if (current.kind === "intro")
      loadingShown = reduced.matches
        ? state.loading
        : Math.min(state.loading, loadingShown + 0.009);
    // La misma hebra se anuda al entrar la segunda frase y se estira hacia la portada.
    const knot =
      current.kind === "intro"
        ? (reduced.matches
            ? 1
            : ease(clamp((state.age - tiempos.intro[1]) / 1500))) *
          (1 - p) *
          Math.min(w * 0.056, h * 0.034, 32)
        : 0;
    thread.beginPath();
    for (let i = 0; i <= 84; i++) {
      const u = i / 84;
      if (current.kind === "intro" && u > loadingShown + (1 - loadingShown) * p)
        break;
      if (
        current.kind === "closing" &&
        u < (1 - p) * clamp((state.age - 1100) / 5300)
      )
        continue;
      const [a, b] = point(current, u),
        [d, e] = next ? point(next, u) : [a, b];
      const px = a + (d - a) * p,
        py = b + (e - b) * p;
      thread.lineTo(px, py);
      if (i === 42 && knot > 0) {
        const r = knot;
        thread.bezierCurveTo(
          px + 1.65 * r,
          py,
          px + 1.12 * r,
          py - 1.45 * r,
          px,
          py,
        );
        thread.bezierCurveTo(
          px - 1.12 * r,
          py + 1.45 * r,
          px - 1.65 * r,
          py,
          px,
          py,
        );
      }
    }
    if (current.kind === "end" && current.id === "01") {
      const fork = ease(clamp(state.age / 2700)) * (1 - p);
      const [X, Y] = point(current, 0.39);
      thread.moveTo(X, Y);
      thread.bezierCurveTo(
        w * 0.6,
        Y,
        w * 0.63,
        Y - fork * h * 0.28,
        w,
        Y - fork * h * 0.3,
      );
    }
    thread.strokeStyle = "#690e0c77";
    thread.lineWidth = 2.45;
    thread.stroke();
    thread.strokeStyle = "#cd3021";
    thread.lineWidth = 1.42;
    thread.stroke();
    thread.setLineDash([2, 4]);
    thread.strokeStyle = "#ffac7690";
    thread.lineWidth = 0.64;
    thread.stroke();
    thread.setLineDash([]);
    // En el papel se oculta la hebra. Las letras quedan por encima del hilo.
    const slip =
      current.kind === "split"
        ? current.node.paperBounds
        : next?.kind === "split"
          ? next.node.paperBounds
          : null;
    if (!vertical && slip && (current.kind === "split" ? p < 0.28 : p > 0.14)) {
      thread.clearRect(
        slip.left + 4,
        slip.top + 3,
        slip.width - 8,
        slip.height - 6,
      );
    }
  }
  function wind(home, rush) {
    air.clearRect(0, 0, w, h);
    for (let i = 0; i < (lite ? 3 : 6); i++) {
      const a = (time * (0.018 + i * 0.003) + i * 0.26) % 1,
        b = home ? (vertical ? 0.8 : 0.69) : 0.35 + i * 0.065;
      air.globalAlpha = home ? 0.18 : 0.12;
      air.drawImage(
        smoke,
        (a * 2 - 1) * w,
        (b + 0.05 * Math.sin(time * 0.37 + i) - 0.18) * h,
        w,
        0.36 * h,
      );
    }
    const flight = (time + 3) % 23;
    if (home && flight < 12) {
      air.strokeStyle = "#251d19";
      air.lineWidth = 1.6;
      air.globalAlpha = 0.75;
      for (let i = 0; i < 4; i++) {
        const X = w * (1.09 - flight * 0.05) + i * 20,
          Y = h * (vertical ? 0.625 : 0.29) - flight * 6 + Math.sin(i * 4) * 15;
        const wing = Math.sin(time * 5 + i) * 4;
        air.beginPath();
        air.moveTo(X - 6, Y - wing);
        air.quadraticCurveTo(X - 3, Y - 2, X, Y + 2);
        air.quadraticCurveTo(X + 2, Y - 3, X + 6, Y - wing);
        air.stroke();
      }
    }
    for (const [a, b, z, petal] of dust) {
      const v = (b + time * (0.008 + 0.024 * z) + rush * z) % 1;
      const X = w * a + Math.sin(time * 0.44 + z * 22) * w * 0.075 + x * z * 32,
        Y = h * v;
      air.globalAlpha = Math.min(1, v * 7, (1 - v) * 7) * (0.34 + z * 0.48);
      air.fillStyle = petal ? "#a61e15" : "#fff2ca";
      air.beginPath();
      if (petal)
        air.ellipse(
          X,
          Y,
          3 + z * 9,
          1 + 2 * Math.abs(Math.sin(time + z)),
          time * 0.8 + a * 6,
          0,
          Math.PI * 2,
        );
      else air.arc(X, Y, 0.4 + z * 1.25, 0, Math.PI * 2);
      air.fill();
    }
    air.globalAlpha = 1;
  }
  let lastAir = 0;
  function render(now, force = false) {
    if (!force && ((!state.transition && reduced.matches) || now - last < 15))
      return;
    time +=
      reduced.matches || state.held ? 0 : Math.min(65, now - last) * 0.001;
    last = now;
    x += (tx - x) * 0.065;
    y += (ty - y) * 0.065;
    lean +=
      ((state.side === null ? 0 : state.side ? -1 : 1) - lean) *
      (reduced.matches ? 1 : 0.21);
    const tr = state.transition,
      p = tr?.p || 0;
    weave(state.current, tr?.to, p);
    if (!force && now - lastAir < (lite ? 45 : 31)) return;
    lastAir = now;
    wind(
      state.current.kind === "home" || tr?.to.kind === "home",
      tr?.type === "flowers" ? p * 0.9 : 0,
    );
  }
  addEventListener("pointermove", (e) => {
    if (!reduced.matches) {
      tx = e.clientX / w - 0.5;
      ty = e.clientY / h - 0.5;
    }
  });
  addEventListener("resize", () => {
    size();
    measure(state.current, state.transition?.to);
    render(performance.now(), true);
  });
  size();
  return { render, flowers, measure };
}
