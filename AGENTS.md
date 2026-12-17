# AGENTS.md — Personas Skill

Skill `painel-personas` (plugin do Claude Code): painel de personas fictícias que reagem, debatem em até 3 rodadas e chegam a uma decisão com mediador e vetos de revisores. Domínio padrão: marketing e design (`dominios/marketing-design`), escalável por pasta de domínio. Markdown, scripts Node sem dependências e um visor local em `visor/`. Fonte única: este repositório.

## Memória (Obsidian)

Protocolo de memória: `%COFRE_IA%\AGENTS.md`.
Nota deste projeto: `Projetos Trabalho/02 - Web e Integrações/Personas Skill/Personas Skill.md` — leia a seção "Agora" no início de tarefas não triviais.
Ao terminar algo relevante: uma linha em `_Geral/Log.md`, atualizar "Agora" se o estado mudou, commit + push no cofre.
PC novo sem `COFRE_IA`, ou memória que não apareceu sozinha: siga a instalação descrita no `AGENTS.md` do cofre.
Contas e push do GitHub: ver `_Geral/Infraestrutura e Contas.md` no cofre (nunca trocar a conta ativa do `gh`; nunca gravar token em arquivo).

## Comandos

- Validar: `claude plugin validate .` (na raiz), `node plugins/painel-personas/skills/painel-personas/scripts/teste-visor.mjs` (autoteste do visor), `teste-nucleo.mjs` e `validar-fichas.mjs --dominio marketing-design` e `node plugins/painel-personas/skills/painel-personas/scripts/painel-config.mjs --dominio marketing-design`.
- Domínios: `node plugins/painel-personas/skills/painel-personas/scripts/painel-config.mjs --listar`. `--dominio` aceita o nome ou a pasta.
- Testar instalação: `claude plugin marketplace add joaoantxd/personas-skill` e `claude plugin install painel-personas@personas-skill` (remover depois, para não duplicar com a cópia do cérebro).

## Regras deste projeto

- Fichas são fictícias; nunca nome de cliente real. Revisores vetam e não entram na média.
- O repositório é **público**: nada de dado pessoal, cliente, segredo nem domínio de trabalho nele. Domínios privados (por exemplo, contabilidade) ficam fora do repositório: em `~/.painel-personas/dominios/<nome>/`, no cofre e na pasta `privado/` (ignorada pelo git).
- Depois de mudar a skill, copiar para o cérebro (`_Sistema/skills/painel-personas/`).
- Código com `\` nunca passa por shell (heredoc, `sed`): use as ferramentas Write/Edit.

## Regras gerais do João

- Nunca entregar pela metade nem contornar em silêncio: corrigir o pré-requisito ou parar e perguntar.
- Nunca declarar pronto sem rodar a verificação acima.
- Nunca commitar segredos (`.env`, tokens, senhas).
- Respostas curtas, em português, com evidência do que foi verificado.
