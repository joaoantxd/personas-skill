#!/usr/bin/env node
// Confere um domínio de personas: cabeçalho das fichas, nomes, pesos, tamanho e arquivos do domínio.
// Uso: node validar-fichas.mjs --dominio <nome-ou-pasta>      (sai com código 1 se houver erro; avisos não derrubam)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { resolverDominio, campo } from './lib-painel.mjs';

const i = process.argv.indexOf('--dominio');
const dom = i > 0 ? resolverDominio(process.argv[i + 1]) : null;
if (!dom) { console.error('uso: validar-fichas.mjs --dominio <nome-ou-pasta> (domínio não encontrado?)'); process.exit(1); }

const erros = [], avisos = [];
const ADER = ['alta', 'media', 'baixa', 'nenhuma'];
const pastas = readdirSync(dom, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const ids = new Map();
let total = 0;

if (!existsSync(join(dom, '_painel.md'))) erros.push('falta _painel.md');
for (const j of ['_blocos.json', '_paineis.json']) {
  if (!existsSync(join(dom, j))) { avisos.push(`sem ${j} (opcional)`); continue; }
  try { JSON.parse(readFileSync(join(dom, j), 'utf8')); } catch { erros.push(`${j} não é JSON válido`); }
}
if (!pastas.includes('revisores')) avisos.push('sem pasta revisores/ (nenhum veto)');

for (const pasta of pastas) {
  const arqs = readdirSync(join(dom, pasta)).filter((a) => a.endsWith('.md') && !a.startsWith('_'));
  if (!arqs.length) avisos.push(`pasta ${pasta}/ sem fichas`);
  for (const a of arqs) {
    const rel = `${pasta}/${a}`, t = readFileSync(join(dom, pasta, a), 'utf8'), id = basename(a, '.md');
    if (pasta === 'revisores') continue;
    total++;
    if (campo(t, 'id') !== id) erros.push(`${rel}: "id:" deve ser igual ao nome do arquivo (${id})`);
    if (campo(t, 'bloco') !== pasta) erros.push(`${rel}: "bloco:" deve ser igual à pasta (${pasta})`);
    if (!campo(t, 'nome')) erros.push(`${rel}: falta "nome:"`);
    const ader = campo(t, 'aderencia') || campo(t, 'aderencia_lm');
    if (!ADER.includes(ader)) erros.push(`${rel}: "aderencia:" deve ser ${ADER.join(' | ')}`);
    const ch = Number(String(campo(t, 'chance_base_de_parar') || '').replace('%', ''));
    if (!(ch >= 0 && ch <= 100)) erros.push(`${rel}: "chance_base_de_parar:" deve ser um número de 0 a 100`);
    if (!campo(t, 'resumo')) avisos.push(`${rel}: sem "resumo:" (a IA usa o resumo para escolher quem entra)`);
    const palavras = t.split(/\s+/).filter(Boolean).length;
    if (palavras < 200) avisos.push(`${rel}: só ${palavras} palavras (o modelo pede 250 a 450)`);
    if (palavras > 600) avisos.push(`${rel}: ${palavras} palavras, longo demais (o modelo pede até 450)`);
    if ((t.match(/^## /gm) || []).length < 8) avisos.push(`${rel}: poucas seções "##" (o modelo tem 10)`);
    if (/\b(cpf|cnpj)\b\s*[:=]?\s*\d/i.test(t) || /\d{3}\.\d{3}\.\d{3}-\d{2}/.test(t)) erros.push(`${rel}: parece ter CPF/CNPJ real`);
    if (ids.has(id)) erros.push(`${rel}: id repetido (também em ${ids.get(id)})`); else ids.set(id, rel);
  }
}

try {
  const pn = JSON.parse(readFileSync(join(dom, '_paineis.json'), 'utf8'));
  for (const [k, p] of Object.entries(pn)) for (const b of Object.keys(p.cota || {})) if (!pastas.includes(b)) erros.push(`_paineis.json: painel "${k}" usa o bloco "${b}", que não existe`);
} catch { /* ausente ou inválido: já avisado acima */ }
try {
  const bl = JSON.parse(readFileSync(join(dom, '_blocos.json'), 'utf8'));
  for (const b of Object.keys(bl)) if (!pastas.includes(b)) avisos.push(`_blocos.json: bloco "${b}" não tem pasta`);
} catch { /* idem */ }

for (const e of erros) console.log('ERRO  ' + e);
for (const a of avisos) console.log('aviso ' + a);
console.log(`${basename(dom)}: ${total} fichas, ${erros.length} erro(s), ${avisos.length} aviso(s)`);
process.exit(erros.length ? 1 : 0);
