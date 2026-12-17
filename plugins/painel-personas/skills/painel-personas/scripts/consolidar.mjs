#!/usr/bin/env node
// Consolida as linhas "id | A:30 B:20" do painel. Uso: node consolidar.mjs <linhas.txt | pasta-com-um-.md-por-persona> --dominio <pasta-do-dominio> [--json]
// Com pasta: lê a ÚLTIMA linha "id | X:n" de cada .md. Com --anonimizar <saida.md>: grava as reações embaralhadas e sem id (Rnn) para a rodada 2, e <saida>.mapa.json (id -> Rnn).
// shortcut: lê bloco e aderência do frontmatter com regex, não YAML completo; trocar por parser se a ficha ganhar listas.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const valores = ['--dominio', '--anonimizar'].filter((f) => args.includes(f)).map((f) => args[args.indexOf(f) + 1]);
const arquivo = args.find((a) => !a.startsWith('--') && !valores.includes(a));
const dom = args[args.indexOf('--dominio') + 1];
if (!arquivo || !dom) { console.error('uso: consolidar.mjs <linhas.txt> --dominio <pasta>'); process.exit(1); }

const meta = {};
for (const bloco of readdirSync(dom)) {
  const p = join(dom, bloco);
  if (!statSync(p).isDirectory() || bloco === 'revisores') continue;
  for (const f of readdirSync(p).filter((x) => x.endsWith('.md'))) {
    const t = readFileSync(join(p, f), 'utf8');
    const ader = (t.match(/^aderencia_lm:\s*(\w+)/m) || [])[1] || 'media';
    meta[f.replace(/\.md$/, '')] = { bloco, ader };
  }
}
const PESO = { alta: 3, media: 2, baixa: 1, nenhuma: 1 };

const reLinha = /^\s*([\w-]+)\s*\|\s*(.+)$/;
const fontes = []; // textos originais por persona, para --anonimizar
let brutas;
if (statSync(arquivo).isDirectory()) {
  brutas = [];
  for (const f of readdirSync(arquivo).filter((x) => x.endsWith('.md')).sort()) {
    const t = readFileSync(join(arquivo, f), 'utf8');
    const ult = t.split(/\r?\n/).filter((l) => /^\s*[\w-]+\s*\|\s*[A-Za-z0-9]+\s*:/.test(l)).pop();
    if (ult) { brutas.push(ult); fontes.push({ id: f.replace(/\.md$/, ''), t }); }
    else console.error(`aviso: sem linha de números em ${f}`);
  }
} else brutas = readFileSync(arquivo, 'utf8').split(/\r?\n/);

const linhas = [];
for (const l of brutas) {
  const m = l.match(reLinha);
  if (!m) continue;
  const votos = {};
  for (const [, k, v] of m[2].matchAll(/([A-Za-z0-9]+)\s*:\s*(\d+(?:[.,]\d+)?)/g)) votos[k] = parseFloat(v.replace(',', '.'));
  if (!Object.keys(votos).length) continue;
  if (!meta[m[1]]) { console.error(`aviso: id sem ficha no domínio: ${m[1]}`); continue; }
  linhas.push({ id: m[1], ...meta[m[1]], votos });
}
if (!linhas.length) { console.error('nenhuma linha válida'); process.exit(1); }

const vars = [...new Set(linhas.flatMap((l) => Object.keys(l.votos)))];
const media = (xs, ws) => xs.reduce((s, x, i) => s + x * ws[i], 0) / ws.reduce((s, w) => s + w, 0);
const r1 = (n) => Math.round(n * 10) / 10;
const out = { personas: linhas.length, geral: {}, ponderada: {}, porBloco: {}, primeira: {}, afasta: {} };
for (const v of vars) {
  const ls = linhas.filter((l) => v in l.votos);
  out.geral[v] = r1(media(ls.map((l) => l.votos[v]), ls.map(() => 1)));
  out.ponderada[v] = r1(media(ls.map((l) => l.votos[v]), ls.map((l) => PESO[l.ader] ?? 2)));
  out.primeira[v] = 0; out.afasta[v] = 0;
}
for (const l of linhas) {
  const e = Object.entries(l.votos).sort((a, b) => b[1] - a[1]);
  if (e.length > 1 && e[0][1] === e[1][1]) continue; // empate: não conta como primeira escolha
  out.primeira[e[0][0]]++;
  out.afasta[e[e.length - 1][0]]++;
}
for (const b of new Set(linhas.map((l) => l.bloco))) {
  const ls = linhas.filter((l) => l.bloco === b);
  out.porBloco[b] = { n: ls.length };
  for (const v of vars) out.porBloco[b][v] = r1(media(ls.map((l) => l.votos[v] ?? 0), ls.map(() => 1)));
}

const saidaAnon = args[args.indexOf('--anonimizar') + 1];
if (args.includes('--anonimizar') && saidaAnon) {
  const ordem = fontes.map((f) => f).sort(() => Math.random() - 0.5);
  const mapa = {};
  const partes = ordem.map((f, i) => {
    const r = 'R' + String(i + 1).padStart(2, '0');
    mapa[f.id] = r;
    return `### Reação ${r}\n` + f.t.replace(/^(\s*)[\w-]+(\s*\|\s*[A-Za-z0-9]+\s*:)/gm, `$1${r}$2`).trim();
  });
  writeFileSync(saidaAnon, partes.join('\n\n') + '\n');
  writeFileSync(saidaAnon + '.mapa.json', JSON.stringify(mapa, null, 1));
  console.log(`anonimizado: ${saidaAnon} (${ordem.length} reações)`);
}
if (args.includes('--json')) { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
const pad = (s, n) => String(s).padEnd(n);
console.log(`${out.personas} personas`);
console.log(pad('', 22) + vars.map((v) => pad(v, 8)).join(''));
const linha = (nome, o) => console.log(pad(nome, 22) + vars.map((v) => pad(o[v] ?? '-', 8)).join(''));
linha('média geral', out.geral); linha('média ponderada', out.ponderada);
linha('1ª escolha (nº)', out.primeira); linha('mais afasta (nº)', out.afasta);
for (const [b, o] of Object.entries(out.porBloco)) linha(`${b} (${o.n})`, o);
