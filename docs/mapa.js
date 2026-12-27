// La colección está limitada a los cuatro identificadores terminales.
const collection = (() => {
  const key = "del-otro-lado.hilos.v4";
  const found = new Set();
  let local = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(saved))
      for (const id of saved) if (ids.includes(id)) found.add(id);
  } catch {
    local = false;
  }
  function record(id) {
    if (!ids.includes(id) || found.has(id)) return;
    found.add(id);
    try {
      localStorage.setItem(key, JSON.stringify([...found]));
    } catch {
      local = false;
    }
  }
  function reset() {
    found.clear();
    try {
      localStorage.removeItem(key);
    } catch {
      local = false;
    }
  }
  function show(selected) {
    const chosen =
      selected ||
      (found.has(state.current.id) ? state.current.id : [...found].at(-1));
    $("mapCount").textContent =
      found.size +
      " de 4 historias descubiertas" +
      (local ? "" : " · Solo en esta pestaña");
    const cells = ids
      .map((id, i) => {
        const story = finales[id],
          seen = found.has(id);
        return `<button class="card ${id === chosen ? "chosen" : ""}" style="--tilt:${[-4, 3, 2, -3][i]}deg" ${seen ? 'data-route="' + id + '" aria-label="' + story.titulo + '"' : 'disabled aria-label="Historia pendiente"'}>${picture(story.foto)}<span>${seen ? story.titulo : num(i)}</span></button>`;
      })
      .join("");
    const story = finales[chosen];
    $("board").innerHTML =
      `<div class="wall"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M23 1L76 2 24 54 76 55 23 1" fill="none" stroke="#9c1d13" stroke-width=".38"/></svg>${cells}</div>
 <div class="album">${story ? `<h3>${story.titulo}</h3><button class="revisit" data-encounter="${chosen}">Volver a la aparición de ${story.encuentro.nombre}</button><p>${story.frases[2]}</p><button class="primary" data-end="${chosen}">Volver a este final</button>` : "<h3>Por descubrir</h3><p>Cada recorrido revela una fotografía.</p>"}
 <div class="steps"><button data-jump="">Desde la primera decisión</button>
 <button data-branch="0">${escenas[0].lugar}</button><button data-branch="1">${escenas[1].lugar}</button></div></div>`;
  }
  return {
    show,
    record,
    reset,
    has: (id) => found.has(id),
    finished: () => found.size > 0,
  };
})();
