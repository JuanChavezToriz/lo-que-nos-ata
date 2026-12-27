"use strict";
const $ = (id) => document.getElementById(id);
const icon = (name = "arrow") =>
  '<svg class="' +
  (name === "arrow" ? "arr" : "icon") +
  '" aria-hidden="true"><use href="#' +
  name +
  '"/></svg>';
// Cada archivo contiene únicamente el encuadre que se pinta.
const stillKeys = [
  "hija",
  "grupo",
  "aulaVacia",
  "espectador",
  "familiaCasa",
  "escuela",
  "amigos",
  "reflejo",
  "callar",
  "patio",
  "maleta",
  "tren",
  "templo",
  "parque",
  "mesa",
  "calle",
  "camino",
  "madre",
  "padre",
  "casa",
  "promesa",
  "shiromuku",
  "velo",
  "lirios",
];
const photos = Object.fromEntries(
  stillKeys.map((key) => [
    key,
    `<span aria-hidden="true" class="photo shot-${key}"></span>`,
  ]),
);
const ids = Object.keys(finales).sort();
const num = (i) => String(i + 1).padStart(2, "0");
const picture = (key) =>
  `<span class="picture" aria-hidden="true">${photos[key]}</span>`;
const paths = {
  village: "calle",
  memories: "camino",
  ceremony: "templo",
  ritual: "templo",
  identity: "lirios",
  0: "hija",
  1: "grupo",
  shrine: "templo",
  junko: "mesa",
  veil: "shiromuku",
  other: "espectador",
};
function still(key, cls = "") {
  return `<div class="layer ${cls}">${photos[key]}</div>`;
}
function split(id) {
  const q = escenas[id];
  return `<div class="slip"><div class="folio">${q.lugar.toUpperCase()}</div><h2>${q.pregunta}</h2></div>
 <div class="pair">${q.opciones.map(([text, pic, detail], i) => `<button class="panel" data-side="${i}" aria-pressed="false">${picture(pic)}<span class="relic" aria-hidden="true">${picture(detail)}</span><span class="frost"></span><span class="response">${text}</span></button>`).join("")}</div>`;
}
function caption(lines, label = "") {
  return `<div class="caption">${label ? `<div class="kicker">${label}</div>` : ""}<div class="lines" aria-live="polite">${lines.map((line, i) => `<p class="${i ? "" : "spoken"}" aria-hidden="${i > 0}">${line}</p>`).join("")}</div></div>`;
}
// Todos los recortes comparten las coordenadas del negativo cuadrado.
// Las máscaras se aplican antes de mover la cámara y de teñir la imagen.
function layers(key, kind) {
  switch (key) {
    case "calle":
      return '<div class="roadFog"></div>';
    case "mesa":
      return '<div class="oldPrint">' + picture("casa") + "</div>";
    case "shiromuku":
      return still("velo", "insideVeil") + still("lirios", "afterVeil");
    case "hija":
      return (
        still("hija", "head") +
        '<i class="lilyPrint"></i><i class="wrist leftWrist"></i><i class="wrist rightWrist"></i>'
      );
    case "grupo":
      return (
        still("aulaVacia", "erased leftDesks") +
        still("aulaVacia", "erased rightDesks") +
        still("grupo", "deskEdge") +
        '<div class="yard">' +
        still("parque") +
        '<div class="swing"><i></i></div></div>'
      );
    case "tren":
      return '<div class="rails"></div><div class="drifting"></div>';
    case "patio":
      return '<div class="drifting"></div>';
    case "reflejo":
      return (
        still("reflejo", "late") +
        still("amigos", "face first") +
        still("callar", "face second") +
        still("reflejo", "rim")
      );
    case "templo":
      if (kind !== "ceremony") return '<div class="procession"></div>';
      return (
        '<div class="procession"></div><div class="bridePrint">' +
        picture("promesa") +
        "</div>"
      );
    case "espectador":
      return still("espectador", "handsFront");
    default:
      return "";
  }
}
// Página de lectura. El recorte pequeño es la fotografía que se acaba de elegir.
function encounterFrame(id) {
  const { nombre, motivo, frases } = finales[id].encuentro;
  const foto = escenas[id[0]].opciones[id[1]][1];
  return `<div class="spread">
  <div class="mount">
   <figure class="evidence"><span class="plate shot-${nombre.toLowerCase()}" aria-hidden="true"></span><figcaption><span>${nombre}</span><small>Recreación de un enemigo de <i>Silent Hill f</i></small></figcaption></figure>
   <div class="trace">${picture(foto)}<i class="pin"></i></div>
  </div>
  ${caption(frases, motivo)}
 </div>`;
}
function familyFrame() {
  const prints = [
    ["madre", "Kimie"],
    ["padre", "Kanta"],
  ]
    .map(
      ([photo, name]) =>
        `<figure>${picture(photo)}<figcaption>${name}</figcaption></figure>`,
    )
    .join("");
  return `<div class="set" aria-hidden="true">${picture("casa")}<div class="frame"><div class="portraits">${prints}</div></div></div>${caption(pasajes.family, "La despedida")}`;
}
function frame(kind, id) {
  const ending = kind === "end" ? finales[id] : null;
  const photo = ending?.foto || paths[id && kind === "pass" ? id : kind];
  const titles = {
    village: "El pueblo de Hinako",
    memories: "El camino a casa",
    shrine: "El santuario de los zorros",
    ceremony: "Al final del pasillo",
    junko: "La hermana mayor",
    ritual: "La máscara",
    veil: "Frente a la puerta",
    identity: "Los lirios",
    other: "El hilo cambia de manos",
  };
  const label = ending
    ? num(ids.indexOf(id)) + " · " + ending.titulo
    : kind === "pass"
      ? escenas[id].lugar
      : titles[kind];
  const line =
    kind === "shrine"
      ? [finales[id].umbral, ...pasajes.shrine]
      : ending?.frases || pasajes[kind === "pass" ? id : kind];
  return `<div class="set" aria-hidden="true">${picture(photo)}<div class="frame"><div class="negative ${photo}">${still(photo)}<div class="farMist"></div>${layers(photo, kind)}</div></div></div>${caption(line, label)}`;
}
function letter(id) {
  return `<div class="desk"><div class="page"><div class="inside">
   <div class="seal" aria-hidden="true">${foxArt()}</div>
   <div class="kicker">Un zorro de papel</div>
   <div class="lines" aria-live="polite">
    ${pasajes.paper.map((t) => `<p>${t}</p>`).join("")}
    <p class="note">${finales[id].nota}<span class="author">Sin firma</span></p>
   </div>
  </div></div></div>`;
}
function buildScene(kind, id) {
  const node = document.createElement("section");
  node.className = "scene " + kind;
  node.dataset.route = id;
  node.tabIndex = -1;
  node.inert = true;
  node.hidden = true;
  if (kind === "home") {
    node.append($("front").content.cloneNode(true));
  } else {
    let html = "";
    if (kind === "intro")
      html =
        caption(pasajes.intro) +
        `<div class="welcome"><button id="introAudio" type="button" aria-pressed="false" aria-label="Activar sonido">
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
        <path d="M3 18v-4a11 11 0 0 1 22 0v4"/>
        <rect x="3" y="14" width="5.7" height="10" rx="2.2"/><rect x="19.3" y="14" width="5.7" height="10" rx="2.2"/>
        </svg><span>Se recomienda activar el sonido</span></button>
        <button id="skip">Comenzar ↓</button></div>`;
    if (kind === "split") html = split(id);
    if (kind === "encounter") html = encounterFrame(id);
    if (kind === "family") html = familyFrame();
    if (Object.hasOwn(paths, kind) || kind === "pass" || kind === "end")
      html = frame(kind, id);
    if (kind === "paper") html = letter(id);
    if (kind === "closing")
      html = `<div class="desk"><div class="lastFox">${foxArt()}</div></div>${caption(pasajes.closing)}
        <div class="afterword"><span></span><button type="button" class="replay"></button></div>`;

    const template = document.createElement("template");
    template.innerHTML = html;
    node.append(template.content);
  }
  $("stage").append(node);
  return {
    kind,
    id,
    node,
    lines: node.querySelectorAll(".lines p"),
    film: node.querySelector(".negative"),
    slip: node.querySelector(".slip"),
  };
}
