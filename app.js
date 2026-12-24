const $ = (s) => document.querySelector(s);
function choose(container, items, action) {
  const buttons = items.map(([title], i) => {
    const b = document.createElement("button");
    b.textContent = title;
    b.onclick = () => {
      buttons.forEach((x) => x.setAttribute("aria-pressed", x === b));
      action(i);
    };
    $(container).append(b);
    return b;
  });
  buttons[0].click();
}
const cases = [
  [
    "Vendas",
    "Preparar o relatório semanal de vendas",
    /vend|loja|receita|pedido/,
    "Consolidar pedidos",
    "Comparar a receita",
    "Redigir o relatório",
    "Reunir planilhas e calcular variações à mão.",
  ],
  [
    "Produto",
    "Organizar o feedback dos clientes",
    /produto|feedback|cliente/,
    "Agrupar comentários",
    "Priorizar problemas",
    "Propor melhorias",
    "Ler cada comentário e organizar pedidos repetidos.",
  ],
  [
    "Conteúdo",
    "Planejar uma campanha de lançamento",
    /campanha|post|conteúdo|marketing/,
    "Pesquisar referências",
    "Definir o público",
    "Criar o calendário",
    "Alternar entre pesquisas, pautas e calendário.",
  ],
  [
    "Engenharia",
    "Preparar as notas da nova versão",
    /código|versão|engenharia|software/,
    "Listar mudanças",
    "Verificar impactos",
    "Escrever as notas",
    "Ler alterações e separar correções de novidades.",
  ],
];
const general = [
  "Geral",
  "",
  null,
  "Identificar fontes",
  "Organizar prioridades",
  "Escrever uma proposta",
];
function agents(box, item, editable = false) {
  box.replaceChildren();
  ["Pesquisa", "Análise", "Redação"].forEach((role, i) => {
    const line = document.createElement(editable ? "label" : "div");
    line.className = "agent";
    line.innerHTML =
      '<img src="agent' +
      [1, 0, 2][i] +
      '.webp" alt=""><div><b>' +
      role +
      "</b><br>" +
      item[i + 3] +
      "</div>" +
      (editable ? '<input type="checkbox" checked>' : "");
    box.append(line);
  });
}
let slide = 0;
function show() {
  const item = cases[slide];
  $("#goal").textContent = item[1];
  agents($("#agents"), item);
  $("#step").textContent = slide + 1 + " / " + cases.length;
}
$("#next").onclick = () => {
  slide = (slide + 1) % cases.length;
  show();
};
$("#previous").onclick = () => {
  slide = (slide + cases.length - 1) % cases.length;
  show();
};
const source = $("#source");
function generate(item) {
  if (!source.value.trim()) {
    $("#output").textContent = "Descreva um objetivo para começar.";
    return;
  }
  $("#output").innerHTML =
    '<h3>Equipe sugerida</h3><p></p><div id="members"></div><button class="btn">Confirmar equipe</button><p id="confirm"></p>';
  $("#output p").textContent = source.value;
  agents($("#members"), item, true);
  $("#members").onchange = () => ($("#confirm").textContent = "");
  $("#output button").onclick = () => {
    const n = $("#members").querySelectorAll(":checked").length;
    $("#confirm").textContent = n
      ? "Simulação pronta com " +
        n +
        (n === 1 ? " agente." : " agentes.") +
        " Nenhuma tarefa foi executada."
      : "Escolha pelo menos um agente.";
  };
}
choose("#samples", cases, (i) => {
  source.value = cases[i][1];
  generate(cases[i]);
  slide = i;
  show();
});
source.oninput = () => {
  $("#output").textContent =
    "Selecione “Sugerir equipe” para atualizar a proposta.";
  $("#samples")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", "false"));
};
$("#generate").onclick = () => {
  generate(cases.find((x) => x[2].test(source.value.toLowerCase())) || general);
  track("team_preview");
  if (innerWidth < 881) $(".simulator").scrollIntoView();
};
choose("#roles", cases, (i) => {
  const item = cases[i];
  $("#case").innerHTML =
    "<b>Antes</b><p>" +
    item[6] +
    "</p><b>Com a Nubi</b><p>" +
    item.slice(3, 6).join(" → ") +
    '</p><a href="#play">Montar essa equipe →</a>';
  $("#case a").onclick = () => $("#samples").children[i].click();
});
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("code").textContent);
    $("#copy").textContent = "Copiado";
    track("copy_code");
  } catch {
    $("#copy").textContent = "Selecione e copie o código";
  }
};
$("#ping").onclick = async () => {
  const start = performance.now();
  try {
    const r = await fetch("mark.svg", {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    $("#result").textContent =
      "HTTP " +
      r.status +
      " · " +
      Math.round(performance.now() - start) +
      " ms · " +
      new Date().toLocaleTimeString("pt-BR");
  } catch {
    $("#result").textContent = "Sem resposta. Verifique sua conexão.";
  }
};
function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
function expand() {
  const d = document.getElementById(location.hash.slice(1));
  if (d?.tagName === "DETAILS") d.open = true;
}
window.onhashchange = expand;
expand();
const ga = "";
const dialog = $("dialog");
$("#cookies").textContent = ga
  ? "Autoriza o Google Analytics a medir interações, sem enviar o texto da tarefa?"
  : "Medição desativada. Sua escolha ficará salva para o uso futuro de métricas do Google Analytics. Nenhum texto da tarefa será coletado.";
$("#prefs").onclick = () => dialog.showModal();
dialog.onclose = () => {
  const consent = dialog.returnValue === "yes" ? "yes" : "no";
  save("metrics", consent);
  if (ga) location.reload();
};
if (ga && !read("metrics")) dialog.showModal();
if (ga && read("metrics") === "yes") {
  window.dataLayer = [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", ga, { allow_google_signals: false });
  const tag = document.createElement("script");
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + ga;
  document.head.append(tag);
}
function track(name) {
  window.gtag?.("event", name);
}
$("main").addEventListener("click", (e) => {
  if (e.target.closest("#samples button")) track("playground_example");
});
document
  .querySelectorAll('a[href="#precos"]')
  .forEach((a) => (a.onclick = () => track("pricing_click")));
show();
document.querySelectorAll(".sat").forEach(
  (link) =>
    (link.onclick = () => {
      $("#agents").dataset.focus = link.dataset.role;
    }),
);
export { cases };
const pause = $("#motion");
function setPaused(value) {
  document.documentElement.classList.toggle("paused", value);
  pause.setAttribute("aria-pressed", String(value));
  pause.textContent = value ? "Retomar animações" : "Pausar animações";
  window.dispatchEvent(new Event("motionchange"));
}
setPaused(read("paused") === "true");
pause.onclick = () => {
  const next = !document.documentElement.classList.contains("paused");
  save("paused", String(next));
  setPaused(next);
};
