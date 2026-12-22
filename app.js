const $ = (s) => document.querySelector(s);
const examples = [
  [
    "Biologia",
    "As mitocôndrias produzem energia para a célula por meio da respiração celular. A energia liberada é armazenada em moléculas de ATP. Os ribossomos participam da síntese de proteínas. O núcleo contém a maior parte do DNA em células eucarióticas.",
  ],
  [
    "Direito",
    "A Constituição brasileira foi promulgada em 1988. A Constituição organiza o Estado e protege direitos fundamentais. O artigo quinto prevê a igualdade de todos perante a lei. A cidadania é um dos fundamentos da República.",
  ],
  [
    "Física",
    "A velocidade média relaciona o deslocamento ao intervalo de tempo. No movimento uniforme, a velocidade permanece constante. A aceleração média corresponde à variação de velocidade dividida pelo intervalo de tempo. A unidade de aceleração no sistema internacional é o metro por segundo ao quadrado.",
  ],
  [
    "História",
    "A Revolução Industrial começou na Inglaterra no século XVIII. A indústria têxtil foi uma das primeiras a incorporar máquinas. A máquina a vapor ampliou a capacidade de produção industrial. Muitas pessoas migraram para as cidades em busca de emprego nas fábricas.",
  ],
];
const quiz = [
  [
    "Qual organela produz a maior parte do ATP na respiração aeróbica?",
    "Ribossomo",
    "Mitocôndria",
    "Núcleo",
    2,
  ],
  [
    "Qual estrutura participa da síntese de proteínas?",
    "Ribossomo",
    "Lisossomo",
    "Centríolo",
    1,
  ],
  [
    "Onde fica a maior parte do DNA de uma célula eucariótica?",
    "No citoplasma",
    "No vacúolo",
    "No núcleo",
    3,
  ],
];
let index = 0,
  score = 0,
  answered = false;
