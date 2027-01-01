import {validarLote,validarAula,diagnostico} from './curadoria.js?v=3';
import {selecionar,revisar} from './motor.js';
import {chave,chaveAnterior,novo,restaurar,ciclo} from './estado.js?v=5';
import {esc,btn,icon,day,download,link} from './ui.js?v=5';
import {nav,sidebar,topbar,acessibilidade,home,cycleRows,practice,archive,stats,filter} from './painel.js?v=5';
import {treino,resultado,aulas,lessonView,erros,escrita,arquivos,relogio} from './treino.js?v=5';

const $=s=>document.querySelector(s);
const main=$('main'),dialog=$('dialog'),upload=$('#upload');
let base,publicadas,state,qs,topics,byId,byTopic,active,result,interval,notice,accept;
const iso=()=>new Date().toISOString();
function indexed(){
  qs=base.questoes.concat(state.extras.questoes);topics=base.temas.concat(state.extras.temas);
  byId=new Map(qs.map(q=>[q.id,q]));byTopic=new Map(topics.map(t=>[t.id,t]));
}
function notify(msg){
  clearTimeout(notice);$('#notice').textContent=msg;
  notice=setTimeout(()=>$('#notice').textContent='',5500);
}
function save(next=state){
  try {localStorage.setItem(chave,JSON.stringify(next));}
  catch {throw new Error('Não foi possível salvar neste navegador. Libere armazenamento ou permita dados locais e faça backup.');}
  state=next;
}
function modal(title,body,callback){
  accept=callback;
  dialog.innerHTML=`<div class="line"><h2 id="dlgTitle">${esc(title)}</h2>${btn('close',icon('close'),'','square','aria-label="Fechar"')}</div>${body}`;
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function confirmAction(title,text,callback,label='Confirmar'){
  modal(title,`<p>${esc(text)}</p><div class="actions">${btn('accept',label,'','primary')}${btn('close','Cancelar')}</div>`,callback);
}
function aparencia(){Object.assign(document.body.dataset,{night:state.night,...state.acess})}
function plan(){
  const totals=new Map();
  for(const q of qs)totals.set(q.topic,(totals.get(q.topic)||0)+1);
  return ciclo(base.blocos,topics.filter(t=>totals.get(t.id)>=10),state.attempts,state.essays);
}
function navigate(hash){
  if(location.hash==='#'+hash)render();else location.hash=hash;
}
function render(){
  clearInterval(interval);active=null;result=null;dialog.close();menu(false);
  const [route,identifier]=location.hash.slice(1).split('/');
  const pending=revisar(qs,state.attempts),books=base.cadernos;
  let page=Object.hasOwn(nav,route)?route:'inicio';
  // Aulas do repositório. Uma aula importada para a mesma bateria tem precedência.
  const lessons=state.lessons.concat(publicadas.filter(p=>!state.lessons.some(l=>l.tentativa===p.tentativa)));
  const views={inicio:()=>home(state,qs,topics,plan(),pending),questoes:()=>practice(state,qs,topics),dados:()=>stats(state,qs,topics),acervo:()=>archive(books,qs),erros:()=>erros(pending,byId,byTopic,books),aulas:()=>aulas(state,byTopic,lessons),arquivos:()=>arquivos(qs.length,state.anterior),escrita:()=>escrita(state)};
  const draft=state.drafts.find(s=>s.id===identifier);
  const attempt=state.attempts.find(s=>s.id===identifier);
  const aula=lessons.find(l=>l.tentativa===identifier);
  let content;
  if(route==='treino'&&draft){
    page='questoes';active=draft;
    content=treino(byTopic.get(active.topic),active,byId,books);
    interval=setInterval(()=>{
      if(!document.hidden && !dialog.open){active.seconds++;$('#timer').textContent=relogio(active.seconds);}
    },1000);
  }else if(route==='aula'&&aula){page='aulas';content=lessonView(aula,byTopic.get(attempt?.topic??aula.tema));}
  else if((route==='resultado'||route==='treino')&&attempt){
    page='dados'; result=attempt;
    content=resultado(byTopic.get(attempt.topic),attempt,qs,byId,books,aula);
  }else content=views[page]();
  document.title=active?`${byTopic.get(active.topic).title} · Cadência`:`${nav[page][1]} · Cadência`;
  aparencia();document.body.dataset.treino=Boolean(active);
  $('#sidebar').innerHTML=sidebar(page,pending.length,state.acess.recolhido);$('#header').innerHTML=topbar(page,state.night);
  main.innerHTML=content;
  main.focus({preventScroll:true});window.scrollTo(0,0);
}
function start(topic){
  const draft=state.drafts.find(a=>a.topic===topic);
  if(draft)return navigate('treino/'+draft.id);
  const ids=selecionar(qs,topic,state.attempts);
  if(!ids.length)return notify('Este assunto ainda não tem dez questões.');
  const a={id:crypto.randomUUID(),index:0,topic,started:iso(),seconds:0,doubt:'',items:ids.map(id=>({id,choice:'',flag:false,cut:''}))};
  save({...state,drafts:[...state.drafts,a]});navigate('treino/'+a.id);
}
function choose(letter){
  const it=active.items[active.index];it.choice=it.choice===letter?'':letter;it.cut=it.cut.replace(letter,'');marcar(it);
}
function cut(letter){
  const it=active.items[active.index];
  it.cut=it.cut.includes(letter)?it.cut.replace(letter,''):it.cut+letter;
  if(it.cut.includes(it.choice))it.choice='';
  marcar(it);
}
function marcar(it){
  save();
  for(const el of document.querySelectorAll('.answer'))el.setAttribute('aria-pressed',el.dataset.id===it.choice);
  for(const el of document.querySelectorAll('.cut'))el.setAttribute('aria-pressed',it.cut.includes(el.dataset.id));
  updateNav();
}
function updateNav(){
  // Preserve scroll position and keyboard focus on long questions.
  const tmp=document.createElement('template');tmp.innerHTML=treino(byTopic.get(active.topic),active,byId,base.cadernos);
  for(const sel of ['.map','.tnav'])$(sel).replaceWith(tmp.content.querySelector(sel));
}
function finish(){
  if(active.items.some(i=>!i.choice))return notify('Responda às 10 questões antes de concluir.');
  const done={...active,finished:iso()};
  save({...state,drafts:state.drafts.filter(a=>a!==active),attempts:[...state.attempts,done]});
  navigate('resultado/'+done.id);
}
function go(n){active.index=n;save();render()}
function menu(open){
  document.body.classList.toggle('show-menu',open);$('#shade').hidden=!open;
  if(open)$('#sidebar a').focus();
}
function agencyFile(obj){
  if(obj.tipo==='cadencia-v1'||obj.tipo==='cadencia-v2'){
    const next=restaurar(obj,base);
    return confirmAction('Restaurar o backup?',`Baterias: ${next.attempts.length}. Aulas: ${next.lessons.length}. Questões importadas: ${next.extras.questoes.length}. Seus dados locais serão substituídos.`,()=>{save(next);indexed();navigate('inicio');notify('Backup restaurado.');},'Restaurar');
  }
  if(obj.tipo==='aula-v1'){
    const lesson=validarAula(obj,state.attempts);
    const add=()=>{
      save({...state,lessons:[...state.lessons.filter(l=>l.tentativa!==lesson.tentativa),lesson]});navigate('aula/'+lesson.tentativa);
    };
    if(state.lessons.some(l=>l.tentativa===lesson.tentativa))return confirmAction('Substituir a aula?',lesson.titulo,add,'Substituir');
    return add();
  }
  const batch=validarLote(obj,{temas:topics,questoes:qs,cadernos:base.cadernos});
  if(!batch.questoes.length)throw new Error('Inclua pelo menos uma questão no lote.');
  save({...state,extras:{temas:state.extras.temas.concat(batch.temas),questoes:state.extras.questoes.concat(batch.questoes)}});
  indexed();navigate('questoes');notify(`Questões adicionadas: ${batch.questoes.length}.`);
}
function button(b){
  const {do:action,id}=b.dataset;
  if(action==='menu')return menu($('#shade').hidden);
  if(action==='close')return dialog.close();
  if(action==='accept'){dialog.close();return accept()}
  if(dialog.open && !['goalset'].includes(action))dialog.close();
  switch(action){
    case 'night':save({...state,night:!state.night});aparencia();$('#header').innerHTML=topbar(null,state.night);$('[data-do=night]').focus();break;
    case 'rail':{
      const recolhido=!state.acess.recolhido;
      save({...state,acess:{...state.acess,recolhido}});aparencia();b.setAttribute('aria-expanded',!recolhido);break;
    }
    case 'access':modal('Acessibilidade',acessibilidade(state.acess));break;
    case 'goal':modal('Meta diária',`<p>Quantas questões você quer resolver por dia?</p><div class="actions">${[10,20,30,40,50,60,90].map(n=>btn('goalset',n,n,n===state.goal?'primary':'secondary')).join('')}</div>`);break;
    case 'goalset':save({...state,goal:Number(id)});render();break;
    case 'cycle':modal('Ciclo '+plan().round,`<p>Seis baterias específicas, três gerais e uma discursiva. Vale qualquer assunto da disciplina indicada. A fila avança quando você termina as dez etapas.</p>${cycleRows(plan(),state,qs)}`);break;
    case 'start':start(id);break;
    case 'writing':navigate('escrita');break;
    case 'written':{
      const draft=state.essays.find(e=>!e.done);
      if(!draft?.text.trim())return notify('Escreva sua resposta antes de concluir.');
      draft.done=true;draft.date=iso();save();render();notify('Texto salvo no histórico de discursivas.');break;
    }
    case 'pause':save();navigate('inicio');break;
    case 'choice':choose(id);break;
    case 'cut':cut(id);break;
    case 'previous':go(Math.max(0,active.index-1));break;
    case 'next':go(active.index===9?active.items.findIndex(i=>!i.choice):active.index+1);break;
    case 'jump':go(Number(id));break;
    case 'flag':{
      const it=active.items[active.index];it.flag=!it.flag;save();b.setAttribute('aria-pressed',it.flag);b.innerHTML=icon('flag',17)+(it.flag?'Dúvida marcada':'Tenho dúvida');updateNav();break;
    }
    case 'finish':finish();break;
    case 'result':navigate('resultado/'+id);break;
    case 'lesson':navigate('aula/'+id);break;
    case 'diagnosis':download(`diagnostico-${result.topic}-${id.slice(0,8)}.json`,diagnostico(result,byTopic.get(result.topic),qs));break;
    case 'backup':download(`cadencia-${day(new Date())}.json`,state);break;
    case 'anterior':download('cadencia-versao-anterior.json',state.anterior);break;
    case 'template':download('modelo-lote.json',{tipo:'lote-v1',temas:[],questoes:[{id:'',topic:'',stem:'',options:['','','','',''],answer:'',explanation:''}],instrucoes:['Preencha os campos. Para criar um assunto, acrescente a temas: {id,subject,title,block}. Use G1–G4, E1–E8 ou EXTRA para o bloco.','Use AAAA-A-Q001 para a questão oficial do caderno cadastrado ou AUT-assunto-01 para uma autoral. Escolha uma das letras ABCDE. Não importe anuladas.','Informe o texto de apoio, as cinco alternativas sem as letras e um comentário próprio. Não use HTML.'],assuntosDisponiveis:topics,cadernosDisponiveis:base.cadernos.filter(c=>c.key).map(c=>({id:c.id,name:c.name}))});break;
    case 'file':upload.click();break;
    case 'key':{
      const c=base.cadernos.find(c=>c.id===id);
      modal(`Gabarito · ${c.id}`,`<p>${esc(c.name)}</p><div class="actions">${link(c.guide,'Definitivo FGV')}${link(c.url,'Caderno')}</div><p class="help">Escolha um número para abrir a página da questão no PDF. X indica anulação. A grade não atribui nota.</p><div class="keygrid">${[...c.key].map((v,j)=>`<a href="${esc(c.url)}#page=${c.pages[j]}" target="_blank" rel="noopener noreferrer"><small>${j+1}</small><b>${v}</b></a>`).join('')}</div>`);break;
    }
    case 'about':modal('Cadência',`<p>Estudo independente para Auditor do Banco Central do Brasil, perfil 4. Sem vínculo com o BC ou a FGV.</p><p>As respostas ficam neste navegador. Para transferi-las, baixe um backup. As questões autorais são indicadas separadamente. Os comentários são de estudo, não da banca.</p><p>${link('https://conhecimento.fgv.br/concursos/bcb26/auditor','Concurso oficial')} · ${link('https://conhecimento.fgv.br/sites/default/files/concursos/edital-auditor_bcn-2026.pdf','Edital')}</p><p class="help">Foto da sede: Banco Central do Brasil (2010), recortada e tonalizada. ${link('https://commons.wikimedia.org/wiki/File:Edif%C3%ADcio_%22Sede%22_do_Banco_Central_do_Brasil_em_Bras%C3%ADlia.jpg','Wikimedia Commons')} · ${link('https://creativecommons.org/licenses/by/2.0/','CC BY 2.0')}. Tipografia Manrope, ${link('./assets/Manrope-OFL.txt','SIL OFL')}.</p>`);break;
  }
}
function failure(err){modal('Não foi possível concluir',`<p>${esc(err.message)}</p>${btn('close','Entendi')}`)}
async function init(){
  const res=await fetch('./dados.json?v=2');if(!res.ok)throw new Error(`Base indisponível (${res.status})`);
  base=await res.json();
  publicadas=await fetch('./aulas.json').then(r=>r.ok?r.json():[]).catch(()=>[]);
  const raw=localStorage.getItem(chave)??localStorage.getItem(chaveAnterior);
  if(raw){
    try {state=restaurar(JSON.parse(raw),base)}
    catch(err){main.innerHTML=`<h1>Seu progresso foi preservado</h1><p>${esc(err.message)}</p><p>Baixe uma cópia antes de recomeçar neste navegador.</p><button id="recover" class="primary">Salvar cópia e reiniciar</button>`;
      $('#recover').onclick=()=>{download('cadencia-recuperar.json',raw);if(confirm('Recomeçar o plano neste navegador?')){save(novo());location.reload()}};return;}
  }else state=novo();
  indexed();render();
  window.addEventListener('hashchange',render);
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-do]');
    if(b){try{button(b)}catch(err){failure(err)}}
    // O roteador trataria #principal como tela desconhecida e abriria o início.
    if(e.target.closest('.skip')){e.preventDefault();main.focus()}
    if(e.target.closest('a'))menu(false);
  });
  document.addEventListener('input',e=>{
    const {id,value,name,type,checked}=e.target;
    if(id==='filter'||id==='discipline')return filter(main);
    if(Object.hasOwn(state.acess,name)){state.acess[name]=type==='checkbox'?checked:Number(value);aparencia()}
    else if(id==='doubt')result.doubt=value;
    else if(id==='essay'){
      let draft=state.essays.find(e=>!e.done);
      if(!draft){draft={prompt:$('#prompt').textContent,date:iso(),done:false};state.essays.push(draft)}
      draft.text=value;
    }else return;
    try{save()}catch(err){notify(err.message)}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')menu(false);
    if(!active||e.altKey||e.ctrlKey||e.metaKey||dialog.open||e.repeat)return;
    if(state.acess.atalhos&&/^[a-e]$/i.test(e.key))try{(e.shiftKey?cut:choose)(e.key.toUpperCase())}catch(err){failure(err)}
  });
  upload.addEventListener('change',async()=>{
    const file=upload.files[0]; if(!file)return;upload.value='';
    try {agencyFile(JSON.parse(await file.text()))}catch(err){failure(err instanceof SyntaxError?new Error('O arquivo não é um JSON válido. Use o modelo de lote, uma aula ou um backup.'):err)}
  });
  window.addEventListener('storage',e=>{if(e.key===chave)location.reload()});
}
init().catch(err=>{main.innerHTML=`<h1>Não foi possível abrir o plano</h1><p>${esc(err.message)}</p><p>Use um servidor HTTP com o armazenamento local habilitado.</p>`});