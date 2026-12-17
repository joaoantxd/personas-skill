#!/usr/bin/env node
// Autoteste do visor: sobe o servidor numa porta livre com uma pasta de trabalho falsa e confere total esperado, voto final e rota de encerrar.
// Uso: node teste-visor.mjs   (sai com código 1 se algo falhar)
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { efetivo } from './lib-painel.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const dom = join(AQUI, '..', 'dominios', 'marketing-design');
const casa = mkdtempSync(join(tmpdir(), 'painel-teste-'));
process.env.PAINEL_PERSONAS_HOME = join(casa, 'casa'); // a configuração real do usuário não entra no teste
const ids = efetivo(dom).personas.map((p) => p.id);
const [a, b, c] = ids;
const pasta = join(casa, 'trabalho');
for (const d of ['rodada1', 'rodada2']) mkdirSync(join(pasta, d), { recursive: true });
const w = (rel, t) => writeFileSync(join(pasta, rel), t);
w(`rodada1/${a}.md`, `Gostei.\n${a} | A:10 B:20\n`);
w(`rodada1/${b}.md`, `Hum.\n${b} | A:30 B:10\n`);
w(`rodada1/${c}.md`, `Ok.\n2. ${c} | A:20 B:20\n`); // com numeração de lista, como os agentes costumam escrever
w(`rodada2/${a}.md`, 'Resposta sem a linha de números.\n'); // não pode apagar o voto da rodada 1
w(`rodada2/${b}.md`, `Mudei.\n${b} | A:5 B:50\n`);

const porta = 4300 + Math.floor(Math.random() * 500);
const srv = spawn(process.execPath, [join(AQUI, 'painel-visor.mjs'), pasta, '--dominio', dom, '--porta', String(porta), '--sem-abrir'], { env: process.env, stdio: 'ignore' });
let falhou = null;
try {
  let e;
  for (let i = 0; i < 40 && !e; i++) {
    try { e = await (await fetch(`http://127.0.0.1:${porta}/api/estado`)).json(); } catch { await new Promise((r) => setTimeout(r, 150)); }
  }
  assert.ok(e, 'visor não respondeu');
  assert.equal(e.total, ids.length, 'total deve ser o das personas do painel configurado, não de todas as fichas');
  assert.equal(e.final.n, 3, 'resposta sem números não pode tirar a persona do final');
  assert.equal(e.final.stats.geral.A, 11.7, 'a média final usa o último voto válido de cada persona'); // (10 + 5 + 20) / 3
  assert.equal(e.rodadas.length, 2);
  for (const rota of ['i18n.js', 'base.js']) assert.equal((await fetch(`http://127.0.0.1:${porta}/${rota}`)).status, 200, rota + ' deve ser servido');
  // tradução: a tela em inglês não pode deixar texto fixo em português
  const i18n = readFileSync(join(AQUI, '..', 'visor', 'i18n.js'), 'utf8');
  for (const pagina of ['index.html', 'config.html']) assert.ok(readFileSync(join(AQUI, '..', 'visor', pagina), 'utf8').includes('/i18n.js'), pagina + ' deve carregar o i18n.js');
  assert.ok(i18n.includes("'Decisão do painel': 'Panel decision'") && i18n.includes("'Salvo. Vale para o próximo painel.'"), 'dicionário do inglês incompleto');
  const r = await fetch(`http://127.0.0.1:${porta}/api/encerrar`, { method: 'POST' });
  assert.equal(r.status, 403, 'alteração sem o cabeçalho X-Painel deve ser recusada');
  console.log('ok: visor');
} catch (err) { falhou = err; console.error('FALHOU:', err.message); }
srv.kill();
rmSync(casa, { recursive: true, force: true });
process.exit(falhou ? 1 : 0);