function show() {
  answered = false;
  const q = quiz[index];
  $("#count").textContent = "Questão " + (index + 1) + " de 3";
  $("progress").value = index + 1;
  $("#score").textContent = score + " / 3 acertos";
  $("#question").textContent = q[0];
  $("#feedback").textContent = "Escolha uma alternativa";
  $("#next").firstChild.textContent = index === 2 ? "Reiniciar " : "Próxima ";
  $("#options").replaceChildren();
  q.slice(1, 4).forEach((option, i) => {
    const button = document.createElement("button");
    const letter = document.createElement("b");
    letter.textContent = "ABC"[i];
    button.append(letter, option);
    button.onclick = () => {
      if (answered) return;
      answered = true;
      const ok = i + 1 === q[4];
      if (ok) score++;
      else button.className = "wrong";
      $("#options").children[q[4] - 1].className = "right";
      $("#feedback").textContent = ok
        ? "Resposta correta!"
        : "Correta: " + q[q[4]];
      $("#score").textContent = score + " / 3 acertos";
      track("quiz_answer");
    };
    $("#options").append(button);
  });
}
$("#next").onclick = () => {
  if (!answered) {
    $("#feedback").textContent = "Responda para avançar";
    $("#options button").focus();
    return;
  }
  index = (index + 1) % 3;
  if (!index) score = 0;
  show();
  $("#options button").focus();
};
let pages = [];
const source = $("#source");
source.oninput = () => {
  pages = [];
  $("#notice").textContent = "Texto editado. Gere a revisão novamente.";
  $("#output").replaceChildren();
};
function analyze(text) {
  const freq = new Map();
  const sentences = [];
  for (const [page, body] of (pages.length ? pages : [text]).entries()) {
    for (const sentence of body.match(/[^.!?\n]+[.!?]?/gu) || []) {
      const words = (sentence.match(/\p{L}{4,}/gu) || []).filter(
        (w) =>
          ![
            "para",
            "como",
            "pela",
            "pelo",
            "essa",
            "esse",
            "mais",
            "entre",
            "sobre",
            "também",
            "cada",
            "meio",
            "onde",
            "quando",
            "foram",
            "esta",
            "este",
            "isso",
            "pode",
            "parte",
          ].includes(w.toLowerCase()),
      );
      if (!words.length || sentence.trim().length < 15) continue;
      words.forEach((w) =>
        freq.set(w.toLowerCase(), (freq.get(w.toLowerCase()) || 0) + 1),
      );
      sentences.push({ sentence: sentence.trim(), words, page: page + 1 });
    }
  }
  const weight = (w) => freq.get(w.toLowerCase());
  for (const s of sentences) {
    s.rank =
      s.words.reduce((n, w) => n + weight(w), 0) / Math.sqrt(s.words.length);
    s.words.sort((a, b) => weight(b) - weight(a) || b.length - a.length);
  }
  return sentences.sort((a, b) => b.rank - a.rank).slice(0, 3);
}
function generate() {
  const start = performance.now();
  const list = analyze(source.value);
  const ms = performance.now() - start;
  const out = $("#output");
  if (!list.length) {
    out.textContent =
      "Inclua uma frase com pelo menos 15 caracteres e uma palavra de quatro letras ou mais.";
    return;
  }
  out.innerHTML =
    '<h3>Complete a frase</h3><p id="prompt"></p><label for="answer">Palavra ausente</label><input id="answer" autocomplete="off"><button class="btn" id="verify">Conferir</button><p id="response"></p><details><summary>Resumo e fontes</summary></details><small></small>';
  let current = 0,
    checked = false;
  const answer = $("#answer");
  function fill() {
    const s = list[current];
    $("#prompt").textContent = s.sentence.replace(
      new RegExp("(?<!\\p{L})" + s.words[0] + "(?!\\p{L})", "giu"),
      "_____",
    );
    $("#response").textContent = "";
    answer.value = "";
    checked = false;
    $("#verify").textContent = "Conferir";
  }
  fill();
  answer.onkeydown = (e) => {
    if (e.key === "Enter") $("#verify").click();
  };
  $("#verify").onclick = () => {
    if (checked) {
      current = (current + 1) % list.length;
      fill();
      answer.focus();
      return;
    }
    const s = list[current];
    const ok = answer.value.trim().toLowerCase() === s.words[0].toLowerCase();
    $("#response").textContent =
      (ok ? "Acertou! " : "Resposta: " + s.words[0] + ". ") +
      (pages.length ? "Página " + s.page + " · " : "Fonte · ") +
      s.sentence;
    checked = true;
    $("#verify").textContent =
      current === list.length - 1 ? "Recomeçar" : "Próxima frase";
  };
  for (const s of list) {
    const p = document.createElement("p");
    p.textContent = (pages.length ? "Pág. " + s.page + " · " : "") + s.sentence;
    $("#output details").append(p);
  }
  $("#output small").textContent =
    "Análise local · " +
    (ms < 0.1 ? "< 0,1" : ms.toFixed(1).replace(".", ",")) +
    " ms · " +
    list.length +
    " exercício(s)";
}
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
choose("#samples", examples, (i) => {
  pages = [];
  source.value = examples[i][1];
  $("#notice").textContent = "Até 10 MB, 40 páginas e 30 mil caracteres.";
  generate();
});
const roles = [
  [
    "Estudantes",
    "Copiar definições da apostila de biologia.",
    "Praticar termos de biologia celular e conferir a frase original.",
  ],
  [
    "Concursos",
    "Reler todos os artigos de uma lei antes da prova.",
    "Testar a memória de termos constitucionais e voltar ao trecho para validar o contexto.",
  ],
  [
    "Professores",
    "Preparar uma lista de lacunas manualmente.",
    "Gerar um rascunho de exercícios de física e revisar cada questão antes da aula.",
  ],
];
choose("#roles", roles, (i) => {
  $("#case").innerHTML =
    "<b>Antes</b><p>" +
    roles[i][1] +
    "</p><b>Com a revisão local</b><p>" +
    roles[i][2] +
    '</p><a href="#play">Testar exemplo →</a>';
  $("#case a").onclick = () => $("#samples").children[i].click();
});
$("#generate").onclick = () => {
  generate();
  track("playground_generate");
  if (innerWidth < 881) $("#output").scrollIntoView();
};
$("#pdf").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  const notice = $("#notice");
  let pdf;
  try {
    $("#play article").inert = true;
    notice.textContent = "Extraindo texto…";
    if (file.size > 1e7) throw Error();
    const lib = await import("./vendor/pdf.min.mjs");
    lib.GlobalWorkerOptions.workerSrc = new URL(
      "./vendor/pdf.worker.min.mjs",
      import.meta.url,
    ).href;
    pdf = await lib.getDocument({
      data: await file.arrayBuffer(),
      isEvalSupported: false,
    }).promise;
    if (pdf.numPages > 40) throw Error();
    const extracted = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      extracted.push(content.items.map((x) => x.str).join(" "));
      if (extracted.join("\n").length > 30000) throw Error();
    }
    if (!extracted.join("").trim()) throw Error();
    pages = extracted;
    source.value = pages.join("\n");
    notice.textContent = pages.length + " página(s) · Processamento local";
    generate();
    track("pdf_import");
  } catch {
    notice.textContent =
      "Não foi possível importar. Use PDF sem senha com texto selecionável, até 10 MB, 40 páginas e 30 mil caracteres. O texto anterior foi mantido.";
  } finally {
    $("#play article").inert = false;
    pdf?.destroy();
  }
};
$("#volume").oninput = (e) =>
  ($("#cost").textContent = e.target.value + " revisões · R$ 0/mês");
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
function theme(dark) {
  document.documentElement.classList.toggle("night", dark);
  $("#theme").setAttribute("aria-pressed", dark);
}
theme(read("theme") === "night");
$("#theme").onclick = () => {
  theme(!document.documentElement.classList.contains("night"));
  save("theme", document.documentElement.className);
};
$("#menu").onclick = () =>
  $("#menu").setAttribute("aria-expanded", $("nav").classList.toggle("open"));
$("nav").onclick = () => {
  if ($("nav").classList.contains("open")) $("#menu").click();
};
function expand() {
  const d = document.getElementById(location.hash.slice(1));
  if (d?.tagName === "DETAILS") d.open = true;
}
window.onhashchange = expand;
expand();
const ga = "";
const dialog = $("dialog");
$("#cookies").textContent = ga
  ? "Autoriza o Google Analytics a medir interações, sem enviar o texto de estudo?"
  : "Medição desativada. Sua escolha ficará salva para o uso futuro de métricas do Google Analytics. Nenhum texto de estudo será coletado.";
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
