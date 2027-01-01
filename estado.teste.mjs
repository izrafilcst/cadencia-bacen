// Executar com: node estado.teste.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {novo,restaurar} from './estado.js';

const base=JSON.parse(readFileSync(new URL('./dados.json',import.meta.url),'utf8'));
const topic=base.temas[0].id;
const items=base.questoes.filter(q=>q.topic===topic).slice(0,10).map(q=>({id:q.id,choice:'',flag:false}));
const rascunho=extra=>({...novo(),drafts:[{id:'d',topic,doubt:'',started:'2026-12-31T21:00:00Z',seconds:0,index:0,items:items.map((i,n)=>n?i:{...i,...extra})}]});
const corte=cut=>restaurar(rascunho({cut}),base).drafts[0].items[0].cut;

// Dados salvos antes da tesoura e das preferências continuam abrindo.
const {acess,...antigo}=rascunho({});
assert.deepEqual(restaurar(antigo,base).acess,acess);
assert.equal(restaurar(antigo,base).drafts[0].items[0].cut,'');

assert.equal(corte('BD'),'BD');
for(const ruim of ['Z',7,null,['A','B'],'ABCDEA'])assert.equal(corte(ruim),'');

const prefs={texto:1.3,contraste:true,espaco:true,atalhos:false,recolhido:true};
assert.deepEqual(restaurar({...novo(),acess:prefs},base).acess,prefs);
assert.deepEqual(restaurar({...novo(),acess:{texto:9,contraste:'sim',espaco:null}},base).acess,acess);
console.log('Estado: ok');
