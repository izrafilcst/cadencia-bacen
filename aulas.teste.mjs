// Executar com: node aulas.teste.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validarAula} from './curadoria.js';

const ler=f=>JSON.parse(readFileSync(new URL(f,import.meta.url),'utf8'));
const temas=new Set(ler('./dados.json').temas.map(t=>t.id));
const aulas=ler('./aulas.json');
assert.equal(new Set(aulas.map(a=>a.tentativa)).size,aulas.length,'Há duas aulas para a mesma tentativa.');
for(const {tema,...aula} of aulas){
  assert(temas.has(tema),`Tema desconhecido: ${tema}`);
  assert.deepEqual(validarAula(aula,[{id:aula.tentativa}]),aula);
}

const base={tipo:'aula-v1',tentativa:'t',titulo:'T',objetivo:'O',secoes:[{titulo:'S',texto:'X'}]};
const validar=pratica=>validarAula({...base,pratica},[{id:'t'}]).pratica;
assert.deepEqual(validar(['Pergunta aberta']),['Pergunta aberta']);
assert.throws(()=>validar([{enunciado:'E',gabarito:'C',explicacao:'X'}]),/Certo ou Errado/);
assert.throws(()=>validar([{enunciado:'E',gabarito:'Certo'}]),/explicação/);
assert.throws(()=>validar([]),/pelo menos um/);
console.log(`Aulas válidas: ${aulas.length}`);
