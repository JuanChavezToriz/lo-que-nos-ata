"use strict";
(() => {
  const museum = document.getElementById("museum");
  const inline = museum.tagName === "DIALOG";
  const bundled = {};
  const imagePath = (key) => {
    const path =
      (["inicio", "lirio"].includes(key)
        ? ""
        : ["kashimashi", "ayakakashi", "ara-abare", "corruptor"].includes(key)
          ? "galeria/"
          : "planos/") +
      key +
      ".webp";
    const ref = bundled[path] || path;
    return ref.startsWith("--img-")
      ? document.documentElement.style.getPropertyValue(ref).slice(4, -1)
      : ref;
  };
  const prints = [
    [
      "kashimashi",
      "Kashimashi",
      "Criaturas",
      "Kashimashi ladea la cabeza y sonríe. Solo cuando se acerca se alcanza a ver lo que lleva en la mano.",
    ],
    [
      "calle",
      "Ebisugaoka",
      "Lugares",
      "El pueblo donde creció Hinako. Mira la ventana del segundo piso. Alguien sigue en casa.",
    ],
    [
      "ayakakashi",
      "Ayakakashi",
      "Criaturas",
      "Un espantapájaros con uniforme de escuela ocupa el espejo. Al volver la vista hacia la calle, no hay nadie.",
    ],
    [
      "templo",
      "El santuario",
      "Lugares",
      "Entre los arcos rojos, todos los invitados llevan el mismo rostro. Cada uno sostiene un tramo del hilo.",
    ],
    [
      "corruptor",
      "Corruptor",
      "Criaturas",
      "Primero ves los zapatos de alguien del pueblo. Al subir la mirada encuentras una multitud de rostros donde debería haber un torso.",
    ],
    [
      "camino",
      "El regreso",
      "Familia",
      "En el sendero de los lirios, Hinako cree reconocer la forma de andar de su padre.",
    ],
    [
      "ara-abare",
      "Ara-abare",
      "Criaturas",
      "Entre las flores se abre una boca enorme. A un lado, la punta del cuchillo roza el agua.",
    ],
    [
      "casa",
      "La puerta",
      "Familia",
      "Kimie y Kanta esperan a su hija a la entrada de la casa donde crecieron ella y Junko.",
    ],
    [
      "madre",
      "Kimie",
      "Familia",
      "Le pide a su marido que mire a su hija. A ella le cuesta apartar los ojos.",
    ],
    [
      "padre",
      "Kanta",
      "Familia",
      "Su hija espera una palabra. Lo primero que vemos es la lágrima que le corre por la mejilla.",
    ],
    [
      "inicio",
      "La portada",
      "Recuerdos",
      "Un hilo rojo se enreda en la trenza de Hinako. ¿A dónde la lleva?",
    ],
    [
      "hija",
      "La muñeca",
      "Recuerdos",
      "De niña, Hinako podía contárselo todo. Mira los hilos atados a sus muñecas.",
    ],
    [
      "familiaCasa",
      "La mesa",
      "Familia",
      "Antes de hablar, Hinako miraba a su padre al otro lado de la mesa.",
    ],
    [
      "mesa",
      "Después de Junko",
      "Familia",
      "Cuando su hermana se marchó de casa, Hinako se quedó con sus padres.",
    ],
    [
      "amigos",
      "Las amigas",
      "Recuerdos",
      "Las niñas se ríen juntas. Hinako intenta averiguar si hay lugar para ella.",
    ],
    [
      "patio",
      "Los columpios",
      "Lugares",
      "Aquí se quedó Hinako cuando las niñas siguieron jugando sin ella.",
    ],
    [
      "parque",
      "El parque",
      "Lugares",
      "Camino a casa, Hinako vuelve a pasar por el lugar donde jugaba de niña.",
    ],
    [
      "grupo",
      "La clase",
      "Recuerdos",
      "Algunas alumnas vuelven la vista. Otras empiezan a borrarse de la fotografía.",
    ],
    [
      "aulaVacia",
      "El aula vacía",
      "Lugares",
      "Este es el salón que se descubre cuando los alumnos desaparecen del recuerdo.",
    ],
    [
      "escuela",
      "El pupitre",
      "Lugares",
      "Sobre uno de los pupitres alguien dejó un lazo de hilo rojo.",
    ],
    [
      "callar",
      "El silencio",
      "Recuerdos",
      "Un dedo sobre los labios. El gesto aparece un instante en el espejo.",
    ],
    [
      "reflejo",
      "El reflejo",
      "Recuerdos",
      "Un hilo mantiene unidos los dos lados de una fotografía rota.",
    ],
    [
      "maleta",
      "La maleta",
      "Recuerdos",
      "Entre la ropa doblada, un sobre atado con el mismo hilo.",
    ],
    [
      "tren",
      "El andén",
      "Lugares",
      "La foto de una partida que alguien más podría decidir por ti.",
    ],
    [
      "espectador",
      "Tus manos",
      "Recuerdos",
      "Al otro extremo del hilo está la muñeca de Hinako.",
    ],
    [
      "lirio",
      "El lirio rojo",
      "Recuerdos",
      "Una de las flores que crecen en los márgenes de este álbum.",
    ],
    [
      "promesa",
      "La reverencia",
      "Despedida",
      "Apenas se inclina ante ellos. Desde el suelo, el gesto de despedida adquiere otra escala.",
    ],
    [
      "shiromuku",
      "Shiromuku",
      "Despedida",
      "Kimie y Kanta caben bajo las mangas del kimono. ¿Dónde ha quedado Hinako?",
    ],
    [
      "velo",
      "Bajo el velo",
      "Despedida",
      "En el hueco donde debería estar el rostro de la novia, las flores crecen hacia dentro.",
    ],
    [
      "lirios",
      "Lo que queda",
      "Despedida",
      "El hilo descansa en la tierra, entre los lirios y el borde del vestido.",
    ],
  ];
  const steam = [
    [
      "Hinako Shimizu",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/93e420a6665b42229735a3495b86bd35b7cb8c53/ss_93e420a6665b42229735a3495b86bd35b7cb8c53.1920x1080.jpg?t=1770169624",
    ],
    [
      "Calle principal",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/fdfc1171e15f271eb16750cd0e5575e5e312a6af/ss_fdfc1171e15f271eb16750cd0e5575e5e312a6af.1920x1080.jpg?t=1770169624",
    ],
    [
      "Los lirios",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/212938a6419ccb6f2d2b6bdfe9c09a2600b7d846/ss_212938a6419ccb6f2d2b6bdfe9c09a2600b7d846.1920x1080.jpg?t=1770169624",
    ],
    [
      "El altar",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/596675f3269d51ef397a7db04a08199fe1987ff1/ss_596675f3269d51ef397a7db04a08199fe1987ff1.1920x1080.jpg?t=1770169624",
    ],
    [
      "Los canales",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/c2a0f8efcb4cc01d3046a5c68675f9c811ee90e4/ss_c2a0f8efcb4cc01d3046a5c68675f9c811ee90e4.1920x1080.jpg?t=1770169624",
    ],
    [
      "La escalera",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/0052fc9d54c4b4f1588b798a6638556c6b5d4db2/ss_0052fc9d54c4b4f1588b798a6638556c6b5d4db2.1920x1080.jpg?t=1770169624",
    ],
    [
      "Los arrozales",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/c044355340e36cfbfa67b7e386b71318a1ff75f1/ss_c044355340e36cfbfa67b7e386b71318a1ff75f1.1920x1080.jpg?t=1770169624",
    ],
    [
      "La invasión",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/60a9221ab0c30b57921644c0e0419d65e7909755/ss_60a9221ab0c30b57921644c0e0419d65e7909755.1920x1080.jpg?t=1770169624",
    ],
    [
      "Los zorros",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/b9add2b5ab7080498ef30b2ebe3da94ce09c9637/ss_b9add2b5ab7080498ef30b2ebe3da94ce09c9637.1920x1080.jpg?t=1770169624",
    ],
  ];
  const filters = [
    "Álbum",
    "Criaturas",
    "Lugares",
    "Familia",
    "Recuerdos",
    "Despedida",
    "Capturas del juego",
  ];
  const complete = () => inline && collection.finished();
  const number = (n) => String(n + 1).padStart(2, "0");
  let active = [],
    pos = 0,
    start = null;
  function init() {
    if (museum.childElementCount) return;
    museum.innerHTML = `<div class="folio7">
 <div class="line7"><span>Silent Hill <i>f</i>　 /　 Ebisugaoka</span>${inline ? '<button id="exit7">Volver ×</button>' : `<span>Archivo visual　 01 — ${prints.length}</span>`}</div>
 <div class="mast7"><div><div class="ink7">Álbum del homenaje</div><h1>Lo que habita<br><i>la niebla</i></h1></div>
 <p>Las ${prints.length} imágenes del recorrido. <em id="guide7"></em></p>
 <svg viewBox="0 0 900 120" preserveAspectRatio="none" aria-hidden="true"><path d="M-4 91C132 4 224 74 376 70S527 19 552 53C588 98 521 106 534 47S690 137 905 16"/></svg></div>
 <div class="filters7" role="group" aria-label="Filtrar imágenes">${filters.map((t, i) => `<button data-cat="${i}">${t}</button>`).join("")}</div>
 <div id="warn7" hidden>Las últimas cuatro imágenes revelan lo que ocurre al final del recorrido. <button>Ver la despedida</button></div>
 <div id="art7"></div>
 <div id="ref7" hidden><p>Capturas de KONAMI en Steam · 1920 × 1080. Cada enlace abre la imagen original en línea.</p>
 <div class="sources7">${steam.map(([name, url], i) => `<a target="_blank" rel="noopener noreferrer" href="${url}"><small>${number(i)}</small> ${name} <span>↗</span></a>`).join("")}</div>
 <p>Más referencias en <a target="_blank" rel="noopener noreferrer" href="https://www.silenthillmemories.net/shf/screenshots_en.htm">Silent Hill Memories</a>, <a target="_blank" rel="noopener noreferrer" href="https://www.konami.com/games/eu/en/products/silenthill_f/">KONAMI</a> y <a target="_blank" rel="noopener noreferrer" href="https://store.steampowered.com/app/2947440/SILENT_HILL_f/">Steam</a>.</p></div>
 <div class="colophon7">Las láminas son reinterpretaciones del homenaje creadas con IA a partir del álbum y de la escena familiar. Las criaturas se interpretaron con ayuda del <a href="https://www.silenthillmemories.net/shf/monsters_en.htm" target="_blank" rel="noopener noreferrer">archivo de Silent Hill Memories</a>. Las capturas del juego se consultan en sus fuentes.</div>
 </div>
 <dialog id="detail7" aria-labelledby="title7"><div class="spread7"><img id="photo7" alt=""><div class="text7">
 <div class="top7"><span id="count7"></span><button id="close7" aria-label="Cerrar imagen" autofocus>×</button></div>
 <div aria-live="polite"><h2 id="title7"></h2><p id="note7"></p><a id="original7" target="_blank" rel="noopener noreferrer">Comparar con el diseño del juego ↗</a></div>
 <div class="buttons7"><button id="prev7" aria-label="Anterior">←</button><a id="save7" download>Guardar imagen ↓</a><button id="next7" aria-label="Siguiente">→</button></div>
 </div></div></dialog>`;
    const el = (key) => document.getElementById(key + "7");
    const buttons = Array.from(museum.querySelectorAll("[data-cat]"));
    const grid = el("art"),
      viewer = el("detail");
    let photo = el("photo"),
      request = 0;
    viewer.addEventListener("close", () => {
      request++;
      viewer.removeAttribute("aria-busy");
    });
    async function show(i) {
      pos = (i + active.length) % active.length;
      const item = active[pos],
        [key, name, group, note] = item;
      // Conservar foto y pie anteriores hasta que el siguiente par esté listo.
      const ticket = ++request;
      const next = new Image();
      next.id = "photo7";
      next.alt = name;
      next.src = imagePath(key);
      viewer.setAttribute("aria-busy", "true");
      const opening = !viewer.open;
      try {
        await next.decode();
      } catch {
        next.alt = "No se pudo cargar la imagen de " + name;
      }
      if (
        ticket !== request ||
        (inline && !museum.open) ||
        (!opening && !viewer.open)
      )
        return;
      photo.replaceWith(next);
      photo = next;
      viewer.removeAttribute("aria-busy");
      el("title").textContent = name;
      el("count").textContent =
        number(prints.indexOf(item)) + " / " + prints.length + "　·　" + group;
      el("note").textContent =
        (group === "Criaturas"
          ? "Recreación de un enemigo de Silent Hill f. "
          : "") + note;
      const original = el("original");
      original.hidden = group !== "Criaturas";
      if (!original.hidden) {
        const model =
          key === "corruptor" ? "corruptor_01.jpg" : key + "_02.png";
        original.href =
          "https://www.silenthillmemories.net/shf/art/pics/silent_hill_f_art_monster_" +
          model;
      } else original.removeAttribute("href");
      el("save").href = photo.src;
      el("save").download = key + ".webp";
      if (opening) viewer.showModal();
      viewer.scrollTop = 0;
    }
    function filter(i, confirmed = false) {
      request++;
      const category = filters[i];
      el("guide").textContent =
        !i && !complete()
          ? "Las cuatro últimas están en Despedida."
          : "Abre una foto para verla de cerca.";
      const reveal = category === "Despedida" && !confirmed && !complete();
      const links = category === "Capturas del juego";
      buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
      active = prints.filter((a) =>
        !i ? complete() || a[2] !== "Despedida" : a[2] === category,
      );
      el("ref").hidden = !links;
      el("warn").hidden = !reveal;
      grid.hidden = links || reveal;
      grid.innerHTML = grid.hidden
        ? ""
        : active
            .map(
              (p, j) =>
                `<button class="print7" data-image="${p[0]}" data-index="${j}"><img loading="lazy" decoding="async" alt="" width="420" height="420" src="${imagePath(p[0])}"><span><small>${number(prints.indexOf(p))}</small>${p[1]}</span></button>`,
            )
            .join("");
    }
    buttons.forEach((b, i) => (b.onclick = () => filter(i)));
    el("warn").querySelector("button").onclick = () =>
      filter(filters.indexOf("Despedida"), true);
    grid.onclick = (e) => {
      const b = e.target.closest("button");
      if (b) show(+b.dataset.index);
    };
    el("prev").onclick = () => show(pos - 1);
    el("next").onclick = () => show(pos + 1);
    el("close").onclick = () => viewer.close();
    viewer.addEventListener("keydown", (e) => {
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        show(pos + (e.key === "ArrowRight" ? 1 : -1));
      }
    });
    viewer.ontouchstart = (e) => {
      start =
        e.target === photo && e.touches.length === 1 ? e.touches[0] : null;
    };
    viewer.ontouchend = (e) => {
      const end = e.changedTouches[0];
      if (!start || !end) return;
      const dx = end.clientX - start.clientX;
      if (
        Math.abs(dx) > 44 &&
        Math.abs(dx) > Math.abs(end.clientY - start.clientY)
      )
        show(pos + (dx > 0 ? -1 : 1));
      start = null;
    };
    if (inline) el("exit").onclick = () => museum.close();
    filter(0);
  }
  if (inline) {
    document.querySelectorAll(".openGallery").forEach(
      (b) =>
        (b.onclick = () => {
          init();
          museum.querySelector('[data-cat="0"]').click();
          museum.showModal();
          museum.scrollTop = 0;
        }),
    );
  } else init();
})();
