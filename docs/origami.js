// Triángulos de papel. El último vértice gira sobre el canto de la base.
const faces = [
  ["812219", 134, 260, 236, 227, 299, 131],
  ["b22e1c", 236, 227, 299, 131, 283, 203],
  ["d5502e", 299, 131, 218, 185, 134, 260],
  ["f0ddbb", 299, 131, 256, 161, 264, 182],
  ["c6b698", 299, 131, 264, 182, 277, 185],
  ["891e13", 95, 125, 202, 252, 84, 252],
  ["bd3820", 95, 125, 148, 116, 202, 252],
  ["e15330", 148, 116, 214, 199, 202, 252],
  ["b62d18", 214, 199, 162, 234, 202, 252],
  ["f6deb7", 84, 252, 95, 125, 70, 144],
  ["c8aa89", 84, 252, 95, 125, 113, 175],
  ["731c13", 84, 252, 113, 175, 115, 252],
  ["a72a1a", 60, 257, 84, 236, 84, 256],
  ["de4929", 81, 257, 115, 235, 115, 257],
  ["6f1d16", 61, 109, 114, 89, 52, 32],
  ["d75230", 52, 32, 61, 109, 80, 89],
  ["9c2315", 71, 105, 138, 72, 145, 19],
  ["e8582f", 145, 19, 138, 72, 158, 105],
  ["cd361e", 17, 139, 71, 77, 151, 92],
  ["a62517", 17, 139, 151, 92, 99, 155],
  ["f7e5c6", 17, 139, 99, 155, 65, 122],
  ["ddc8a8", 99, 155, 65, 122, 151, 92],
  ["81190e", 99, 155, 151, 92, 129, 130],
  ["341813", 17, 139, 32, 136, 27, 144],
  ["341813", 54, 111, 72, 105, 65, 113],
];
function foxArt() {
  return `<svg class="origami" viewBox="0 0 320 300" aria-hidden="true">${faces.map(([c, x, y, u, v, a, b]) => `<polygon fill="#${c}" points="${x},${y} ${u},${v} ${a},${b}" stroke="#341a0a25" stroke-width=".7"/>`).join("")}</svg>`;
}
function fold(node, t) {
  const art = node.querySelector(".origami");
  if (!art || art.progress === t) return;
  art.progress = t;
  art.style.transform = `rotate(${(1 - t) * -16}deg) scale(${1.16 - t * 0.16})`;
  art.querySelectorAll("polygon").forEach((poly, i) => {
    const [, x, y, u, v, a, b] = faces[i],
      p = clamp((t - i * 0.018) / 0.55);
    if (poly.progress === p) return;
    poly.progress = p;
    const axis =
      ((a - x) * (u - x) + (b - y) * (v - y)) / ((u - x) ** 2 + (v - y) ** 2);
    const footX = x + axis * (u - x),
      footY = y + axis * (v - y);
    const s = -Math.cos(Math.PI * p);
    poly.setAttribute(
      "points",
      `${x},${y} ${u},${v} ${footX + s * (a - footX)},${footY + s * (b - footY)}`,
    );
    poly.style.opacity = clamp(p * 4);
  });
}
