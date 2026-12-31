import { validarAula, validarLote } from './curadoria.js?v=3';

export const chave = 'cadencia.bacen.2027.v2';
export const chaveAnterior = 'cadencia.bacen.2027.v1';
export const novo = () => ({tipo:'cadencia-v2', goal:30, night:false, acess:{texto:1,contraste:false,espaco:false,atalhos:true,recolhido:false}, extras:{temas:[],questoes:[]}, attempts:[], drafts:[], lessons:[], essays:[], anterior:null});

// Não atribuir nota de uma bateria antiga mista a um único subitem do edital.
// A cópia original inclui até rascunhos e lotes que não cabem na nova taxonomia.
function migrar(raw,base){
  const atual={...novo(),goal:raw.goal,night:raw.night,essays:raw.essays,anterior:raw};
  const ids=new Set(base.temas.map(t=>t.id));
  atual.extras.temas=raw.extras.temas.filter(t=>!ids.has(t.id)&&t.id!=='licitacoes');
  for(const t of atual.extras.temas)ids.add(t.id);
  const temas=new Map(base.questoes.map(q=>[q.id,q.topic]));
  for(const q of raw.extras.questoes){
    if(ids.has(q.topic)&&!temas.has(q.id)){
      atual.extras.questoes.push(q);
      temas.set(q.id,q.topic);
    }
  }
  for(const campo of ['attempts','drafts']){
    for(const a of raw[campo]){
      if(a.topic==='licitacoes')continue;
      const topic=temas.get(a.items[0]?.id);
      if(topic&&a.items.every(item=>temas.get(item.id)===topic)){
        atual[campo].push({...a,topic});
      }
    }
  }
  const ativas=new Set(atual.attempts.map(a=>a.id));
  atual.lessons=raw.lessons.filter(l=>ativas.has(l.tentativa));
  return atual;
}
// Preferência ausente ou inválida volta ao padrão, sem bloquear o progresso salvo.
function preferencias(raw){
  const acess=novo().acess;
  if([1,1.15,1.3].includes(raw?.texto))acess.texto=raw.texto;
  for(const k of ['contraste','espaco','atalhos','recolhido'])if(typeof raw?.[k]==='boolean')acess[k]=raw[k];
  return acess;
}
export function restaurar(raw, base) {
  const exigir=(ok)=>{if(!ok) throw new Error('Backup inválido ou incompatível com esta versão do acervo.');};
  if(raw?.tipo==='cadencia-v1')raw=migrar(raw,base);
  exigir(raw?.tipo==='cadencia-v2' && [10,20,30,40,50,60,90].includes(raw.goal) && typeof raw.night==='boolean');
  exigir(raw.anterior===null || (raw.anterior?.tipo==='cadencia-v1' && Array.isArray(raw.anterior.attempts)));
  exigir([raw.attempts,raw.drafts,raw.lessons,raw.essays].every(Array.isArray));
  const extras=validarLote({...raw.extras,tipo:'lote-v1'}, base);
  const topics=new Set([...base.temas,...extras.temas].map(t=>t.id));
  const byID=new Map([...base.questoes,...extras.questoes].map(q=>[q.id,q.topic]));
  const ids=new Set();
  const data=v=>typeof v==='string' && Number.isFinite(Date.parse(v));
  const sessao=(s,final)=>{
    exigir(s && typeof s.id==='string' && s.id && !ids.has(s.id) && topics.has(s.topic)); ids.add(s.id);
    exigir(Array.isArray(s.items) && s.items.length===10 && typeof s.doubt==='string' && Number.isFinite(s.seconds) && s.seconds>=0);
    exigir(Number.isInteger(s.index) && s.index>=0 && s.index<10 && data(s.started) && (final?data(s.finished):s.finished===undefined));
    const used=new Set();
    const items=s.items.map(i=>{
      exigir(i && byID.get(i.id)===s.topic && !used.has(i.id) && typeof i.flag==='boolean' && typeof i.choice==='string' && (/^[A-E]$/.test(i.choice)||(!final&&!i.choice)));
      used.add(i.id);return {id:i.id,choice:i.choice,flag:i.flag,cut:/^[A-E]{1,5}$/.test(i.cut)?i.cut:''};
    });
    return {id:s.id,topic:s.topic,doubt:s.doubt,finished:s.finished,started:s.started,seconds:s.seconds,index:s.index,items};
  };
  const attempts=raw.attempts.map(s=>sessao(s,true)), drafts=raw.drafts.map(s=>sessao(s,false));
  exigir(new Set(drafts.map(s=>s.topic)).size===drafts.length);
  const lessons=raw.lessons.map(a=>validarAula(a,attempts));
  exigir(new Set(lessons.map(a=>a.tentativa)).size===lessons.length);
  const essays=raw.essays.map(e=>{
    exigir(e && data(e.date) && typeof e.text==='string' && typeof e.prompt==='string' && typeof e.done==='boolean');
    return {date:e.date,text:e.text,prompt:e.prompt,done:e.done};
  });
  return {tipo:raw.tipo,goal:raw.goal,night:raw.night,acess:preferencias(raw.acess),extras,attempts,drafts,lessons,essays,anterior:raw.anterior};
}

export function ciclo(blocos,temas,attempts,essays) {
  const byId=new Map(temas.map(t=>[t.id,t.block]));
  const realizados=new Map(),vezes=new Map();
  for (const a of attempts) {
    const code=byId.get(a.topic);
    if(!realizados.has(code))realizados.set(code,[]);
    realizados.get(code).push(a.topic);
    vezes.set(a.topic,(vezes.get(a.topic)||0)+1);
  }
  const choices=new Map(blocos.map(b=>[b.id,temas.filter(t=>t.block===b.id)]));
  const written=essays.filter(e=>e.done).length;
  const order=['E5','G1','E2','E3','G2','E4','E6','G4','E8','E1','G3','E7'];
  const used=new Map();
  for(let round=1;;round++) {
    const list=[];
    for(const code of order) {
      if(!blocos.find(b=>b.id===code).cycles.includes((round-1)%10+1)) continue;
      const n=used.get(code)||0; used.set(code,n+1);
      const concluido=realizados.get(code)?.[n];
      const opcoes=choices.get(code);
      const t=concluido?opcoes.find(o=>o.id===concluido):opcoes.reduce((a,b)=>
        (vezes.get(a.id)||0)<=(vezes.get(b.id)||0)?a:b);
      list.push({...t,done:Boolean(concluido)});
    }
    list.push({title:'Discursiva especializada',subject:'Treino de escrita',block:'ESCRITA',done:written>=round});
    if(list.some(t=>!t.done))return {round,list};
  }
}