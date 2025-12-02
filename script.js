// script.js — versão final com telas finais corrigidas

let perguntas = [];
let perguntasSelecionadas = [];
let perguntaAtual = 0;
let alternativaSelecionada = null;
let pontos = 0;
let answeredCount = 0;
let pulosRestantes = 1;
let cartasRestantes = 1;
let consultaRestante = 1;

let bloqueado = false;

// Timer da consulta
let timerConsultaAtivo = false;
let timerConsultaInterval = null;
let timerConsultaElemento = null;

// ---------------------
// Carrega JSON
// ---------------------
async function carregarPerguntas() {
  try {
    const resposta = await fetch("perguntas.json");
    perguntas = await resposta.json();
    mostrarTelaInicial();
  } catch (e) {
    alert("Erro ao carregar perguntas.json");
  }
}

// ---------------------
// Tela inicial
// ---------------------
function mostrarTelaInicial() {
  document.body.innerHTML = `
    <div style="background:black; width:100%; height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; color:white;">
      <h1 id="tituloNotao" style="font-size:64px; font-weight:900;">Show de Notão</h1>
      <button id="btnIniciar" style="margin-top:30px; padding:12px 24px; font-size:24px;">Iniciar</button>
    </div>
  `;

  setInterval(() => {
    const t = document.getElementById("tituloNotao");
    if (t) t.style.visibility = t.style.visibility === "hidden" ? "visible" : "hidden";
  }, 500);

  document.getElementById("btnIniciar").addEventListener("click", iniciarJogo);
}

// ---------------------
// Inicia jogo
// ---------------------
function iniciarJogo() {
  document.body.innerHTML = `
    <div id="container">
      <div id="painelInfo"></div>
      <div id="perguntaTexto" style="font-size:24px;"></div>
      <div id="alternativas"></div>

      <div style="margin-top:16px;">
        <button id="puloBtn">Pular</button>
        <button id="cartasBtn">Cartas</button>
        <button id="consultaBtn">Consulta</button>
        <button id="confirmarBtn" disabled>Confirmar</button>
        <button id="pararBtn">Parar</button>
      </div>
    </div>
  `;

  perguntasSelecionadas = [...perguntas].sort(() => Math.random() - 0.5).slice(0, 7);
  perguntaAtual = 0;
  alternativaSelecionada = null;
  pontos = 0;
  answeredCount = 0;
  pulosRestantes = 1;
  cartasRestantes = 1;
  consultaRestante = 1;
  bloqueado = false;

  atualizarPainel();
  renderizarPergunta();
}

// ---------------------
// Painel topo
// ---------------------
function atualizarPainel() {
  const prox = Math.min(answeredCount + 1, 6);
  document.getElementById("painelInfo").innerText =
    `Pontuação: ${pontos.toFixed(1)}   |   Pergunta ${prox}/6`;
}

// ---------------------
// Renderiza pergunta
// ---------------------
function renderizarPergunta() {
  const p = perguntasSelecionadas[perguntaAtual];

  document.getElementById("perguntaTexto").innerText = p.q;
  const altDiv = document.getElementById("alternativas");
  altDiv.innerHTML = "";

  alternativaSelecionada = null;
  document.getElementById("confirmarBtn").disabled = true;

  p.a.forEach((t, i) => {
    const d = document.createElement("div");
    d.className = "alternativa";
    d.dataset.index = i;
    d.innerText = `${String.fromCharCode(65 + i)}) ${t}`;
    d.style.margin = "8px 0";
    d.style.padding = "8px";
    d.style.border = "1px solid #555";
    d.style.cursor = "pointer";
    d.addEventListener("click", selecionarAlternativa);
    altDiv.appendChild(d);
  });

  atualizarPainel();
}

function selecionarAlternativa() {
  if (bloqueado) return;

  document.querySelectorAll(".alternativa")
    .forEach(a => a.classList.remove("selecionada"));

  this.classList.add("selecionada");
  alternativaSelecionada = Number(this.dataset.index);
  document.getElementById("confirmarBtn").disabled = false;
}

// ---------------------
// Timer consulta
// ---------------------
function bloquearTimerConsulta() {
  timerConsultaAtivo = false;
  if (timerConsultaInterval) clearInterval(timerConsultaInterval);
  if (timerConsultaElemento) timerConsultaElemento.remove();
  timerConsultaInterval = null;
  timerConsultaElemento = null;
}

function iniciarTimerConsulta(sec) {
  bloquearTimerConsulta();

  timerConsultaAtivo = true;
  let tempo = sec;

  timerConsultaElemento = document.createElement("div");
  timerConsultaElemento.style.position = "fixed";
  timerConsultaElemento.style.top = "10px";
  timerConsultaElemento.style.right = "10px";
  timerConsultaElemento.style.background = "black";
  timerConsultaElemento.style.color = "white";
  timerConsultaElemento.style.padding = "8px 12px";
  timerConsultaElemento.style.fontSize = "20px";
  timerConsultaElemento.style.border = "2px solid white";
  timerConsultaElemento.style.borderRadius = "8px";
  document.body.appendChild(timerConsultaElemento);

  function tick() {
    timerConsultaElemento.innerText = `Consulta: ${tempo}s`;
    tempo--;
    if (tempo < 0) bloquearTimerConsulta();
  }

  tick();
  timerConsultaInterval = setInterval(() => {
    if (!timerConsultaAtivo) return;
    tick();
  }, 1000);
}

