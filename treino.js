import {esc,icon,btn,shortDate,empty} from './ui.js';
import {heading,source} from './painel.js';
import {resumo} from './motor.js';

export const letras='ABCDE';
export function relogio(n){return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`}
export function treino(t,s,byId,books){
  const item=s.items[s.index],q=byId.get(item.id),filled=s.items.filter(i=>i.choice).length;
  const last=s.index===9;
  return `<div class="question-head"><div><small>${esc(t.subject)}</small><h1>${esc(t.title)}</h1></div>${btn('pause',icon('pause',16)+' Salvar e sair')}</div>
  <div class="testgrid"><article class="panel paper"><div class="line"><b>Questão ${s.index+1} <span class="light">/ 10</span></b>${source(q,books)}</div>
  <div class="text">${esc(q.stem)}</div>
  <div class="answers" role="group" aria-label="Escolha uma alternativa">${q.options.map((o,j)=>btn('choice',`<span class="letter">${letras[j]}</span><span>${esc(o)}</span>`,letras[j],'answer',`aria-pressed="${item.choice===letras[j]}"`)).join('')}</div>
  <div class="line flags">${btn('flag',icon('flag',17)+(item.flag?'Dúvida marcada':'Tenho dúvida'),'','plain',`aria-pressed="${item.flag}"`)}<small>Atalhos: A – E</small></div>
  <div class="line tnav">${btn('previous',icon('back',16)+' Anterior','','secondary',s.index===0?'disabled':'')}${btn(last&&filled===10?'finish':'next',(last?(filled===10?'Ver resultado':'Ir à pendente'):'Próxima')+icon('arrow',18),'','primary')}</div></article>
  <aside class="panel map"><div class="line"><h2>Respostas</h2><span class="clock">${icon('clock',16)} <time id="timer">${relogio(s.seconds)}</time></span></div>
  <div class="qmap">${s.items.map((it,j)=>btn('jump',j+1,j,`${it.choice?'selected':''} ${it.flag?'unsure':''}`,`aria-label="Questão ${j+1}${it.choice?', respondida':''}${it.flag?', com dúvida':''}" ${j===s.index?'aria-current="step"':''}`)).join('')}</div>
  <p class="muted">${filled} de 10 respondidas · ${s.items.filter(i=>i.flag).length} com dúvida</p>
  ${btn('finish','Concluir bateria','','secondary full',filled===10?'':'disabled')}
  <p class="help">O gabarito comentado aparece depois das dez respostas. Marque as dúvidas mesmo quando acertar por eliminação.</p></aside></div>`;
}
export function comentario(q,item,books){
  const ok=q.answer===item.choice;
  return `<div class="solution"><div class="references">${source(q,books,true)}</div><p class="text">${esc(q.stem)}</p>${q.options.map((o,j)=>`<div class="response ${letras[j]===q.answer?'right':letras[j]===item.choice?'wrong':''}"><strong>${letras[j]}</strong><span>${esc(o)} ${letras[j]===q.answer?'<b> · Gabarito</b>':''}${letras[j]===item.choice?'<b> · Sua resposta</b>':''}</span></div>`).join('')}<div class="explain"><b>${ok?'Você acertou':'Resposta correta: '+q.answer}</b><p>${esc(q.explanation)}</p></div></div>`;
}
const rate=g=>g.total?`${g.correct}/${g.total}`:'Sem itens';
export function resultado(t,s,qs,byId,books,lesson){
  const r=resumo(qs,s);
  const focus=s.items.map((i,j)=>i.flag||i.choice!==byId.get(i.id).answer?j+1:0).filter(Boolean);
  return heading('Resultado da bateria',`${esc(t.title)} · ${shortDate(s.finished)} · ${relogio(s.seconds)}`,btn('start',icon('errors')+' Nova bateria',t.id))+
  `<div class="summary">${[['Acertos',r.correct+'/10'],['Acertos FGV',rate(r.official)],['Acertos autorais',rate(r.author)],['Com dúvida',r.flagged]].map(([label,num])=>`<div class="panel"><small>${label}</small><strong>${num}</strong></div>`).join('')}</div>
  <section class="panel request"><div class="line"><h2>Planeje sua próxima aula</h2>${icon('lessons',25)}</div><p>${focus.length?`Foco sugerido: ${focus.length===1?'questão':'questões'} ${focus.join(', ')}. Inclui erros e dúvidas, mesmo nos acertos.`:'Você acertou tudo sem dúvida marcada. Escolha um ponto para aprofundar.'}</p>
    <label for="doubt">O que você entendeu menos?</label><textarea rows="3" id="doubt" maxlength="4000" placeholder="Qual conceito confundiu? Onde o raciocínio travou?">${esc(s.doubt)}</textarea>
    <div class="actions">${btn('diagnosis',icon('download')+' Exportar diagnóstico',s.id,'primary')}${lesson?btn('lesson','Abrir aula importada',s.id):btn('file','Importar aula')}</div>
    <p class="help">Envie o arquivo ao seu agente e peça uma aula no formato indicado nele. Depois importe o JSON recebido aqui. Nada sai do dispositivo automaticamente.</p></section>
  <section class="panel list corrections"><h2>Gabarito comentado</h2>${s.items.map((item,j)=>{
    const q=byId.get(item.id),ok=q.answer===item.choice;
    return `<details><summary><span class="mark ${ok?'right':'wrong'}">${icon(ok?'check':'close',16)}</span>Questão ${j+1} ${item.flag?icon('flag',16):''}<span class="grow"></span><small>Você: ${item.choice} · Correta: ${q.answer}</small>${icon('chevron',16)}</summary>${comentario(q,item,books)}</details>`
  }).join('')}</section>`;
}
export function erros(pend,byId,byTopic,books){
  const head=heading('Caderno de erros','Erros voltam após 24 h. Acertos com dúvida, após 48 h. Um acerto seguro retira a pendência.');
  if(!pend.length)return head+empty('check','Sem pendências','Conclua baterias para reunir aqui os erros e as dúvidas marcadas.','<a href="#questoes" class="primary">Ir para questões</a>');
  return head+`<section class="panel list corrections">${pend.map(p=>{
    const q=byId.get(p.id),t=byTopic.get(q.topic),due=p.due<=Date.now();
    return `<details><summary><span class="grow"><small>${esc(t.title)} · ${p.choice===q.answer?'Dúvida':'Erro'}</small><b>${esc(q.stem.slice(0,90))}…</b></span><small>${due?'Revisar hoje':shortDate(p.due)}</small>${icon('chevron')}</summary>${comentario(q,p,books)}${btn('start','Praticar assunto '+icon('arrow'),t.id,'primary')}</details>`
  }).join('')}</section>`;
}
export function aulas(s,byTopic,lessons){
  const head=heading('Minhas aulas','Exporte suas dificuldades e importe a aula preparada pelo agente.',btn('file',icon('upload')+' Importar aula'));
  const semBateria=lessons.filter(l=>!s.attempts.some(a=>a.id===l.tentativa)).map(l=>({id:l.tentativa,topic:l.tema}));
  const registros=[...s.attempts].reverse().concat(semBateria);
  if(!registros.length)return head+empty('lessons','Uma aula a partir dos seus erros','Após dez questões, conte o que ficou confuso e exporte o diagnóstico. O arquivo inclui as instruções de resposta para o agente.','<a href="#questoes" class="primary">Iniciar um treino</a>');
  return head+`<section class="panel list">${registros.map(a=>{
    const lesson=lessons.find(l=>l.tentativa===a.id),t=byTopic.get(a.topic);
    return `<div class="record"><div class="grow"><small>${a.finished?shortDate(a.finished)+' · ':''}${esc(t.subject)}</small><h3>${esc(lesson?.titulo||t.title)}</h3><small>${esc(lesson?.objetivo||a.doubt||'Indique sua dificuldade no resultado da bateria.')}</small></div>${lesson?btn('lesson','Estudar aula',a.id,'primary'):btn('result','Ver diagnóstico',a.id)}</div>`
  }).join('')}</section>`;
}
export function lessonView(a,t){
  return heading(esc(a.titulo),esc(t.title),'<a href="#aulas">Todas as aulas</a>')+`<article class="panel paper reading"><p>${esc(a.objetivo)}</p>${a.secoes.map(s=>`<h2>${esc(s.titulo)}</h2><p>${esc(s.texto)}</p>`).join('')}<h2>Para lembrar sem consulta</h2><ol>${a.pratica.map(p=>`<li>${typeof p==='string'?esc(p):`${esc(p.enunciado)}<details><summary>Certo ou errado? Ver gabarito</summary><div class="explain"><b>Gabarito: ${esc(p.gabarito)}</b><p>${esc(p.explicacao)}</p></div></details>`}</li>`).join('')}</ol>${btn('start','Praticar assunto '+icon('arrow'),t.id,'primary')}</article>`;
}
const prompts=[
  'Diferencie identificação, avaliação e tratamento de riscos cibernéticos. Explique como acompanhar o risco residual de um serviço crítico.',
  'Em uma interrupção de pagamentos, diferencie resposta a incidentes e continuidade. Relacione análise de impacto, RTO e RPO.',
  'Uma autarquia adota IA generativa. Discuta governança, proteção de dados institucionais e acompanhamento da efetividade dos controles.',
  'Explique como a responsabilidade pela proteção de dados se distribui entre contratante e provedor de nuvem. Indique quais evidências de gestão avaliar.',
  'Diferencie autenticação, autorização e revisão de acessos. Explique por que autenticação forte não assegura, sozinha, o menor privilégio.',
  'Relacione o ciclo de vida das chaves à responsabilidade institucional pela custódia e à governança de privilégios.',
  'Compare controles preventivos, detectivos e responsivos. Diferencie manter cópias de segurança de demonstrar a capacidade de recuperação.',
  'Discuta como os instrumentos de maturidade permitem identificar lacunas em segurança e privacidade. Proponha indicadores e explique suas limitações.'
];
export function escrita(s){
  const done=s.essays.filter(e=>e.done),draft=s.essays.find(e=>!e.done);
  const prompt=draft?.prompt||prompts[done.length%prompts.length];
  return heading('Discursivas','Uma sessão de escrita por ciclo. Na prova, são duas questões especializadas.')+`<section class="panel request"><span class="tag gold">Proposta autoral</span><h2 id="prompt">${esc(prompt)}</h2>
  <label for="essay">Resposta · até 30 linhas manuscritas na prova</label><textarea id="essay" rows="13" placeholder="Comece pela conclusão e fundamente cada ponto solicitado…">${esc(draft?.text||'')}</textarea><p class="help">O rascunho fica salvo enquanto você escreve. Revise precisão técnica, aderência ao comando e clareza antes de concluir. Não há nota automática.</p>${btn('written','Concluir sessão','','primary')}</section>`+(done.length?`<section class="panel list corrections"><h2>Textos concluídos</h2>${done.reverse().map(e=>`<details><summary>${shortDate(e.date)} · ${esc(e.prompt)}</summary><p class="text">${esc(e.text)}</p></details>`).join('')}</section>`:'');
}
export function arquivos(total,anterior){
  return heading('Importar e exportar','As alterações ficam só neste navegador e neste endereço. Faça backup antes de trocar de dispositivo.')+`<div class="panel list transfer">
    <section><h2>Atualização diária</h2><p>${total} questões comentadas. Importe um lote de questões ou uma aula em JSON. Itens oficiais são conferidos contra o gabarito cadastrado. O treino é liberado ao atingir dez itens no assunto.</p><div class="actions">${btn('file',icon('upload')+' Importar JSON','','primary')}${btn('template','Baixar modelo de lote')}</div></section>
    <section><h2>Progresso e conteúdo local</h2><p>O backup inclui histórico, rascunhos, aulas, dúvidas e lotes importados. Guarde-o em local privado. Restaurar substitui os dados atuais após confirmação.</p><div class="actions">${btn('backup',icon('download')+' Baixar backup')}${btn('file','Restaurar backup')}</div></section>
    ${anterior?`<section><h2>Arquivo do plano anterior</h2><p>Baterias no arquivo original: ${anterior.attempts.length}. Os treinos compatíveis seguem no histórico atual. As baterias que misturavam assuntos ou saíram do plano ficaram nesta cópia, sem afetar as notas dos novos assuntos.</p>${btn('anterior','Baixar dados anteriores')}</section>`:''}
    <section><h2>Como receber uma aula</h2><ol><li>Conclua uma bateria e escreva sua dúvida no resultado.</li><li>Exporte o diagnóstico e entregue ao agente. Ele contém erros, acertos inseguros e um modelo de resposta.</li><li>Salve a resposta em JSON, importe aqui e abra “Minhas aulas”.</li></ol>${btn('about','Sobre a plataforma e créditos','','plain')}</section></div>`;
}