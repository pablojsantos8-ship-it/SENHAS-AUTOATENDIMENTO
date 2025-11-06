let fila = [];
let historico = [];
let contadorSenhas = { normal: 0, preferencial: 0, virtual: 0 };
let atendimentosFeitos = 0;
let tempoTotalAtendimento = 0;
let ultimaChamada = Date.now();
let preferenciaisDesdeUltimoNormal = 0;

// Atualizar relógio em tempo real
setInterval(() => {
  const now = new Date();
  document.getElementById("clock").textContent = now.toLocaleTimeString();
}, 1000);

// Função para gerar senhas
function gerarSenha(tipo) {
  contadorSenhas[tipo]++;
  const numero = contadorSenhas[tipo];
  const senha = `${tipo[0].toUpperCase()}${numero.toString().padStart(3, "0")}`;
  const obj = { tipo, senha, hora: new Date().toLocaleTimeString() };
  fila.push(obj);
  atualizarFila();
  alert(`Senha gerada: ${senha}`);
}

// Atualizar lista da fila
function atualizarFila() {
  const ul = document.getElementById("fila");
  ul.innerHTML = "";
  fila.forEach((item, index) => {
    const li = document.createElement("li");
    li.textContent = `${index + 1}º - ${item.senha} (${item.tipo}) - ${item.hora}`;
    ul.appendChild(li);
  });
}

// Lógica de atendimento (3 preferenciais para 1 normal)
function chamarProximo() {
  if (fila.length === 0) {
    alert("Nenhuma senha na fila!");
    return;
  }

  let indexProximo = -1;
  for (let i = 0; i < fila.length; i++) {
    if (fila[i].tipo === "preferencial" && preferenciaisDesdeUltimoNormal < 3) {
      indexProximo = i;
      preferenciaisDesdeUltimoNormal++;
      break;
    }
  }

  if (indexProximo === -1) {
    for (let i = 0; i < fila.length; i++) {
      if (fila[i].tipo === "normal") {
        indexProximo = i;
        preferenciaisDesdeUltimoNormal = 0;
        break;
      }
    }
  }

  // Caso ainda não tenha preferenciais ou normais, chama virtual
  if (indexProximo === -1) {
    indexProximo = 0;
  }

  const proximo = fila.splice(indexProximo, 1)[0];
  document.getElementById("atual").textContent = `Atendendo: ${proximo.senha} (${proximo.tipo})`;

  // Calcular TMA
  const tempo = (Date.now() - ultimaChamada) / 1000;
  if (atendimentosFeitos > 0) tempoTotalAtendimento += tempo;
  atendimentosFeitos++;
  ultimaChamada = Date.now();
  atualizarTMA();

  // Histórico de últimas senhas
  historico.unshift(proximo);
  if (historico.length > 5) historico.pop();
  atualizarHistorico();
  atualizarFila();
}

// Atualiza o histórico de últimas senhas
function atualizarHistorico() {
  const ul = document.getElementById("ultimas");
  ul.innerHTML = "";
  historico.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.senha} - ${item.tipo} - ${item.hora}`;
    ul.appendChild(li);
  });
}

// Atualiza o TMA (Tempo Médio de Atendimento)
function atualizarTMA() {
  const tma = atendimentosFeitos > 1 ? (tempoTotalAtendimento / (atendimentosFeitos - 1)).toFixed(1) : 0;
  document.getElementById("tma").textContent = `${tma}s`;
}
