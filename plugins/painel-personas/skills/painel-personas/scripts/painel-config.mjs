#!/usr/bin/env node
// Mostra o painel efetivo (o que o usuário configurou no visor, ou o padrão): personas e revisores a rodar, modo, rodadas, modelo e limite de agentes.
// Uso: node painel-config.mjs --dominio <pasta-do-dominio>   (saída em JSON; avisos em stderr)
import { existsSync } from 'node:fs';
import { efetivo } from './lib-painel.mjs';

const dom = process.argv[process.argv.indexOf('--dominio') + 1];
if (!process.argv.includes('--dominio') || !dom || !existsSync(dom)) { console.error('uso: painel-config.mjs --dominio <pasta-do-dominio>'); process.exit(1); }
const e = efetivo(dom);
if (e.agentesRodada1 > e.limiteAgentes) console.error(`aviso: a rodada 1 usa ${e.agentesRodada1} agentes, acima do limite de ${e.limiteAgentes} configurado. Avise o usuário antes de rodar.`);
console.log(JSON.stringify(e, null, 1));
