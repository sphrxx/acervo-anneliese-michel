// Busca do site. Procura no INDICE (indice.js, feito pelo gerador) e mostra os trechos em busca.html.

// Sem acento e em minúsculas, com o mesmo comprimento do original: a posição achada vale nos dois.
const simples = s => s.replace(/[^\x00-\x7f]/g, c => c.normalize("NFD")[0]).toLowerCase();
const FORA = "[^\\p{L}\\p{N}]", INICIO = "(?<![\\p{L}\\p{N}])";

function busca(pedido) {
  const palavras = simples(pedido.normalize("NFC")).match(/[\p{L}\p{N}]+/gu) || [];
  if (!palavras.length) return { achados: [] };
  // palavra curta só vale no começo ("alt" não acha "salto"); as longas, também no meio, por causa das palavras compostas do alemão
  const parte = p => (p.length > 4 ? "" : INICIO) + p;
  const cada = palavras.map(p => new RegExp(parte(p), "u"));
  const inteiras = palavras.map(p => new RegExp(INICIO + p + "(?![\\p{L}\\p{N}])", "u"));
  const frase = new RegExp(parte(palavras.join(FORA + "+")), "u");
  const todas = new RegExp(palavras.map(parte).join("|"), "gu");
  const achados = [];
  for (const [pagina, arquivo, trechos] of INDICE) {
    trechos.forEach(([ancora, titulo, texto, herdado], i) => {
      const t = herdado ? "" : simples(titulo), x = simples(texto), tudo = t + "\n" + x;
      if (!cada.every(r => r.test(tudo))) return;
      const pontos = 8 * cada.every(r => r.test(t)) + 4 * frase.test(tudo) + 2 * inteiras.every(r => r.test(tudo)) + (i === 0);
      achados.push({ pagina, arquivo, ancora, titulo, texto, pontos, onde: frase.exec(x) || cada.map(r => r.exec(x)).find(Boolean) });
    });
  }
  return { todas, achados: achados.sort((a, b) => b.pontos - a.pontos) };
}

// Além da âncora, o link leva o trecho (#:~:text=): o navegador rola até a palavra e a destaca, mesmo onde não há âncora.
function endereco({ arquivo, ancora, titulo, texto, onde }) {
  const cod = s => encodeURIComponent(s.trim()).replace(/-/g, "%2D");
  if (!onde) return `${arquivo}#${ancora}:~:text=${cod(titulo)}`;
  let a = onde.index, b = a + onde[0].length;
  while (/[\p{L}\p{N}]/u.test(texto[a - 1] || "")) a--;
  while (/[\p{L}\p{N}]/u.test(texto[b] || "")) b++;
  // palavras vizinhas, para achar esta ocorrência e não outra igual na página
  const antes = cod(texto.slice(0, a).match(/(?:[^\s]+ ){0,3}[^\s]*$/)[0]);
  const depois = cod(texto.slice(b).match(/^[^\s]*(?: [^\s]+){0,3}/)[0]);
  const alvo = cod(texto.slice(a, b).split("\n")[0]);
  return `${arquivo}#${ancora}:~:text=${antes && antes + "-,"}${alvo}${depois && ",-" + depois}`;
}

function resumo(texto, onde) {
  const meio = onde ? onde.index : 0;
  let a = Math.max(0, meio - 90), b = Math.min(texto.length, meio + 190);
  if (a) a = texto.slice(0, meio).search(/\s/) < 0 ? 0 : a + texto.slice(a, meio + 1).search(/\s|$/);
  if (b < texto.length) b = Math.max(meio, texto.slice(0, b).search(/\s\S*$/));
  return (a ? "… " : "") + texto.slice(a, b).trim().replace(/\n/g, " ") + (b < texto.length ? " …" : "");
}

// Texto com as palavras procuradas em <mark>. Tudo entra como texto, nunca como HTML.
function marca(el, texto, todas) {
  let fim = 0;
  for (const m of simples(texto).matchAll(todas)) {
    const mark = document.createElement("mark");
    mark.textContent = texto.slice(m.index, m.index + m[0].length);
    el.append(texto.slice(fim, m.index), mark);
    fim = m.index + m[0].length;
  }
  el.append(texto.slice(fim));
  return el;
}

function cartao(achado, todas) {
  const novo = (tag, ...dentro) => { const e = document.createElement(tag); e.append(...dentro); return e; };
  const link = marca(novo("a"), achado.titulo, todas);
  link.href = endereco(achado);
  const lado = novo("div", novo("strong", achado.pagina));
  lado.className = "autor";
  const post = novo("article", lado, novo("div", novo("h2", link), marca(novo("p"), resumo(achado.texto, achado.onde), todas)));
  post.className = "post";
  return post;
}

if (typeof document !== "undefined") {
  const pedido = new URLSearchParams(location.search).get("q") || "";
  const id = i => document.getElementById(i);
  document.querySelector("#topo input").value = pedido;
  if (pedido.trim()) {
    const { todas, achados } = busca(pedido);
    const mostra = lista => id("achados").append(...lista.map(a => cartao(a, todas)));
    id("ajuda").hidden = true;
    id("total").hidden = !achados.length;
    id("nada").hidden = !!achados.length;
    id("total").querySelector("strong").textContent = achados.length;
    mostra(achados.slice(0, 40));
    id("mais").hidden = achados.length <= 40;
    id("mais").addEventListener("click", () => { id("mais").hidden = true; mostra(achados.slice(40)); });
  }
}
