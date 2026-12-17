#!/usr/bin/env node
// Mostra o painel efetivo (o que o usuário configurou no visor, ou o padrão): personas e revisores a rodar, modo, rodadas, modelo e limite de agentes.
// Uso: node painel-config.mjs --dominio <pasta-do-dominio>   (saída em JSON; avisos em stderr)
import { efetivo, resolverDominio, listarDominios } from './lib-painel.mjs';

// --listar mostra os domínios disponíveis (da skill e os só deste PC); --dominio aceita o nome ou o caminho.
if (process.argv.includes('--listar')) { console.log(JSON.stringify(listarDominios(), null, 1)); process.exit(0); }
const dom = resolverDominio(process.argv[process.argv.indexOf('--dominio') + 1]);
if (!process.argv.includes('--dominio') || !dom) { console.error('uso: painel-config.mjs --dominio <nome-ou-pasta-do-dominio> | --listar (domínio não encontrado?)'); process.exit(1); }
const e = efetivo(dom);
if (e.agentesRodada1 > e.limiteAgentes) console.error(`aviso: a rodada 1 usa ${e.agentesRodada1} agentes, acima do limite de ${e.limiteAgentes} configurado. Avise o usuário antes de rodar.`);
// Estimativa de agentes (não de tokens): rodada 1 = personas + revisores; completo soma a rodada 2 (um por persona), ~40% na rodada 3 e o mediador.
const n = e.agentesRodada1 - e.revisores.length;
e.estimativa = { agentesModoRapido: e.agentesRodada1, agentesModoCompletoAprox: e.agentesRodada1 + n + Math.ceil(n * 0.4) + 1 };
console.error(`estimativa: ~${e.estimativa.agentesModoRapido} agentes no modo rápido, ~${e.estimativa.agentesModoCompletoAprox} no completo. Diga isso ao usuário antes de rodar.`);
console.log(JSON.stringify(e, null, 1));
