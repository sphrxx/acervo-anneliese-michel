// Visualizador das fotos do site. Sem JavaScript, o clique abre o arquivo em outra guia.
const visor = document.getElementById("visor");
const fotos = [...document.querySelectorAll("main figure > a")];
const parte = c => visor.querySelector("." + c);
const area = parte("foto");
const dedos = new Map(); // mouse ou dedos encostados na foto
let atual = 0, zoom = 1, x = 0, y = 0;

function mostra(i) {
  atual = (i + fotos.length) % fotos.length;
  const a = fotos[atual];
  // imagem nova a cada troca: a foto anterior não fica na tela com a legenda da seguinte
  const img = new Image();
  img.src = a.href;
  img.draggable = false;
  img.alt = a.querySelector("img").alt;
  area.replaceChildren(img);
  area.style.cursor = "";
  zoom = 1;
  x = y = 0;
  dedos.clear();
  parte("legenda").innerHTML = a.parentElement.querySelector("figcaption").innerHTML;
  parte("conta").textContent = `${atual + 1} / ${fotos.length}`;
  parte("arquivo").href = a.href;
}

// Zoom de 1 a 8 vezes. O ponto (cx, cy) da tela fica parado; dx e dy arrastam a foto, sem passar da borda.
function amplia(fator, cx, cy, dx = 0, dy = 0) {
  const img = area.firstElementChild;
  const r = area.getBoundingClientRect();
  const novo = Math.min(8, Math.max(1, zoom * fator));
  const move = (pos, centro, delta, foto, espaco) => {
    const sobra = Math.max(0, (foto * novo - espaco) / 2);
    return Math.min(sobra, Math.max(-sobra, centro - (centro - pos) * novo / zoom + delta));
  };
  x = move(x, cx - r.left - r.width / 2, dx, img.offsetWidth, r.width);
  y = move(y, cy - r.top - r.height / 2, dy, img.offsetHeight, r.height);
  zoom = novo;
  img.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
  area.style.cursor = zoom > 1 ? "grab" : "";
}
// meio e distância entre os dois dedos; com um só, a distância é sempre 1 e o gesto apenas arrasta
function gesto() {
  const [a, b = a] = dedos.values();
  return [(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1];
}
area.addEventListener("wheel", e => {
  e.preventDefault();
  amplia(Math.exp(-e.deltaY / 400), e.clientX, e.clientY);
}, { passive: false });
area.addEventListener("pointerdown", e => {
  if (e.button) return;
  area.setPointerCapture(e.pointerId);
  dedos.set(e.pointerId, e);
});
area.addEventListener("pointermove", e => {
  if (!dedos.has(e.pointerId)) return;
  const [cx, cy, d] = gesto();
  dedos.set(e.pointerId, e);
  const [nx, ny, nd] = gesto();
  amplia(nd / d, cx, cy, nx - cx, ny - cy);
});
for (const fim of ["pointerup", "pointercancel"]) area.addEventListener(fim, e => dedos.delete(e.pointerId));
// celular girado com a foto ampliada: traz a foto de volta para dentro da área
addEventListener("resize", () => { if (visor.open) amplia(1, 0, 0); });

fotos.forEach((a, i) => a.addEventListener("click", e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  mostra(i);
  visor.showModal();
}));
parte("anterior").addEventListener("click", () => mostra(atual - 1));
parte("proxima").addEventListener("click", () => mostra(atual + 1));
document.addEventListener("keydown", e => {
  if (!visor.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowLeft") mostra(atual - 1);
  if (e.key === "ArrowRight") mostra(atual + 1);
});
