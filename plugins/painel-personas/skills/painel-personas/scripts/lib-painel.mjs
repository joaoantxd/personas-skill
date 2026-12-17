// Fichas e configuração do painel: pasta do domínio (vem com a skill) + camada do usuário em ~/.painel-personas (sobrevive a atualização da skill).
// A camada do usuário só guarda o que ele mudou: config.json e fichas alteradas ou novas; a ficha dele vale mais que a da skill.
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { join, basename } from 'node:path';
import { homedir } from 'node:os';

export const CASA = process.env.PAINEL_PERSONAS_HOME || join(homedir(), '.painel-personas');
export const campo = (t, k) => (t.match(new RegExp('^' + k + ':[ \\t]*(.+)$', 'm')) || [])[1]?.trim();
const ORDEM = { alta: 3, media: 2, baixa: 1, nenhuma: 0 };
const COTA = { empresarios: 5, 'autonomos-e-mei': 4, profissionais: 3, 'publico-geral': 3, jovens: 3 };
const reId = /^[a-z0-9][a-z0-9-]{1,60}$/;

const dirs = (p) => (existsSync(p) ? readdirSync(p).filter((x) => statSync(join(p, x)).isDirectory()) : []);
const pastaUsuario = (dom) => join(CASA, 'fichas', basename(dom));

function varrer(raiz, origem, mapa) {
  for (const bloco of dirs(raiz).filter((b) => b !== 'revisores')) {
    for (const f of readdirSync(join(raiz, bloco)).filter((x) => x.endsWith('.md'))) {
      const caminho = join(raiz, bloco, f), t = readFileSync(caminho, 'utf8'), id = f.replace(/\.md$/, '');
      mapa[id] = { id, nome: campo(t, 'nome') || id, bloco, ader: campo(t, 'aderencia_lm') || 'media', caminho, origem: mapa[id] ? 'alterada' : origem };
    }
  }
}
export function fichas(dom) {
  const m = {};
  varrer(dom, 'base', m);
  varrer(pastaUsuario(dom), 'nova', m);
  return m;
}
export const blocos = (dom) => dirs(dom).filter((b) => b !== 'revisores');
export function revisores(dom) {
  const p = join(dom, 'revisores');
  return existsSync(p) ? readdirSync(p).filter((x) => x.endsWith('.md')).map((f) => ({ id: f.replace(/\.md$/, ''), caminho: join(p, f) })) : [];
}

export const lerConfig = () => { try { const c = JSON.parse(readFileSync(join(CASA, 'config.json'), 'utf8')); return c && typeof c === 'object' ? c : {}; } catch { return {}; } };

// Só chaves conhecidas e valores em faixa: o que vem da tela nunca é gravado como está.
export function sanear(c) {
  const ids = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' && reId.test(x)).slice(0, 300) : []);
  const out = {
    modo: c.modo === 'completo' ? 'completo' : 'rapido',
    limiteAgentes: Math.min(100, Math.max(1, parseInt(c.limiteAgentes, 10) || 20)),
    modelo: ['sonnet', 'opus', 'haiku'].includes(c.modelo) ? c.modelo : 'sonnet',
    painelAtivo: typeof c.painelAtivo === 'string' && reId.test(c.painelAtivo) ? c.painelAtivo : 'padrao',
    revisores: Array.isArray(c.revisores) ? ids(c.revisores) : undefined, paineis: {}, // sem lista = todos os revisores
  };
  for (const [k, v] of Object.entries(c.paineis || {}).slice(0, 30)) {
    if (reId.test(k) && !['padrao', 'completo'].includes(k) && v && typeof v.nome === 'string') out.paineis[k] = { nome: v.nome.slice(0, 60), personas: ids(v.personas) };
  }
  return out;
}
export function salvarConfig(c) {
  mkdirSync(CASA, { recursive: true });
  writeFileSync(join(CASA, 'config.json'), JSON.stringify(sanear(c), null, 1));
}

// Painéis prontos: padrão (cota por bloco, maior aderência primeiro) e completo (todas).
export function paineisBase(fs) {
  const pad = [];
  for (const b of new Set(Object.values(fs).map((f) => f.bloco))) {
    pad.push(...Object.values(fs).filter((f) => f.bloco === b).sort((x, y) => (ORDEM[y.ader] ?? 2) - (ORDEM[x.ader] ?? 2) || x.id.localeCompare(y.id)).slice(0, COTA[b] ?? 3).map((f) => f.id));
  }
  return { padrao: { nome: 'Padrão (~18)', personas: pad }, completo: { nome: 'Completo (todas)', personas: Object.keys(fs) } };
}

// O que o Claude deve rodar agora.
export function efetivo(dom) {
  const fs = fichas(dom), cfg = lerConfig(), paineis = { ...(cfg.paineis || {}), ...paineisBase(fs) };
  const ativo = paineis[cfg.painelAtivo] ? cfg.painelAtivo : 'padrao';
  const todosRev = revisores(dom), idsRev = Array.isArray(cfg.revisores) ? cfg.revisores : todosRev.map((r) => r.id);
  const modo = cfg.modo === 'completo' ? 'completo' : 'rapido';
  const personas = paineis[ativo].personas.filter((id) => fs[id]).map((id) => fs[id]);
  const revs = todosRev.filter((r) => idsRev.includes(r.id));
  return {
    dominio: basename(dom), modo, rodadas: modo === 'completo' ? [1, 2, 3] : [1], modelo: cfg.modelo || 'sonnet', limiteAgentes: cfg.limiteAgentes ?? 20,
    painelAtivo: ativo, painel: paineis[ativo].nome, agentesRodada1: personas.length + revs.length,
    personas: personas.map(({ id, nome, bloco, ader, caminho }) => ({ id, nome, bloco, ader, caminho })), revisores: revs,
  };
}

// Edição de fichas: grava só na camada do usuário, nunca na pasta da skill.
export function salvarFicha(dom, id, texto) {
  if (!reId.test(id)) throw new Error('id inválido (use letras minúsculas, números e hífen)');
  if (typeof texto !== 'string' || texto.length > 100e3) throw new Error('texto inválido ou grande demais');
  const fs = fichas(dom), bloco = fs[id]?.bloco || campo(texto, 'bloco');
  if (!blocos(dom).includes(bloco)) throw new Error('bloco inexistente: ' + bloco);
  if (campo(texto, 'id') !== id) throw new Error('o campo "id:" do cabeçalho precisa ser ' + id);
  if (campo(texto, 'bloco') !== bloco) throw new Error('o campo "bloco:" precisa ser ' + bloco);
  const p = join(pastaUsuario(dom), bloco);
  mkdirSync(p, { recursive: true });
  writeFileSync(join(p, id + '.md'), texto);
}
// Volta à ficha original (se havia) ou apaga a ficha nova criada pelo usuário.
export function removerFicha(dom, id) {
  const f = fichas(dom)[id];
  if (!f || f.origem === 'base') throw new Error('só fichas alteradas ou novas podem ser revertidas');
  unlinkSync(f.caminho);
}
