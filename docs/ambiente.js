// La única pista musical es la del cuaderno. Los efectos son ruido filtrado,
// resonancias y envolventes cortas, con una grabación local de risas en el aula.
const atmosphere = (() => {
  let ac,
    bus,
    bed,
    wind,
    noise,
    song,
    on = false,
    timer,
    zone = "home",
    quiet = false,
    duck = false,
    stop;
  const music = document.getElementById("music"),
    control = document.getElementById("audio");
  const laughter = document.getElementById("laugh");
  // El MP3 nuevo tiene más nivel que la pista anterior. Conservamos sus muestras originales.
  const musicTrim = 0.83;
  const levels = {
    home: 0.27,
    pueblo: 0.39,
    encounter: 0.36,
    shrine: 0.64,
    junko: 0.31,
    family: 0.24,
    veil: 0.64,
    flowers: 0.09,
    split: 0.49,
    mesa: 0.36,
    aula: 0.35,
    doll: 0.32,
    tren: 0.33,
    parque: 0.31,
    espejo: 0.37,
    other: 0.27,
    paper: 0.18,
    closing: 0.14,
    intro: 0.22,
    memories: 0.34,
    ceremony: 0.46,
    ritual: 0.39,
    identity: 0.14,
  };
  function init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    ac = new Context();
    bus = ac.createGain();
    bus.gain.value = 0;
    bus.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
    const raw = noise.getChannelData(0);
    for (let i = 0; i < raw.length; i++) raw[i] = Math.random() * 2 - 1;
    const loop = ac.createBufferSource();
    loop.buffer = noise;
    loop.loop = true;
    wind = ac.createBiquadFilter();
    wind.type = "lowpass";
    wind.frequency.value = 380;
    bed = ac.createGain();
    bed.gain.value = 0.12;
    loop.connect(wind).connect(bed).connect(bus);
    loop.start();
    if (
      location.protocol !== "file:" ||
      music.getAttribute("src").startsWith("data:")
    ) {
      const distant = ac.createGain();
      distant.gain.value = 0.46;
      ac.createMediaElementSource(laughter).connect(distant).connect(bus);
      song = ac.createGain();
      song.gain.value = 0;
      ac.createMediaElementSource(music).connect(song).connect(ac.destination);
    }
  }
  function fade(param, value, time = 0.35) {
    if (param) param.setTargetAtTime(value, ac.currentTime, time);
  }
  function fx(hz, duration, level, delay = 0, resonance = 0, to = hz) {
    if (!ac || !on || quiet) return;
    const at = ac.currentTime + delay,
      env = ac.createGain();
    const source = resonance ? ac.createOscillator() : ac.createBufferSource();
    let filter = source;
    if (!resonance) {
      source.buffer = noise;
      filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      source.connect(filter);
    }
    filter.frequency.setValueAtTime(hz, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + duration);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + Math.min(duration / 6, 0.045));
    env.gain.exponentialRampToValueAtTime(0.00001, at + duration);
    filter.connect(env).connect(bus);
    source.start(at);
    source.stop(at + duration + 0.03);
  }
  function rustle() {
    fx(3700, 0.36, 0.09, 0, 0, 1300);
    fx(940, 0.26, 0.08, 0.13);
  }
  function cue() {
    if (!on || quiet || ["closing", "other", "intro", "flowers"].includes(zone))
      return;
    switch (zone) {
      case "home":
        fx(1900, 0.48, 0.009, 0, 1, 2450);
        fx(2380, 0.27, 0.005, 0.32, 1, 1820);
        break;
      case "pueblo":
        [285, 493, 791].forEach((f, i) => fx(f, 3.2, 0.012 / (1 + i), 0.65, 1));
        for (let n = 0; n < 4; n++) fx(220, 0.46, 0.21, n * 0.73, 0, 90);
        break;
      case "identity":
      case "encounter":
        return;
      case "veil":
      case "shrine":
        fx(149, 4.2, 0.052, 0, 1, 115);
        fx(690, 3.1, 0.017, 0.6, 1, 685);
        break;
      case "aula":
      case "bell":
        [428, 711, 1253].forEach((f, i) =>
          fx(f, 3.6 - i * 0.7, 0.02 / (1 + i), 0, 1),
        );
        rustle();
        break;
      case "parque":
        fx(1360, 0.54, 0.013, 0, 1, 890);
        fx(2700, 0.19, 0.034, 0.18);
        break;
      case "mesa":
      case "doll":
        fx(340, 0.7, 0.018, 0, 1, 174);
        for (let i = 0; i < 5; i++) fx(1300, 0.07, 0.048, i);
        break;
      case "split":
        fx(440, 0.7, 0.012, 0, 1, 360);
        rustle();
        break;
      default:
        rustle();
    }
    timer = setTimeout(
      cue,
      zone === "parque" ? 3600 : 6400 + Math.random() * 5000,
    );
  }
  let ramp;
  function volume() {
    const playing = on && !quiet,
      level = playing
        ? musicTrim * (levels[zone] ?? 0.16) * (duck ? 0.78 : 1)
        : 0;
    clearTimeout(stop);
    clearInterval(ramp);
    if (playing) {
      ac?.resume();
      music.play().catch(() => {
        if (!quiet && on) {
          on = false;
          volume();
        }
      });
    }
    const time = !playing
      ? 0.22
      : zone === "closing"
        ? 0.54
        : zone === "home"
          ? 0.96
          : 0.44;
    if (song) fade(song.gain, level, time);
    else {
      if (!music.dataset.ready) {
        music.volume = 0;
        music.dataset.ready = 1;
      }
      ramp = setInterval(() => {
        const d = level - music.volume;
        music.volume =
          Math.abs(d) < 0.002 ? level : music.volume + (d * 0.04) / time;
        if (music.volume === level) clearInterval(ramp);
      }, 40);
    }
    fade(
      bus?.gain,
      level && !["flowers", "closing"].includes(zone) ? 0.72 : 0,
      time,
    );
    if (!playing)
      stop = setTimeout(() => {
        music.pause();
        ac?.suspend();
      }, 900);
    if (!playing) laughter.pause();
    control.setAttribute("aria-pressed", on);
    control.title = on ? "Silenciar" : "Activar sonido";
    control.setAttribute("aria-label", control.title);
    const headphones = document.getElementById("introAudio");
    if (headphones) {
      headphones.setAttribute("aria-pressed", on);
      headphones.setAttribute("aria-label", control.title);
      headphones.querySelector("span").textContent = on
        ? "Sonido activado"
        : "Se recomienda activar el sonido";
    }
  }
  function scene({ kind, id }) {
    laughter.pause();
    zone =
      kind === "village"
        ? "pueblo"
        : kind === "pass"
          ? id === "0"
            ? "mesa"
            : "aula"
          : kind === "end"
            ? { "00": "doll", "01": "tren", 10: "parque", 11: "espejo" }[id]
            : kind;
    clearTimeout(timer);
    duck = false;
    if (!on) return;
    fade(
      wind?.frequency,
      { home: 510, pueblo: 880, parque: 710, split: 280 }[zone] || 340,
      0.9,
    );
    volume();
    timer = setTimeout(cue, 1550);
  }
  function setSound(enabled) {
    if (enabled === on) return;
    if (!ac) init();
    on = enabled;
    volume();
    clearTimeout(timer);
    if (on) {
      laughter.muted = true;
      laughter
        .play()
        .then(() => {
          laughter.pause();
          laughter.currentTime = 0;
          laughter.muted = false;
        })
        .catch(() => {
          laughter.muted = false;
        });
      timer = setTimeout(cue, 1200);
    }
  }
  control.onclick = () => setSound(!on);
  return {
    toggle: () => setSound(!on),
    scene,
    rustle,
    detail(nombre) {
      if (zone !== "encounter") return;
      // Efectos de ambiente breves sobre la pista existente.
      switch (nombre) {
        case "Kashimashi":
          fx(2960, 0.8, 0.031, 0, 0, 920);
          break;
        case "Ara-abare":
          fx(147, 1.9, 0.24, 0, 0, 48);
          break;
        case "Corruptor":
          fx(610, 0.45, 0.048, 0, 0, 340);
          fx(420, 0.6, 0.052, 0.24, 0, 740);
          break;
        case "Ayakakashi":
          fx(900, 0.15, 0.06, 0, 0, 350);
          fx(520, 0.3, 0.055, 0.22, 0, 125);
          break;
      }
    },
    hush() {
      if (zone === "veil") {
        zone = "flowers";
        clearTimeout(timer);
        if (on) volume();
      }
    },
    bloom() {
      fx(2650, 0.9, 0.033, 0, 0, 560);
    },
    laugh() {
      if (!on || quiet || zone !== "aula") return;
      laughter.currentTime = 0;
      laughter.volume = 0.6;
      laughter.play().catch(() => {});
    },
    focus(side) {
      duck = side != null;
      if (!on) return;
      volume();
      if (duck) {
        fade(wind?.frequency, side ? 680 : 235);
        rustle();
      }
    },
    pause(paused) {
      quiet = paused;
      clearTimeout(timer);
      if (on) {
        volume();
        if (!paused) timer = setTimeout(cue, 1500);
      }
    },
  };
})();
