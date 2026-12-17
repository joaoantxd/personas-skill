#!/usr/bin/env node
// Autoteste do núcleo (sem rede, sem a configuração real do usuário): leitura de fichas, ponderação, linha de números, painéis e domínios.
// Uso: node teste-nucleo.mjs   (sai com código 1 se algo falhar)
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const AQUI = dirname(fileURLToPath(import.meta.url));
const casa = mkdtempSync(join(tmpdir(), 'painel-nucleo-'));
process.env.PAINEL_PERSONAS_HOME = join(casa, 'casa'); // a configuração real não entra no teste
const lib = await import('./lib-painel.mjs');

// Domínio falso: 2 blocos, pesos diferentes, um revisor.
const dom = join(casa, 'dominios-falsos', 'demo');
const ficha = (id, bloco, ader, chance = 30) => `---\nid: ${id}\nnome: ${id}\nidade: 30\ncidade_uf: X, XX\nbloco: ${bloco}\naderencia: ${ader}\nchance_base_de_parar: ${chance}\nresumo: resumo de ${id}\nversao: 1\n---\n\n## Quem é\ntexto\n`;
for (const [pasta, id, ader] of [['alfa', 'a1', 'alta'], ['alfa', 'a2', 'nenhuma'], ['beta', 'b1', 'media'], ['beta', 'b2', 'baixa']]) {
  mkdirSync(join(dom, pasta), { recursive: true });
  writeFileSync(join(dom, pasta, id + '.md'), ficha(id, pasta, ader));
}
mkdirSync(join(dom, 'revisores'), { recursive: true });
writeFileSync(join(dom, 'revisores', 'rev1.md'), '---\nname: rev1\n---\nRevisor.\n');
writeFileSync(join(dom, '_painel.md'), '# demo\n');
writeFileSync(join(dom, '_paineis.json'), JSON.stringify({ padrao: { nome: 'Mini', cota: { alfa: 1, beta: 1 } }, completo: { nome: 'Tudo', todas: true } }));
writeFileSync(join(dom, '_blocos.json'), JSON.stringify({ alfa: 'Bloco Alfa' }));

try {
  // campo(): valor vazio não pega a linha seguinte
  assert.ok(!lib.campo('nome: \nidade: 5', 'nome')); // vazio, não "idade: 5"
  assert.equal(lib.campo('idade: 5', 'idade'), '5');

  // fichas e domínios
  const fs = lib.fichas(dom);
  assert.deepEqual(Object.keys(fs).sort(), ['a1', 'a2', 'b1', 'b2']);
  assert.equal(fs.a1.ader, 'alta');
  assert.equal(fs.a1.resumo, 'resumo de a1');
  assert.equal(lib.resolverDominio(dom), dom);
  assert.equal(lib.resolverDominio(join(casa, 'nao-existe')), null);
  assert.equal(lib.resolverDominio(undefined), null);
  assert.equal(lib.nomesBlocos(dom).alfa, 'Bloco Alfa');

  // painéis: cota por bloco pega a de maior aderência primeiro
  const pb = lib.paineisBase(fs, dom);
  assert.deepEqual([...pb.padrao.personas].sort(), ['a1', 'b1']);
  assert.equal(pb.completo.personas.length, 4);

  // padrão automático: catálogo e limite; manual: sem catálogo
  let e = lib.efetivo(dom);
  assert.equal(e.selecao, 'auto');
  assert.equal(e.catalogo.length, 4);
  assert.equal(e.limitePersonas, 19);
  assert.equal(e.revisores.length, 1);
  lib.salvarConfig({ selecao: 'manual', painelAtivo: 'completo' });
  e = lib.efetivo(dom);
  assert.equal(e.selecao, 'manual');
  assert.equal(e.catalogo, undefined);
  assert.equal(e.personas.length, 4);

  // sanear: valores inválidos voltam ao padrão
  const s = lib.sanear({ modo: 'x', limiteAgentes: -5, modelo: 'gpt', selecao: 'qualquer', painelAtivo: '../../etc' });
  assert.equal(s.modo, 'rapido');
  assert.equal(s.selecao, 'auto');
  assert.equal(s.modelo, 'sonnet');
  assert.equal(s.painelAtivo, 'padrao');
  assert.ok(s.limiteAgentes >= 1 && s.limiteAgentes <= 100);

  // consolidar: aceita numeração de lista, pondera por aderência (alta 3, media 2, baixa 1, nenhuma 1) e agrupa por bloco
  const linhas = join(casa, 'linhas.txt');
  writeFileSync(linhas, '1. a1 | A:90 B:10\na2 | A:0 B:60\n2) b1 | A:40 B:30\nb2 | A:20 B:20\nrev1 | A:0 B:0\n');
  const r = spawnSync(process.execPath, [join(AQUI, 'consolidar.mjs'), linhas, '--dominio', dom, '--json'], { encoding: 'utf8', env: process.env });
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.equal(j.personas, 4); // o revisor não entra
  assert.equal(j.geral.A, 37.5);
  assert.equal(j.ponderada.A, +((90 * 3 + 0 * 1 + 40 * 2 + 20 * 1) / 7).toFixed(1)); // 55.7
  assert.equal(j.primeira.A, 2); // a1 e b1 têm A como maior nota
  assert.deepEqual(Object.keys(j.porBloco).sort(), ['alfa', 'beta']);
  assert.match(r.stderr, /sem ficha/); // aviso do revisor

  // sem --dominio: falha com mensagem de uso
  const r2 = spawnSync(process.execPath, [join(AQUI, 'consolidar.mjs'), linhas], { encoding: 'utf8', env: process.env });
  assert.equal(r2.status, 1);

  // validar-fichas: domínio bom passa; ficha com id errado reprova
  const v1 = spawnSync(process.execPath, [join(AQUI, 'validar-fichas.mjs'), '--dominio', dom], { encoding: 'utf8', env: process.env });
  assert.equal(v1.status, 0, v1.stdout);
  writeFileSync(join(dom, 'alfa', 'a1.md'), ficha('outro-id', 'alfa', 'alta'));
  const v2 = spawnSync(process.execPath, [join(AQUI, 'validar-fichas.mjs'), '--dominio', dom], { encoding: 'utf8', env: process.env });
  assert.equal(v2.status, 1);
  assert.match(v2.stdout, /"id:" deve ser igual ao nome do arquivo/);

  console.log('ok: nucleo');
} catch (e) {
  console.error('FALHOU:', e.message);
  process.exitCode = 1;
} finally {
  rmSync(casa, { recursive: true, force: true });
}
