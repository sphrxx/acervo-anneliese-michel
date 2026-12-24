// Tocador dos áudios guardados no acervo. Sem JavaScript, fica o controle do próprio navegador.
const sons = [...document.querySelectorAll(".tocador audio")];

function relogio(s) {
  const [h, m, seg] = [s / 3600, s / 60 % 60, s % 60].map(Math.floor);
  const dois = n => String(n).padStart(2, "0");
  return h ? `${h}:${dois(m)}:${dois(seg)}` : `${m}:${dois(seg)}`;
}
function enche(barra, valor) {
  barra.value = valor;
  barra.style.setProperty("--cheio", barra.value / barra.max * 100 + "%");
}

for (const som of sons) {
  const parte = c => som.parentElement.querySelector("." + c);
  const toca = parte("toca"), posicao = parte("posicao"), mudo = parte("mudo"), volume = parte("volume");
  const mostra = nosso => { som.controls = !nosso; parte("controles").hidden = !nosso; };
  const anda = () => {
    enche(posicao, som.currentTime);
    parte("agora").textContent = relogio(som.currentTime);
    posicao.setAttribute("aria-valuetext", relogio(som.currentTime));
  };

  toca.addEventListener("click", () => som.paused ? som.play().catch(() => {}) : som.pause());
  som.addEventListener("play", () => {
    toca.setAttribute("aria-pressed", true);
    for (const outro of sons) if (outro !== som) outro.pause();
  });
  som.addEventListener("pause", () => toca.setAttribute("aria-pressed", false));
  som.addEventListener("error", () => mostra(false)); // o controle do navegador mostra que o arquivo falhou

  som.addEventListener("timeupdate", anda);
  posicao.addEventListener("input", () => { som.currentTime = posicao.value; anda(); });

  // o volume vale para todas as gravações: quem abaixou uma não leva susto na seguinte
  mudo.addEventListener("click", () => {
    const calar = !som.muted;
    for (const s of sons) s.muted = calar;
  });
  volume.addEventListener("input", () => {
    for (const s of sons) { s.muted = false; s.volume = volume.value; }
  });
  som.addEventListener("volumechange", () => {
    mudo.setAttribute("aria-pressed", som.muted);
    enche(volume, som.muted ? 0 : som.volume);
  });

  anda();
  enche(volume, som.volume);
  mostra(true);
}
