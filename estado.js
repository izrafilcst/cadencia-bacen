import { validarAula, validarLote } from './curadoria.js';

export const chave = 'cadencia.bacen.2027.v1';
export const novo = () => ({tipo:'cadencia-v1', goal:30, night:false, extras:{temas:[],questoes:[]}, attempts:[], drafts:[], lessons:[], essays:[]});
export function restaurar(raw, base) {
  const exigir=(ok)=>{if(!ok) throw new Error('Backup inválido ou incompatível com esta versão do acervo.');};
  exigir(raw?.tipo==='cadencia-v1' && [10,20,30,40,50,60,90].includes(raw.goal) && typeof raw.night==='boolean');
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
      used.add(i.id);return {id:i.id,choice:i.choice,flag:i.flag};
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
  return {tipo:raw.tipo,goal:raw.goal,night:raw.night,extras,attempts,drafts,lessons,essays};
}

export function ciclo(blocos,temas,attempts,essays) {
  const byId=new Map(temas.map(t=>[t.id,t.block]));
  const counts=new Map();
  for (const a of attempts) {
    const code=byId.get(a.topic);
    counts.set(code, (counts.get(code)||0)+1);
  }
  const written=essays.filter(e=>e.done).length;
  const order=['E5','G1','E2','E3','G2','E4','E6','G4','E8','E1','G3','E7'];
  const used=new Map();
  for(let round=1;;round++) {
    const list=[];
    for(const code of order) {
      if(!blocos.find(b=>b.id===code).cycles.includes((round-1)%10+1)) continue;
      const n=used.get(code)||0; used.set(code,n+1);
      const choices=temas.filter(t=>t.block===code);
      const t=choices[n%choices.length];
      list.push({...t,done:(counts.get(code)||0)>n});
    }
    list.push({title:'Discursiva especializada',subject:'Treino de escrita',block:'ESCRITA',done:written>=round});
    if(list.some(t=>!t.done))return {round,list};
  }
}