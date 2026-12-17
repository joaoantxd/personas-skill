#!/usr/bin/env node
// Visor e configuração do painel, em localhost: acompanha as personas respondendo e deixa escolher personas, rodadas, modo e editar fichas.
// Só em 127.0.0.1, sem IA e sem custo de tokens. Fica no ar até o painel decidir (e 10 min depois, sem acessos); sem decisão, desliga após 6 h parado.
// Uso: node painel-visor.mjs [<pasta-de-trabalho>] --dominio <pasta-do-dominio> [--porta 4173] [--sem-abrir] [--reproduzir]
// Sem pasta de trabalho = só a tela de configuração. --reproduzir libera as respostas gravadas uma a uma (para rever um painel antigo).
// shortcut: consulta a pasta a cada poucos segundos (sem conexão aberta); trocar por SSE se precisar de atualização instantânea.
import http from 'node:http';
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fichas as lerFichas, blocos, revisores as lerRevisores, lerConfig, salvarConfig, sanear, paineisBase, efetivo, salvarFicha, removerFicha, resolverDominio, nomesBlocos } from './lib-painel.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const args = process.argv.slice(2);
const val = (f, d) => (args.includes(f) ? args[args.indexOf(f) + 1] : d);
const flagsComValor = ['--dominio', '--porta'];
const pasta = args.find((a, i) => !a.startsWith('--') && !flagsComValor.includes(args[i - 1]));
const dom = resolverDominio(val('--dominio'));
if (!dom || !existsSync(dom) || (pasta && !existsSync(pasta))) {
  console.error('uso: painel-visor.mjs [<pasta-de-trabalho>] --dominio <pasta-do-dominio> [--porta 4173] [--sem-abrir] [--reproduzir]');
  process.exit(1);
}
const PORTA = Number(val('--porta', '4173'));
const REPRODUZIR = args.includes('--reproduzir');

// Fichas e personas esperadas (as do painel configurado) são relidas só a cada 5 s, não a cada consulta da tela.
let cacheF = null, cacheE = null, cacheT = 0;
const fresco = () => { if (!cacheF || Date.now() - cacheT >= 5000) { cacheT = Date.now(); cacheF = lerFichas(dom); cacheE = efetivo(dom).personas.map((p) => p.id); } };
const fichas = () => (fresco(), cacheF);
// Se o Claude escolheu as personas (modo automático) e gravou selecao.json na pasta de trabalho, o total esperado é essa lista.
const esperados = () => {
  fresco();
  try { const s = JSON.parse(readFileSync(join(pasta, 'selecao.json'), 'utf8')); if (Array.isArray(s.personas)) return s.personas.filter((x) => typeof x === 'string'); } catch { /* sem seleção gravada */ }
  return cacheE;
};
const solta = () => { cacheF = null; cacheStats.clear(); };

const primeiraExistente = (...nomes) => nomes.map((n) => join(pasta, n)).find((p) => existsSync(p));
const listar = (dir) =>
  !dir ? [] : readdirSync(dir).filter((x) => x.endsWith('.md')).map((f) => {
    const p = join(dir, f);
    return { id: f.replace(/\.md$/, ''), texto: readFileSync(p, 'utf8'), t: statSync(p).mtimeMs };
  }).sort((a, b) => a.t - b.t);

const reNum = /^\s*(?:\d+[.)]\s*)?[\w-]+\s*\|\s*[A-Za-z0-9]+\s*:/; // aceita "2. id | A:30 B:20"
function resposta(r) {
  const linhas = r.texto.split(/\r?\n/);
  const ln = linhas.filter((l) => reNum.test(l)).pop();
  const votos = {};
  if (ln) for (const [, k, v] of ln.split('|').slice(1).join('|').matchAll(/([A-Za-z0-9]+)\s*:\s*(\d+(?:[.,]\d+)?)/g)) votos[k] = parseFloat(v.replace(',', '.'));
  const prim = linhas.find((l) => l.trim() && !reNum.test(l)) || '';
  const f = fichas()[r.id] || { nome: r.id, bloco: '?', ader: 'media' };
  return { id: r.id, nome: f.nome, bloco: f.bloco, ader: f.ader, votos, trecho: prim.replace(/^\s*\d+[.)]\s*/, '').slice(0, 260), texto: r.texto.trim() };
}