// ---------------------
// Fade entre perguntas
// ---------------------
function fadeNext(callback) {
  bloquearTimerConsulta();
  bloqueado = true;

  const o = document.createElement("div");
  o.style.position = "fixed";
  o.style.top = "0";
  o.style.left = "0";
  o.style.width = "100%";
  o.style.height = "100%";
  o.style.background = "rgba(0,0,0,0.85)";
  o.style.color = "white";
  o.style.display = "flex";
  o.style.alignItems = "center";
  o.style.justifyContent = "center";
  o.style.fontSize = "40px";
  o.innerText = "Próxima pergunta...";
  document.body.appendChild(o);

  setTimeout(() => {
    o.remove();
    bloqueado = false;
    callback();
  }, 2000);
}

// ---------------------
// CONFIRMAR resposta
// ---------------------
document.addEventListener("click", e => {
  if (e.target.id !== "confirmarBtn") return;

  if (alternativaSelecionada === null || bloqueado) return;
  bloqueado = true;

  const p = perguntasSelecionadas[perguntaAtual];
  const correta = p.c;

  const alternativas = document.querySelectorAll(".alternativa");
  alternativas.forEach(a => {
    const idx = Number(a.dataset.index);
    if (idx === correta) a.style.background = "green";
    if (idx === alternativaSelecionada && idx !== correta) a.style.background = "red";
  });

  bloquearTimerConsulta();

  setTimeout(() => {
    answeredCount++;

    if (alternativaSelecionada === correta) {
      pontos += answeredCount === 6 ? 0.5 : 0.1;

      if (answeredCount === 5) {
        mostrarTelaContinuarParar();
        return;
      }

      fadeNext(() => {
        perguntaAtual++;
        if (answeredCount >= 6) return mostrarTelaVitoria();
        renderizarPergunta();
      });

    } else {
      mostrarTelaPerdeu();
    }

  }, 2000);
});

// ---------------------
// Tela continuar/parar
// ---------------------
function mostrarTelaContinuarParar() {
  const o = document.createElement("div");
  o.style = `
    position:fixed; top:0; left:0; width:100%; height:100%;
    background:rgba(0,0,0,0.9);
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    color:white; font-size:28px; z-index:9999;
  `;
  o.innerHTML = `
    <h2 style="font-size:48px;">Última Pergunta</h2>
    <p>Deseja continuar ou parar?</p>
    <div style="margin-top:20px;">
      <button id="contBtn" style="font-size:24px; margin-right:20px;">Continuar</button>
      <button id="stopBtn" style="font-size:24px;">Parar</button>
    </div>
  `;

  document.body.appendChild(o);

  document.getElementById("contBtn").onclick = () => {
    o.remove();
    perguntaAtual++;
    renderizarPergunta();
  };

  document.getElementById("stopBtn").onclick = () => {
    o.remove();
    mostrarTelaParou();
  };
}

// ---------------------
// TELA: Perdeu tudo
// ---------------------
function mostrarTelaPerdeu() {
  document.body.innerHTML = `
    <div style="background:black; width:100%; height:100vh;
      display:flex; justify-content:center; align-items:center;">
      <h1 style="color:red; font-size:70px; -webkit-text-stroke:3px white;">
        Perdeu tudo
      </h1>
    </div>
  `;
}

// ---------------------
// TELA FINAL – PAROU
// ---------------------
function mostrarTelaParou() {
  document.body.innerHTML = `
    <div style="background:black; width:100%; height:100vh;
      display:flex; flex-direction:column; justify-content:center; align-items:center;
      color:white; font-size:32px;">
      
      <h1 style="font-size:60px;">Você parou!</h1>
      <p style="margin-top:20px;">Sua pontuação final foi:</p>
      <h2 style="font-size:70px; margin-top:10px;">${pontos.toFixed(1)}</h2>
    </div>
  `;
}

// ---------------------
// TELA FINAL – VITÓRIA
// ---------------------
function mostrarTelaVitoria() {
  document.body.innerHTML = `
    <div style="background:black; width:100%; height:100vh;
      display:flex; flex-direction:column; justify-content:center; align-items:center;
      color:white;">

      <h1 id="notaoText" style="font-size:80px; font-weight:900;">NOTÃO!!!</h1>
      <p style="font-size:28px; margin-top:40px;">Parabéns, você ganhou um ponto na média!</p>
    </div>
  `;

  // efeito de cores piscando
  const el = document.getElementById("notaoText");
  const cores = ["red", "yellow", "cyan", "lime", "orange", "magenta"];
  setInterval(() => {
    el.style.color = cores[Math.floor(Math.random() * cores.length)];
  }, 200);
}

// ---------------------
carregarPerguntas();
