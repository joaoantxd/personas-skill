# Personas Skill

Skill `painel-personas` para o Claude Code: um painel de personas fictícias que reagem sozinhas a variantes (legenda A/B, capa, preço, oferta, roteiro, nome de serviço, copy de site), **debatem em 3 rodadas** e chegam a um consenso com mediador e vetos de revisores. Domínio inicial: contabilidade (L&M). Escala para RH, jurídico etc. só com pasta nova.

> Personas são hipóteses do modelo, não dado real. Todas são o mesmo modelo, então não são independentes de verdade. Valide com dado real (Insights, vendas).

## Instalar (Claude Code)

```
/plugin marketplace add joaoantxd/personas-skill
/plugin install painel-personas@personas-skill
```

O repositório é privado: o `git` da máquina precisa estar logado na conta `joaoantxd`. Para testar a partir de uma pasta local: `/plugin marketplace add "E:\Personas Skill"`.

Instalador de skill por pasta (não testado): `npx skills add joaoantxd/personas-skill`. Ou copie `plugins/painel-personas/skills/painel-personas` para `~/.claude/skills/painel-personas`.

## Usar

Peça em linguagem natural: "roda o painel de personas nessas duas capas" (com os arquivos), "painel rápido nessas legendas". Fluxo:

1. **Rodada 1**: um agente por persona reage isolado, com a ordem das variantes embaralhada. É o modo rápido.
2. **Rodada 2**: cada persona lê as reações anônimas das outras e mantém ou muda o voto, dizendo por quê.
3. **Rodada 3**: só se não convergiu (70% na mesma primeira escolha e 8 pontos de vantagem): só quem diverge responde sobre os pontos de divergência.
4. **Mediador** (agente separado, não vota): consenso, dissensos por grupo, vetos dos revisores e decisão recomendada.

Custo: o painel completo (36 + 2 revisores) usa cerca de 75 a 95 agentes. Use o modo rápido ou o painel reduzido para decisão reversível.

`scripts/consolidar.mjs` calcula médias (geral e ponderada por aderência), por bloco e contagem de primeiras escolhas.

## Estrutura

```
plugins/painel-personas/skills/painel-personas/
  SKILL.md  _modelo-ficha.md  _rubrica.md  _mediador.md  scripts/consolidar.mjs
  dominios/contabilidade/
    _painel.md   empresarios/  autonomos-e-mei/  jovens/  publico-geral/  profissionais/
    revisores/   (precisão/ética e social media: vetam, não entram na média)
```

## Criar um domínio novo (ex.: RH)

1. Crie `dominios/rh/` com `_painel.md` (para que serve, tabela de blocos e quando incluir cada um, painéis prontos).
2. Crie uma pasta por bloco (`gestores/`, `candidatos/`...) com fichas copiadas de `_modelo-ficha.md` (350 a 450 palavras, todos os campos, `bloco:` igual ao nome da pasta, `aderencia_lm` = quanto é público real).
3. Crie `revisores/` com 1 ou 2 revisores específicos do domínio (ex.: conformidade trabalhista).
4. Nada mais muda: o `SKILL.md` lê `_painel.md` do domínio. Rode `node scripts/consolidar.mjs <linhas.txt> --dominio dominios/rh` para conferir que as fichas são lidas.

## Fonte única

Este repositório é a fonte. O cérebro (Obsidian) guarda uma cópia sincronizada por script; edite aqui e rode a sincronização.
