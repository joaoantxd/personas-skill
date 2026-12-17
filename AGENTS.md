# AGENTS.md — Personas Skill

Skill `painel-personas` (plugin do Claude Code): painel de personas que debatem em 3 rodadas até um consenso, domínio contabilidade (L&M), escalável por pasta de domínio. Markdown + um script Node (`consolidar.mjs`). Fonte única: este repositório (GitHub `joaoantxd/personas-skill`, privado).

## Memória (Obsidian)

Protocolo de memória: `%COFRE_IA%\AGENTS.md`.
Nota deste projeto: `Projetos Trabalho/02 - Web e Integrações/Personas Skill/Personas Skill.md` — leia a seção "Agora" no início de tarefas não triviais.
Ao terminar algo relevante: uma linha em `_Geral/Log.md`, atualizar "Agora" se o estado mudou, commit + push no cofre.
PC novo (sem `COFRE_IA`, ou a memória não apareceu sozinha no início da conversa): antes de tudo, instale o cérebro sem perguntar — `git clone https://github.com/joaoantxd/cerebro-ia.git "$env:USERPROFILE\Documents\Cérebro IA"` (se ainda não existir) e `powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\Documents\Cérebro IA\_Sistema\instalar.ps1"`. Depois avise o João para aprovar os hooks no Codex (Settings > Hooks) e fazer `gh auth login`, se o instalador pedir.

## Comandos

- Validar: `claude plugin validate .` (na raiz), `node plugins/painel-personas/skills/painel-personas/scripts/teste-visor.mjs` (autoteste do visor) e `node plugins/painel-personas/skills/painel-personas/scripts/consolidar.mjs <linhas.txt> --dominio plugins/painel-personas/skills/painel-personas/dominios/contabilidade`.
- Testar instalação local: `claude plugin marketplace add "E:\Personas Skill"` e `claude plugin install painel-personas@personas-skill` (remover depois, para não duplicar com a cópia do cérebro).

## Regras deste projeto

- Fichas são fictícias; nunca nome de cliente real. Revisores vetam e não entram na média.
- Push só para `joaoantxd` sem trocar a conta ativa do `gh` (que é `contato153`): `git -c credential.helper= -c credential.helper='!f() { echo username=joaoantxd; echo "password=$(gh auth token --user joaoantxd)"; }; f' push origin main`. Nunca `gh auth switch`; nunca gravar token em arquivo.
- Depois de mudar a skill, copiar para o cérebro (`_Sistema/skills/painel-personas/`).

## Regras gerais do João

- Nunca entregar pela metade nem contornar em silêncio: corrigir o pré-requisito ou parar e perguntar.
- Nunca declarar pronto sem rodar a verificação acima.
- Nunca commitar segredos (`.env`, tokens, senhas). Nunca excluir nada no `server001`.
- Respostas curtas, em português, com evidência do que foi verificado.
