# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [1.3.0] - 2026-12-17

### Adicionado
- Idioma detectado sozinho: personas, revisores e mediador respondem no idioma do pedido (linha `Idioma da resposta:` nos briefs).
- Visor em inglês: tradução automática pelo idioma do navegador, botão PT | EN e `?lang=en` (`visor/i18n.js`); o visor reconhece "Recommended decision" do mediador.

## [1.2.0] - 2026-12-17

### Adicionado
- `scripts/validar-fichas.mjs`: confere cabeçalho, nomes, pesos, tamanho e arquivos de um domínio.
- `scripts/teste-nucleo.mjs`: autoteste da leitura de fichas, ponderação, linha de números, painéis e domínios.
- Estimativa de agentes (modo rápido e completo) na saída do `painel-config.mjs`; a skill avisa o usuário antes de rodar.
- GitHub Actions (`.github/workflows/ci.yml`): sintaxe, autotestes, validação do domínio de exemplo e varredura que barra segredo, CPF/CNPJ e domínio privado no repositório público.
- `CONTRIBUTING.md`, modelos de issue e `.gitattributes`.
- `examples/`: painel de demonstração com decisão e tabelas.

## [1.1.0] - 2026-12-17

### Adicionado
- Domínio padrão `marketing-design`: 36 personas fictícias em 5 blocos e 2 revisores (marca e legal; acessibilidade).
- Seleção automática (a IA escolhe quem entra a partir do catálogo) ou manual (tela Configurar); painéis Essencial, Equilibrado e Completo.
- Domínios locais em `~/.painel-personas/dominios/<nome>`, `_blocos.json` e `_paineis.json` por domínio, `painel-config.mjs --listar`.
- Com 3 ou mais variantes, as personas apontam as partes que aproveitam e o mediador monta uma versão combinada.
- Licença MIT, README em inglês e português.

### Alterado
- O domínio de contabilidade deixou o repositório público (fica só no computador do autor).

## [1.0.0] - 2026-12-17

### Adicionado
- Skill `painel-personas`: rodada 1 isolada, debate anônimo, rodada 3 só para quem diverge, mediador que não vota e revisores que vetam.
- Visor local (Acompanhar e Configurar), `consolidar.mjs` e marketplace do Claude Code.
