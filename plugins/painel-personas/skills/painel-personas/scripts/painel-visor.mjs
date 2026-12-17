#!/usr/bin/env node
// Visor local do painel: lê a pasta de trabalho e mostra o andamento no navegador. Só leitura, só em 127.0.0.1, sem IA e sem custo de tokens.
// Uso: node painel-visor.mjs <pasta-de-trabalho> --dominio <pasta-do-dominio> [--porta 4173] [--sem-abrir] [--reproduzir]
// --reproduzir: libera as respostas já gravadas uma a uma (na ordem em que chegaram), para rever um painel antigo ou demonstrar a tela.
// shortcut: consulta a pasta a cada poucos segundos (sem conexão aberta); trocar por SSE se precisar de atualização instantânea.
import http from 'node:http';
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

const AQUI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const val = (f, d) => (args.includes(f) ? args[args.indexOf(f) + 1] : d);
const flagsComValor = ['--dominio', '--porta'];
const pasta = args.find((a, i) => !a.startsWith('--') && !flagsComValor.includes(args[i - 1]));
const dom = val('--dominio');
if (!pasta || !dom || !existsSync(pasta) || !existsSync(dom)) {
  console.error('uso: painel-visor.mjs <pasta-de-trabalho> --dominio <pasta-do-dominio> [--porta 4173] [--sem-abrir] [--reproduzir]');
  process.exit(1);
}
const PORTA = Number(val('--porta', '4173'));
const REPRODUZIR = args.includes('--reproduzir');
const INATIVO_MS = 5 * 60e3;

// Fichas do domínio: id -> nome, bloco, aderência.
const fichas = {};
for (const bloco of readdirSync(dom)) {
  const p = join(dom, bloco);
  if (!statSync(p).isDirectory() || bloco === 'revisores') continue;
  for (const f of readdirSync(p).filter((x) => x.endsWith('.md'))) {
    const t = readFileSync(join(p, f), 'utf8');
    const campo = (k) => (t.match(new RegExp('^' + k + ':\\s*(.+)$', 'm')) || [])[1]?.trim();
    const id = f.replace(/\.md$/, '');
    fichas[id] = { id, nome: campo('nome') || id, bloco, ader: campo('aderencia_lm') || 'media' };
  }
}

const primeiraExistente = (...nomes) => nomes.map((n) => join(pasta, n)).find((p) => existsSync(p));
const listar = (dir) =>
  !dir ? [] : readdirSync(dir).filter((x) => x.endsWith('.md')).map((f) => {
    const p = join(dir, f);
    return { id: f.replace(/\.md$/, ''), texto: readFileSync(p, 'utf8'), t: statSync(p).mtimeMs };
  }).sort((a, b) => a.t - b.t);

const reNum = /^\s*[\w-]+\s*\|\s*[A-Za-z0-9]+\s*:/;
function resposta(r) {
  const linhas = r.texto.split(/\r?\n/);
  const ln = linhas.filter((l) => reNum.test(l)).pop();
  const votos = {};
  if (ln) for (const [, k, v] of ln.split('|').slice(1).join('|').matchAll(/([A-Za-z0-9]+)\s*:\s*(\d+(?:[.,]\d+)?)/g)) votos[k] = parseFloat(v.replace(',', '.'));
  const prim = linhas.find((l) => l.trim() && !reNum.test(l)) || '';
  const f = fichas[r.id] || { nome: r.id, bloco: '?', ader: 'media' };
  return { id: r.id, nome: f.nome, bloco: f.bloco, ader: f.ader, votos, trecho: prim.replace(/^\s*\d+[.)]\s*/, '').slice(0, 260), texto: r.texto.trim() };
}