// Médias: delega ao consolidar.mjs (uma só fonte da conta), via arquivo temporário de linhas.
const tmp = join(tmpdir(), `painel-visor-${process.pid}.txt`);
const cacheStats = new Map();
function stats(n, resps) {
  const chave = n + ':' + JSON.stringify(resps.map((r) => [r.id, r.votos]));
  if (cacheStats.has(chave)) return cacheStats.get(chave);
  let out = null;
  const linhas = resps.filter((r) => Object.keys(r.votos).length).map((r) => `${r.id} | ${Object.entries(r.votos).map(([k, v]) => `${k}:${v}`).join(' ')}`);
  if (linhas.length) {
    try {
      writeFileSync(tmp, linhas.join('\n'));
      out = JSON.parse(execFileSync(process.execPath, [join(AQUI, 'consolidar.mjs'), tmp, '--dominio', dom, '--json'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString());
    } catch { out = null; }
  }
  cacheStats.set(chave, out);
  return out;
}

const t0 = Date.now();
let decidiu = false;
function estado() {
  const out = { nomesBlocos: nomesBlocos(dom), titulo: pasta ? basename(resolve(pasta)) : 'configuração', total: 0, reproduzindo: REPRODUZIR, semPasta: !pasta, rodadas: [] };
  const rodadas = [1, 2, 3].map((n) => ({ n, itens: pasta ? listar(primeiraExistente(`rodada${n}`, `r${n}`)) : [] }));
  const revs = pasta ? listar(primeiraExistente('revisores', 'rev')) : [];
  const medPath = pasta && primeiraExistente('mediador.md', 'mediador-saida.md');
  const med = medPath ? readFileSync(medPath, 'utf8').trim() : null;
  // Reprodução: um item a cada 0,7 s, na ordem rodada 1, 2, 3, revisores, mediador.
  let liberar = REPRODUZIR ? Math.floor((Date.now() - t0) / 700) : Infinity;
  const pega = (arr) => { const o = arr.slice(0, Math.max(0, liberar)); liberar -= arr.length; return o; };
  for (const r of rodadas) {
    const resps = pega(r.itens).map(resposta);
    if (!resps.length && r.n > 1) continue;
    out.rodadas.push({ n: r.n, respostas: resps, stats: stats(r.n, resps) });
  }
  // Final: o último voto de cada persona (rodada 3 vale mais que a 2, e esta mais que a 1). Resposta sem números não apaga o voto anterior.
  const ult = {};
  for (const r of out.rodadas) for (const x of r.respostas) if (Object.keys(x.votos).length) ult[x.id] = x;
  const fim = Object.values(ult);
  out.final = fim.length ? { n: fim.length, stats: stats('final', fim) } : null;
  // Total esperado = personas do painel configurado + quem respondeu fora dele (ex.: reprodução de um painel antigo).
  out.total = new Set([...esperados(), ...out.rodadas.flatMap((r) => r.respostas.map((x) => x.id))]).size;
  out.revisores = pega(revs).map((r) => ({ id: r.id, nome: r.id.replace(/-/g, ' '), texto: r.texto.trim() }));
  out.mediador = med && liberar > 0 ? med : null;
  out.variantes = [...new Set(out.rodadas.flatMap((r) => r.respostas.flatMap((x) => Object.keys(x.votos))))];
  out.fim = !!out.mediador;
  if (out.fim) decidiu = true;
  return out;
}

function estadoConfig() {
  const fs = fichas(), cfg = lerConfig();
  return {
    dominio: basename(dom), blocos: blocos(dom), fichas: Object.values(fs).map(({ id, nome, bloco, ader, origem }) => ({ id, nome, bloco, ader, origem })),
    revisores: lerRevisores(dom).map((r) => r.id), config: sanear(cfg), configSalva: Object.keys(cfg).length > 0,
    nomesBlocos: nomesBlocos(dom), paineisBase: paineisBase(fs, dom), efetivo: efetivo(dom),
  };
}

const lerCorpo = (req) => new Promise((ok, erro) => {
  let n = 0; const b = [];
  req.on('data', (c) => { n += c.length; if (n > 300e3) { erro(new Error('corpo grande demais')); req.destroy(); } else b.push(c); });
  req.on('end', () => { try { ok(JSON.parse(Buffer.concat(b).toString() || '{}')); } catch { erro(new Error('JSON inválido')); } });
});

let ultima = Date.now();
const hostsOk = new Set([`127.0.0.1:${PORTA}`, `localhost:${PORTA}`]);
const estaticos = { '/': 'index.html', '/config': 'config.html', '/base.js': 'base.js', '/i18n.js': 'i18n.js', '/base.css': 'base.css' };
const tipos = { html: 'text/html', js: 'text/javascript', css: 'text/css' };

const srv = http.createServer(async (req, res) => {
  // Host fixo: bloqueia página de fora que tente ler ou alterar o painel pelo navegador (DNS rebinding).
  if (!hostsOk.has(req.headers.host)) { res.writeHead(403).end('host não permitido'); return; }
  ultima = Date.now();
  const u = new URL(req.url, 'http://x');
  const cab = { 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'self' 'unsafe-inline'" };
  const json = (cod, o) => res.writeHead(cod, { ...cab, 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(o));
  try {
    if (req.method === 'GET' && estaticos[u.pathname]) {
      const arq = estaticos[u.pathname];
      res.writeHead(200, { ...cab, 'Content-Type': tipos[arq.split('.').pop()] + '; charset=utf-8' }).end(readFileSync(join(RAIZ, 'visor', arq))); return;
    }
    if (req.method === 'GET' && u.pathname === '/api/estado') return json(200, estado());
    if (req.method === 'GET' && u.pathname === '/api/config') return json(200, estadoConfig());
    const mf = u.pathname.match(/^\/api\/ficha\/([a-z0-9-]{2,61})$/);
    if (req.method === 'GET' && mf) {
      const f = fichas()[mf[1]];
      return f ? json(200, { id: f.id, origem: f.origem, texto: readFileSync(f.caminho, 'utf8') }) : json(404, { erro: 'ficha não encontrada' });
    }
    if (req.method === 'GET' && u.pathname === '/api/modelo-ficha') return json(200, { texto: readFileSync(join(RAIZ, '_modelo-ficha.md'), 'utf8') });
    if (req.method === 'GET') { res.writeHead(404).end('não encontrado'); return; }
    // Alterações: cabeçalho próprio (um site de fora não consegue enviá-lo sem pedir permissão ao navegador) e origem igual à do visor.
    const origem = req.headers.origin;
    if (req.headers['x-painel'] !== '1' || (origem && !hostsOk.has(new URL(origem).host))) return json(403, { erro: 'pedido recusado' });
    if (req.method === 'POST' && u.pathname === '/api/encerrar') { json(200, { ok: true }); setTimeout(sair, 200); return; }
    if (req.method === 'PUT' && u.pathname === '/api/config') { salvarConfig(await lerCorpo(req)); solta(); return json(200, estadoConfig()); }
    if (mf && req.method === 'PUT') { salvarFicha(dom, mf[1], (await lerCorpo(req)).texto); solta(); return json(200, estadoConfig()); }
    if (mf && req.method === 'DELETE') { removerFicha(dom, mf[1]); solta(); return json(200, estadoConfig()); }
    json(404, { erro: 'rota desconhecida' });
  } catch (e) { json(400, { erro: e.message }); }
});
srv.listen(PORTA, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${PORTA}/${pasta ? '' : 'config'}`;
  console.log(`visor: ${url}${pasta ? ` (pasta: ${pasta}${REPRODUZIR ? ', reproduzindo' : ''})` : ' (só configuração)'}`);
  if (!args.includes('--sem-abrir')) {
    const [cmd, ...a] = process.platform === 'win32' ? ['cmd', '/c', 'start', '', url] : [process.platform === 'darwin' ? 'open' : 'xdg-open', url];
    spawn(cmd, a, { detached: true, stdio: 'ignore' }).unref();
  }
});
// Porta ocupada por outro visor (ex.: o de configuração): pede para ele sair e tenta de novo por alguns segundos (o Windows demora a liberar a porta).
let tentativas = 0;
srv.on('error', async (e) => {
  if (e.code === 'EADDRINUSE' && tentativas < 6) {
    if (tentativas++ === 0) { try { await fetch(`http://127.0.0.1:${PORTA}/api/encerrar`, { method: 'POST', headers: { 'X-Painel': '1' } }); } catch {} }
    setTimeout(() => srv.listen(PORTA, '127.0.0.1'), 1000); return;
  }
  console.error('visor não iniciou:', e.code === 'EADDRINUSE' ? `porta ${PORTA} ocupada por outro programa (use --porta)` : e.message); process.exit(1);
});
function sair() { try { unlinkSync(tmp); } catch {} process.exit(0); }
process.on('SIGINT', sair); process.on('SIGTERM', sair);
setInterval(() => {
  const limite = decidiu ? 10 * 60e3 : 6 * 3600e3;
  if (Date.now() - ultima > limite) { console.log('visor: sem acessos, desligando'); sair(); }
}, 30e3).unref();
