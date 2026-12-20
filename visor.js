// Visualizador das páginas de fotos. Sem JavaScript, o clique abre o arquivo em outra guia.
const visor = document.getElementById("visor");
const fotos = [...document.querySelectorAll("main figure > a")];
const parte = c => visor.querySelector("." + c);
let atual = 0;

function mostra(i) {
  atual = (i + fotos.length) % fotos.length;
  const a = fotos[atual];
  // imagem nova a cada troca: a foto anterior não fica na tela com a legenda da seguinte
  const img = new Image();
  img.src = a.href;
  img.alt = a.querySelector("img").alt;
  parte("foto").replaceChildren(img);
  parte("legenda").innerHTML = a.parentElement.querySelector("figcaption").innerHTML;
  parte("conta").textContent = `${atual + 1} / ${fotos.length}`;
  parte("arquivo").href = a.href;
}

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
