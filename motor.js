const DIA = 86_400_000;
const TAMANHO = 10;

function autoral(id) {
  return id.startsWith('AUT-');
}

function gabarito(questoes, tema) {
  const respostas = new Map();
  for (const { id, topic, answer } of questoes) {
    if (tema === undefined || topic === tema) respostas.set(id, answer);
  }
  return respostas;
}

function ultimas(respostas, historico) {
  const vistas = new Map();
  for (let i = historico.length - 1; i >= 0 && vistas.size < respostas.size; i--) {
    const tentativa = historico[i];
    const fim = Date.parse(tentativa.finished);
    for (const { id, choice, flag } of tentativa.items) {
      if (vistas.has(id) || !respostas.has(id)) continue;
      const dias = choice !== respostas.get(id) ? 1 : flag ? 2 : Infinity;
      vistas.set(id, { choice, flag, due: fim + dias * DIA, attempt: tentativa.id, ordem: i });
    }
  }
  return vistas;
}

export function selecionar(questoes, tema, historico, agora = Date.now()) {
  const respostas = gabarito(questoes, tema);
  if (respostas.size < TAMANHO) return [];
  const vistas = ultimas(respostas, historico);
  const ids = [...respostas.keys()];
  ids.sort((a, b) => {
    const origem = autoral(a) - autoral(b);
    if (origem) return origem;
    const x = vistas.get(a);
    const y = vistas.get(b);
    const vencidaX = x?.due <= agora;
    const vencidaY = y?.due <= agora;
    if (vencidaX !== vencidaY) return vencidaX ? -1 : 1;
    if (vencidaX) return x.due - y.due;
    return (x?.ordem ?? -1) - (y?.ordem ?? -1);
  });
  ids.length = TAMANHO;
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

export function revisar(questoes, historico, agora = Date.now()) {
  const pendentes = [];
  for (const [id, { choice, flag, due, attempt }] of ultimas(gabarito(questoes), historico)) {
    if (due !== Infinity) pendentes.push({ id, choice, flag, due, attempt });
  }
  // A ordem cronológica já coloca todos os vencidos antes dos futuros para qualquer agora.
  return pendentes.sort((a, b) => a.due - b.due);
}

export function resumo(questoes, tentativa) {
  const respostas = gabarito(questoes);
  const resultado = {
    correct: 0, wrong: 0, flagged: 0,
    official: { total: 0, correct: 0 },
    author: { total: 0, correct: 0 },
  };
  for (const { id, choice, flag } of tentativa.items) {
    if (!respostas.has(id)) continue;
    const grupo = autoral(id) ? resultado.author : resultado.official;
    grupo.total++;
    if (flag) resultado.flagged++;
    if (choice === respostas.get(id)) {
      resultado.correct++;
      grupo.correct++;
    } else {
      resultado.wrong++;
    }
  }
  return resultado;
}
