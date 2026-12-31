import {esc,icon,btn,link,day,shortDate,badge,empty} from './ui.js?v=5';
import {resumo} from './motor.js';

export const nav={inicio:['today','Visão geral'],questoes:['quiz','Questões'],erros:['errors','Caderno de erros'],aulas:['lessons','Minhas aulas'],dados:['graph','Desempenho'],acervo:['archive','Provas FGV'],escrita:['pen','Discursivas'],arquivos:['import','Importar e exportar']};
const pad=n=>String(n).padStart(2,'0');
export const official=q=>!q.id.startsWith('AUT-');
export function numbers(qs,id) {
  const arr=qs.filter(q=>q.topic===id);
  const fgv=Math.min(10,arr.filter(official).length);
  const aut=Math.min(10-fgv,arr.length-fgv);
  return {fgv,aut,total:arr.length,desc:[fgv&&`${fgv} FGV`,aut&&`${aut} ${aut===1?'autoral':'autorais'}`].filter(Boolean).join(' + ')};
}
export function source(q,books,detail=false){
  if(!official(q))return '<span class="tag gold">Autoral</span>';
  const b=books.find(b=>b.id===q.id.slice(0,6)),n=Number(q.id.slice(-3));
  const label=`FGV · ${esc(b.name.split(' — ')[0])} · ${b.id.slice(0,4)} · Q${n}`;
  return detail?`${link(b.url+'#page='+b.pages[n-1],label)} ${link(b.guide,'Gabarito definitivo')}`:`<span class="tag">${label}</span>`;
}
export function sidebar(page,pend,recolhido){
  const now=new Date(), left=Math.round((Date.UTC(2027,3,11)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);
  const item=k=>`<a class="navitem" href="#${k}" title="${nav[k][1]}" ${page===k?'aria-current="page"':''}>${icon(nav[k][0])}${nav[k][1]}${k==='erros'&&pend?`<small>${pend}</small>`:''}</a>`;
  return `<div class="railhead"><a href="#inicio" class="brand"><img src="./assets/cadencia.svg" width="37" height="37" alt="">Cadência</a>${btn('rail',icon('chevron',18),'','rail',`aria-label="Menu lateral" title="Minimizar ou expandir o menu" aria-expanded="${!recolhido}"`)}</div>
    <nav aria-label="Navegação principal"><p>Estudo</p>${['inicio','questoes','erros','escrita','aulas','dados'].map(item).join('')}<p>Biblioteca</p>${item('acervo')}${item('arquivos')}</nav>
    <div class="bottom"><div class="countdown"><div>${icon('building',18)} BACEN 2027</div><strong>${left>0?`${left} ${left===1?'dia':'dias'}`:left===0?'Hoje':'Prova realizada'}</strong><span>${left>0?'até a prova · ':''}11 abr 2027</span></div>${btn('about',icon('lock',15)+' Dados neste navegador','','quiet','title="Dados neste navegador"')}</div>`;
}
export function topbar(page,night){
  return `${btn('menu',icon('menu',22),'','square menu','aria-label="Abrir navegação"')}<div class="brandmobile"><img src="./assets/cadencia.svg" alt="" width="27">Cadência</div><div class="exam">${icon('building')}<b>Banco Central do Brasil</b><span>/</span> Auditor · Segurança Cibernética</div><div class="toolbar">${btn('access',icon('access',21),'','square','aria-label="Acessibilidade" aria-haspopup="dialog"')}${btn('night',icon(night?'sun':'moon',20),'','square',`aria-label="Ativar modo ${night?'claro':'escuro'}"`)}<a href="#dados" class="profile" aria-label="Meu desempenho">${icon('graph',18)}</a></div>`;
}
export function acessibilidade(a){
  const check=(name,label,info)=>`<label><input type="checkbox" name="${name}" ${a[name]?'checked':''}><span>${label}<small>${info}</small></span></label>`;
  return `<div class="access"><fieldset><legend>Tamanho do texto</legend>${[[1,'Padrão'],[1.15,'Grande'],[1.3,'Muito grande']].map(([v,label])=>`<label><input type="radio" name="texto" value="${v}" ${a.texto===v?'checked':''}>${label}</label>`).join('')}</fieldset>
  ${check('contraste','Alto contraste','Textos e bordas mais fortes, no modo claro e no escuro.')}
  ${check('espaco','Mais espaço no texto','Aumenta a distância entre linhas, letras e palavras.')}
  ${check('atalhos','Atalhos de teclado nas questões','A a E escolhe a alternativa. Shift com a letra corta.')}</div>`;
}
export const heading=(name,sub='',action='')=>`<div class="head"><div><h1>${name}</h1>${sub?`<p>${sub}</p>`:''}</div>${action}</div>`;
const ring=(percent,value,caption)=>`<div class="ring"><svg width="152" height="152" viewBox="0 0 152 152" aria-hidden="true"><circle cx="76" cy="76" r="65"/><circle cx="76" cy="76" r="65" pathLength="100" stroke-dasharray="${Math.min(100,percent)} 100"/></svg><div><strong>${value}</strong><small>${caption}</small></div></div>`;
function row(t,s,qs,cycle=false){
  const w=t.block==='ESCRITA', draft=s.drafts.find(a=>a.topic===t.id),num=numbers(qs,t.id);
  const status=t.done?'Concluído':w?'30 linhas':draft?`${draft.items.filter(i=>i.choice).length}/10 feitas`:cycle?'10 questões':num.desc||'Sem questões';
  const detail=cycle?t.subject:t.block==='EXTRA'?'Fundamento · fora do ciclo':`${t.block} · ${t.ref||`${num.total} no banco`}`;
  return `<button class="topic ${t.done?'done':''}" data-do="${w?'writing':'start'}" data-id="${esc(t.id||'')}" data-scope="${esc(t.scope||'')}" ${!w&&num.total<10?'disabled':''}>
    ${w?`<span class="badge">${icon('pen')}</span>`:badge(t.block)}<span class="grow"><small>${esc(detail)}</small><b>${esc(t.title)}</b></span>
    <span class="status">${num.total<10&&!w?`${num.total}/10 disponíveis`:status}</span><span class="go">${icon(t.done?'check':draft?'play':'chevron',17)}</span></button>`;
}
function daily(s){
  const d=new Date(),today=day(d),weekStart=new Date(d);weekStart.setDate(d.getDate()-(d.getDay()+6)%7);
  const counts=new Map();
  for(const a of s.attempts){const k=day(new Date(a.finished));counts.set(k,(counts.get(k)||0)+a.items.length)}
  const n=counts.get(today)||0;
  const strip=[...'STQQSSD'].map((label,i)=>{const dt=new Date(weekStart);dt.setDate(dt.getDate()+i);const k=day(dt),q=counts.get(k)||0;return `<div class="${today===k?'current':''} ${q?'studied':''}" title="${dt.toLocaleDateString('pt-BR')}: ${q} respostas"><small>${label}</small><span>${q?icon('check',14):dt.getDate()}</span></div>`}).join('');
  return `<section class="panel daily"><div class="line"><h2>Meta diária</h2>${btn('goal',icon('pen',16),'','square','aria-label="Editar meta diária"')}</div>
    ${ring(n/s.goal*100,`${n}<em> / ${s.goal}</em>`,'questões')}
    <p>${n>=s.goal?'Meta de hoje alcançada!':`${Math.ceil((s.goal-n)/10)} ${s.goal-n===10?'bateria restante':'baterias restantes'}`}</p>
    <div class="week" aria-label="Dias de estudo nesta semana">${strip}</div></section>`;
}
export function home(s,qs,topics,plan,pend){
  const now=new Date();const date=now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  const count=plan.list.filter(t=>t.done).length;
  const draft=s.drafts.find(a=>topics.find(t=>t.id===a.topic)?.block!=='EXTRA');
  const next=draft?topics.find(t=>t.id===draft.topic):plan.list.find(t=>!t.done);
  const w=next.block==='ESCRITA';const n=numbers(qs,next.id);
  const qty=draft?draft.items.filter(it=>it.choice).length:0;
  const list=plan.list.filter(t=>!t.done && (!draft?t!==next:t.id!==next.id));
  return `${heading('Visão geral','',`<span class="date">${icon('bank',17)} ${esc(date[0].toUpperCase()+date.slice(1))}</span>`)}
  <div class="homegrid"><div class="leftcol"><section class="cover"><div class="facade"></div><div class="orbit"></div><div class="cover-content">
  <div class="kicker"><span class="live"></span> ${draft?'Em andamento':w?'Treino de escrita':'Próxima bateria'}</div>
  <h2>${esc(next.title)}</h2><p>${esc(next.subject)}</p><div class="details">${icon(w?'pen':'layers',16)} ${w?'Até 30 linhas':draft?`${qty} de 10 respondidas`:`10 questões <span>·</span> ${n.desc}`}</div>
  ${btn(w?'writing':'start',(draft?'Continuar bateria':w?'Abrir discursiva':'Iniciar bateria')+icon('arrow',19),next.id||'','primary')}</div></section>
  <section class="panel schedule"><div class="line"><h2>Seu ciclo <span class="light">${pad(plan.round)}</span></h2>${btn('cycle',`${count} de 10 blocos ${icon('chevron',15)}`,'','plain')}</div>
  <div class="ticks">${plan.list.map(t=>`<i class="${t.done?'filled':t.id===next.id?'now':''}"></i>`).join('')}</div>
  ${list.slice(0,4).map(t=>row(t,s,qs,true)).join('')||'<p class="muted">Última etapa deste ciclo. Termine para iniciar o próximo.</p>'}
  ${btn('cycle','Ver ciclo completo '+icon('arrow',16),'','plain more')}</section></div>
  <div class="rightcol">${daily(s)}<section class="panel quick"><h2>Revisão</h2><a href="#erros"><span class="badge orange">${icon('errors')}</span><span class="grow"><b>${pend.length} ${pend.length===1?'pendência':'pendências'}</b><small>${pend.filter(i=>i.due<=Date.now()).length} para refazer hoje</small></span>${icon('chevron',17)}</a><a href="#aulas"><span class="badge violet">${icon('lessons')}</span><span class="grow"><b>Minhas aulas</b><small>${s.lessons.length} ${s.lessons.length===1?'aula importada':'aulas importadas'}</small></span>${icon('chevron',17)}</a></section></div></div>`;
}
export const cycleRows=(plan,s,qs)=>plan.list.map(t=>row(t,s,qs,true)).join('');
export function practice(s,qs,topics){
  const groups=new Map();
  for(const t of topics){
    if(!groups.has(t.subject))groups.set(t.subject,[]);
    groups.get(t.subject).push(t);
  }
  const vistos=new Set(s.attempts.map(a=>a.topic)), oficiais=topics.filter(t=>t.ref);
  const feitos=ts=>ts.filter(t=>vistos.has(t.id)).length;
  return heading('Questões',`${feitos(oficiais)} de ${oficiais.length} assuntos do edital praticados · 10 questões por bateria`,btn('file',icon('upload')+' Novo lote'))+
    `<div class="filters"><label class="search">${icon('search')}<input id="filter" type="search" aria-label="Pesquisar assunto" placeholder="Busque um assunto, sigla ou item do edital"></label><select aria-label="Filtrar por matéria" id="discipline"><option value="">Todas as matérias</option>${[...groups.keys()].map(k=>`<option>${esc(k)}</option>`).join('')}</select></div>
    <div class="syllabus">${[...groups].map(([name,ts])=>`<details class="panel group" data-group="${esc(name)}">
      <summary>${badge(ts[0].block)}<b class="grow">${esc(name)}</b><small>${feitos(ts)}/${ts.length} praticados</small>${icon('chevron',17)}</summary>
      ${ts.map(t=>row({...t,done:vistos.has(t.id)},s,qs)).join('')}</details>`).join('')}</div><p id="noMatch" class="muted" hidden>Nenhum assunto encontrado. Tente outro filtro.</p>`;
}
export function archive(books,qs){
  const total=books.reduce((v,b)=>v+b.total,0);
  return heading('Provas FGV',`${books.length} cadernos · ${total.toLocaleString('pt-BR')} questões catalogadas. As baterias incluem apenas itens comentados.`)+
    `<label class="search">${icon('search')}<input type="search" id="filter" aria-label="Filtrar cadernos" placeholder="Pesquisar por ano, órgão ou cargo"></label><section class="panel archives">${books.map(b=>`<article class="record"><div class="grow"><small>${b.id} · ${b.date} · ${b.total} questões</small><h3>${esc(b.name)}</h3><small>${b.key?`${b.key.split('X').length-1} anuladas · ${qs.filter(q=>q.id.startsWith(b.id+'-')).length} comentadas`:'Aguardando gabarito definitivo'}</small></div><div class="actions">${link(b.url,'Prova')}${b.key?btn('key','Gabarito',b.id):link(b.source,'Banca')}</div></article>`).join('')}</section><p id="noMatch" hidden>Não encontramos esse caderno.</p>`;
}
export function filter(main){
  const normal=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const text=normal(main.querySelector('#filter').value.trim()),subject=main.querySelector('#discipline')?.value;
  let any=false;
  for(const r of main.querySelectorAll('.topic,.record')){
    const group=r.closest('.group')?.dataset.group||'';
    r.hidden=!normal(`${group} ${r.textContent} ${r.dataset.scope||''} ${r.dataset.id||''}`).includes(text)||Boolean(subject&&group!==subject);
    if(!r.hidden)any=true;
  }
  for(const g of main.querySelectorAll('.group')){
    g.hidden=!g.querySelector('.topic:not([hidden])');
    g.open=!g.hidden&&Boolean(text||subject);
  }
  main.querySelector('#noMatch').hidden=any;
}
export function stats(s,qs,topics){
  const head=heading('Desempenho','Somente baterias concluídas. As tentativas de revisão entram no histórico.');
  if(!s.attempts.length)return head+empty('graph','Ainda sem resultados','Conclua uma bateria para acompanhar sua precisão por origem e por assunto.','<a class="primary" href="#questoes">Escolher assunto</a>');
  const all=resumo(qs,{items:s.attempts.flatMap(a=>a.items)});
  const rate=(g)=>g.total?`${Math.round(100*g.correct/g.total)}%`:'—';
  return head+`<div class="summary">${[['Questões respondidas',all.correct+all.wrong],['Acertos FGV',rate(all.official)],['Acertos autorais',rate(all.author)],['Com dúvida',all.flagged]].map(([k,v])=>`<div class="panel"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div><section class="panel list"><h2>Histórico de baterias</h2>${[...s.attempts].reverse().map(a=>`<button class="topic" data-do="result" data-id="${esc(a.id)}"><span class="grow"><small>${shortDate(a.finished)} · ${Math.floor(a.seconds/60)} min ${a.seconds%60} s</small><b>${esc(topics.find(t=>t.id===a.topic).title)}</b></span><strong>${resumo(qs,a).correct}/10</strong>${icon('chevron')}</button>`).join('')}</section>`;
}