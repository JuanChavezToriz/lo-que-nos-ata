// Copia autónoma. Las imágenes compartidas se incluyen una sola vez.
const fs = require("node:fs");
const path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, "../docs", file));
const data = (name) => {
  const mime = {
    ttf: "font/ttf",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    webp: "image/webp",
  }[name.split(".").pop()];
  return "data:" + mime + ";base64," + read(name).toString("base64");
};
const resources = new Map();
const standaloneGallery = process.argv.includes("--galeria");
const galleryCSS = read("galeria.css").toString();
const styles = standaloneGallery
  ? galleryCSS
  : read("story.css").toString() +
    galleryCSS.slice(galleryCSS.indexOf("#museum"));
const css = styles.replace(/url\(["']?([\w./-]+)["']?\)/g, (_, file) => {
  if (file.endsWith(".ttf")) return "url(" + data(file) + ")";
  if (!resources.has(file)) resources.set(file, "--img-" + resources.size);
  return "var(" + resources.get(file) + ")";
});
// Una sola URL corta por hoja. Así el motor de estilo no tiene que procesar
// megabytes de base64 al interpolar la cámara. La página es dueña de los blobs.
const blobs = Array.from(resources, ([file, key]) => [
  key,
  read(file).toString("base64"),
]);
const init = `<script>
(() => {
  for (const [key,source] of ${JSON.stringify(blobs)}) {
    let bytes; if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(source);else{const raw=atob(source);
    bytes=new Uint8Array(raw.length);
    for (let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i);}
    const url=URL.createObjectURL(new Blob([bytes],{type:"image/webp"}));
    document.documentElement.style.setProperty(key,"url("+url+")");
  }
  document.currentScript.remove();
})();
</script>`;
const licenses = ["cormorant.txt", "sans.txt"]
  .map((f) => read(f).toString())
  .join("\n");
const galleryAssets = {};
for (const folder of ["galeria", "planos"]) {
  for (const file of fs.readdirSync(path.join(__dirname, "../docs", folder))) {
    if (!file.endsWith(".webp")) continue;
    const asset = folder + "/" + file;
    galleryAssets[asset] = resources.get(asset) || data(asset);
  }
}
for (const asset of ["inicio.webp", "lirio.webp"])
  galleryAssets[asset] = resources.get(asset) || data(asset);
function inlineScript(file) {
  let code = read(file).toString();
  if (file === "galeria.js")
    code = code.replace(
      "const bundled = {};",
      () => "const bundled = " + JSON.stringify(galleryAssets) + ";",
    );
  return "<script>" + code + "</script>";
}
const html = read(standaloneGallery ? "galeria.html" : "index.html")
  .toString()
  .replace(/<link\s+rel="preload"[^>]*>/g, "")
  .replace('href="lirio.webp"', () => 'href="' + data("lirio.webp") + '"')
  .replace(
    /(?:<link\s+rel="stylesheet"[^>]*>\s*)+/,
    () => init + "<style>" + css + "</style>",
  )
  .replace(/<script src="([\w./-]+)(?:\?v=\d+)?"><\/script>/g, (_, file) =>
    inlineScript(file),
  )
  .replace(
    /src="([\w.-]+\.(?:wav|mp3))"/g,
    (_, file) => 'src="' + data(file) + '"',
  )
  .replace(
    "</body>",
    () =>
      '<script type="text/plain" id="licencias">' +
      licenses +
      "</script></body>",
  );
fs.writeFileSync(process.argv[2] || "demo.html", html);