// Médias: delega ao consolidar.mjs (uma só fonte da conta), via arquivo temporário de linhas.
const tmp = join(tmpdir(), `painel-visor-${process.pid}.txt`);
const cacheStats = new Map();
function stats(n, resps) {
  const chave = n + ':' + resps.map((r) => r.id).join(',');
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
function estado() {
  const dirs = [1, 2, 3].map((n) => primeiraExistente(`rodada${n}`, `r${n}`));
  const rodadas = dirs.map((d, i) => ({ n: i + 1, itens: listar(d) }));
  const revs = listar(primeiraExistente('revisores', 'rev'));
  const medPath = primeiraExistente('mediador.md', 'mediador-saida.md');
  const med = medPath ? readFileSync(medPath, 'utf8').trim() : null;
  // Reprodução: libera um item por vez, na ordem rodada 1, 2, 3, revisores, mediador.
  let liberar = Infinity;
  if (REPRODUZIR) liberar = Math.floor((Date.now() - t0) / 700);
  const pega = (arr) => { const o = arr.slice(0, Math.max(0, liberar)); liberar -= arr.length; return o; };
  const out = { titulo: basename(resolve(pasta)), total: Object.keys(fichas).length, reproduzindo: REPRODUZIR, rodadas: [] };
  for (const r of rodadas) {
    const resps = pega(r.itens).map(resposta);
    if (!resps.length && r.n > 1) continue;
    out.rodadas.push({ n: r.n, esperado: r.n < 3 ? out.total : null, respostas: resps, stats: stats(r.n, resps) });
  }
  out.pendentes = {};
  for (const r of out.rodadas) if (r.esperado) out.pendentes[r.n] = Object.values(fichas).filter((f) => !r.respostas.some((x) => x.id === f.id));
  out.revisores = pega(revs).map((r) => ({ id: r.id, nome: r.id.replace(/-/g, ' '), texto: r.texto.trim() }));
  out.mediador = med && liberar > 0 ? med : null;
  const variantes = new Set(out.rodadas.flatMap((r) => r.respostas.flatMap((x) => Object.keys(x.votos))));
  out.variantes = [...variantes];
  out.fim = !!out.mediador;
  return out;
}

let ultima = Date.now();
const hostsOk = new Set([`127.0.0.1:${PORTA}`, `localhost:${PORTA}`]);
const srv = http.createServer((req, res) => {
  // Host fixo: bloqueia página de fora que tente ler o painel pelo navegador (DNS rebinding).
  if (!hostsOk.has(req.headers.host)) { res.writeHead(403).end('host não permitido'); return; }
  ultima = Date.now();
  const u = new URL(req.url, 'http://x');
  const cab = { 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'self' 'unsafe-inline'" };
  if (u.pathname === '/api/estado') { res.writeHead(200, { ...cab, 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(estado())); return; }
  if (u.pathname === '/base.js') { res.writeHead(200, { ...cab, 'Content-Type': 'text/javascript; charset=utf-8' }).end(readFileSync(join(AQUI, '..', 'visor', 'base.js'))); return; }
  if (u.pathname === '/') { res.writeHead(200, { ...cab, 'Content-Type': 'text/html; charset=utf-8' }).end(readFileSync(join(AQUI, '..', 'visor', 'index.html'))); return; }
  res.writeHead(404).end('não encontrado');
});
srv.listen(PORTA, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${PORTA}/`;
  console.log(`visor: ${url} (pasta: ${pasta}${REPRODUZIR ? ', reproduzindo' : ''})`);
  if (!args.includes('--sem-abrir')) {
    const [cmd, ...a] = process.platform === 'win32' ? ['cmd', '/c', 'start', '', url] : [process.platform === 'darwin' ? 'open' : 'xdg-open', url];
    spawn(cmd, a, { detached: true, stdio: 'ignore' }).unref();
  }
});
srv.on('error', (e) => { console.error('visor não iniciou:', e.code === 'EADDRINUSE' ? `porta ${PORTA} ocupada (use --porta)` : e.message); process.exit(1); });
const sair = () => { try { unlinkSync(tmp); } catch {} process.exit(0); };
process.on('SIGINT', sair); process.on('SIGTERM', sair);
setInterval(() => { if (Date.now() - ultima > INATIVO_MS) { console.log('visor: sem acessos há 5 min, desligando'); sair(); } }, 30e3).unref();
