<div align="center">

# 🎭 Personas Skill: painel de personas e focus group sintético para o Claude Code

**Um painel de personas fictícias que reage às suas ideias, debate entre si e entrega uma decisão.**

A skill `painel-personas` (plugin do Claude Code) é um **focus group sintético** e **painel de personas** multiagente para marketing, design e UX: ajuda a escolher entre campanhas, logos, layouts, legendas, ofertas e textos **antes** de publicar, como um teste A/B com IA e 36 usuários simulados. Serve para pesquisa de mercado, teste de copy e de anúncio, ideias de otimização de conversão e pesquisa com usuários (UX research) sem montar um painel de pessoas: uma ferramenta de marketing com IA que roda dentro do Claude Code.

![Plugin](https://img.shields.io/badge/Claude%20Code-plugin-D97757?style=flat-square)
![Domínio](https://img.shields.io/badge/domínio-marketing%20e%20design-2457D6?style=flat-square)
![Personas](https://img.shields.io/badge/personas-36%20%2B%202%20revisores-146C43?style=flat-square)
![Node](https://img.shields.io/badge/Node.js-sem%20dependências-5FA04E?style=flat-square)
![Licença](https://img.shields.io/badge/licença-MIT-blue?style=flat-square)
![Visor](https://img.shields.io/badge/visor-localhost-7C3AED?style=flat-square)

**Português** · [English](README.md)

</div>

---

## O que é

Você traz **duas ou mais opções** (três legendas, cinco logos, quatro aberturas de vídeo) e o Claude monta um painel de pessoas fictícias: consumidores de vários perfis, pessoas com baixa visão ou daltonismo, compradores de empresa e especialistas de marketing e design. Cada uma reage **sozinha**, depois lê as reações das outras, pode mudar de ideia e escolher as **partes que mais gostou de cada opção**. No fim, um mediador entrega **uma decisão**, com os ajustes concretos e o que ainda precisa ser conferido com dado real.

> [!IMPORTANT]
> O painel gera **hipóteses**, não prova. Todas as personas são o mesmo modelo de IA, então as vozes não são independentes de verdade e o debate tende a empurrar para o consenso. Confirme com dado real: métricas da plataforma, vendas, conversa com cliente.

## Como funciona

```mermaid
flowchart LR
    A[Você traz a decisão<br/>e as opções] --> B[A IA escolhe quem<br/>entra no painel]
    B --> C[Rodada 1<br/>cada persona reage<br/>isolada]
    C --> D{Convergiu?<br/>70% na mesma 1ª escolha<br/>e 8 pontos de vantagem}
    D -- sim --> F
    D -- não --> E[Rodada 2: debate anônimo<br/>Rodada 3: só quem diverge]
    E --> F[Mediador<br/>nunca vota]
    F --> G[Decisão recomendada<br/>+ vetos dos revisores]
```

1. **Rodada 1 (modo rápido, é o padrão).** Um agente por persona reage isolado, com a ordem das opções embaralhada. Dá probabilidade de agir para cada opção e conta qual parte gostou.
2. **Rodada 2 (opcional).** Cada persona lê as reações **anônimas** das outras e mantém ou muda o voto, dizendo por quê.
3. **Rodada 3 (só se não convergiu).** Só quem diverge responde sobre os pontos de divergência.
4. **Mediador.** Um agente separado, que nunca vota, resume o consenso, os conflitos por grupo e o que o debate mudou.
5. **Revisores.** Dois revisores vetam o que não pode ir ao ar (marca, direitos e publicidade; acessibilidade). Eles **não entram na média**: bloqueiam até o ajuste.

As contas (médias, ponderação por aderência, primeiras escolhas) são feitas por script, não pelo modelo, porque o modelo erra conta.

## Instalar

Precisa do [Claude Code](https://claude.com/claude-code) e do [Node.js](https://nodejs.org) (os scripts não têm dependências; foram testados no Node 24).

```text
/plugin marketplace add joaoantxd/personas-skill
/plugin install painel-personas@personas-skill
```

Ou, no terminal:

```powershell
claude plugin marketplace add joaoantxd/personas-skill
claude plugin install painel-personas@personas-skill
```

Para testar a partir de uma pasta local, use o caminho da pasta no lugar de `joaoantxd/personas-skill`. Para remover: `claude plugin uninstall painel-personas@personas-skill`.

## Usar

Peça em linguagem natural, com os arquivos ou os textos das opções:

- "Roda o painel de personas nessas 3 capas." (anexe as imagens)
- "Painel rápido: qual dessas 4 legendas funciona melhor para o público de academia?"
- "Testa esses 5 logos com o painel completo."
- "Qual dessas ofertas as mães de 30 a 40 anos preferem? Pega o que cada uma tem de melhor."

Quando começa, o Claude diz **quem escolheu** para o painel e abre a tela de acompanhamento no navegador. Ao final, entrega a tabela, o consenso, os vetos e a **decisão recomendada**.

### Quem participa: a IA escolhe ou você escolhe

| Modo | Como funciona |
|---|---|
| **A IA escolhe** (padrão) | O Claude lê o resumo das 36 fichas, escolhe os públicos e os especialistas que a decisão atinge (inclui pelo menos um cético) e diz a lista antes de rodar. |
| **Eu escolho** | Vale a lista que você marcou na tela **Configurar**: um painel pronto ou persona por persona. |

### Painéis prontos

Escolha na tela **Configurar** (os nomes são só rótulos; você pode criar outros):

| Painel | Tamanho | Para quê |
|---|---|---|
| **Essencial** | ~18 personas + 2 revisores | Rápido e barato. Decisão reversível: legenda, hashtag, post. |
| **Equilibrado** | ~27 personas + 2 revisores | Mais cobertura de público e de especialistas. Campanha. |
| **Completo** | 36 personas + 2 revisores | Decisão cara ou polêmica: logo, posicionamento, lançamento. |

> [!TIP]
> **Custo.** Cada persona é um agente. O padrão (Essencial, só rodada 1) usa cerca de 20 agentes. As rodadas 2 e 3 dobram ou triplicam isso e só valem a pena se a rodada 1 vier dividida. Em um teste real as rodadas 2 e 3 mudaram 5 votos em 18 personas; em outro, nenhum em 36. O limite de agentes é configurável.

## Visor e configuração (localhost)

Ao rodar um painel, o Claude abre `http://127.0.0.1:4173`. A tela roda **só no seu computador**, não gasta tokens e não usa IA.

| Aba | O que mostra |
|---|---|
| **Acompanhar** | As personas respondendo em tempo real, as tabelas de cada rodada, a média das rodadas, o resultado **Final** (último voto de cada persona), o resultado por grupo, os revisores, o resumo do mediador e a **Decisão** em destaque. |
| **Configurar** | Quem participa (IA escolhe ou você escolhe), painéis prontos, rápido ou completo, limite de agentes, modelo e **edição das fichas** (alterar, criar e reverter). |

![Aba Acompanhar do visor, com um painel de demonstração concluído](docs/visor-acompanhar.png)

Uma execução real completa (padaria fictícia, 4 aberturas de anúncio, 18 personas + 2 revisores) está em [`examples/padaria-demo.md`](examples/padaria-demo.md).

O visor fica aberto até o painel decidir e se desliga sozinho 10 minutos depois. Suas escolhas e fichas editadas ficam em `~/.painel-personas`, então **sobrevivem a atualizações** da skill.

Para abrir só a configuração: `node scripts/painel-visor.mjs --dominio marketing-design` (na pasta da skill). Para rever um painel gravado, acrescente a pasta de trabalho e `--reproduzir`.

> [!NOTE]
> O visor só atende em `127.0.0.1`, recusa pedidos de outros sites e só lê a pasta de trabalho do painel.

## As personas

36 fichas **fictícias** (nenhuma é pessoa real nem cliente) em 5 blocos, mais 2 revisores. Cada ficha diz quem a pessoa é, quanto ganha, o que ocupa a cabeça dela agora, como consome mídia, o que a faz parar, o que a faz rolar embora e **o que ela não sabe** (para a IA não virar especialista no meio da simulação).

| Bloco | Pessoas | Para decisões sobre |
|---|---|---|
| **Jovens consumidores** (6) | Universitária, gamer, adolescente, técnico de TI, mãe jovem, frequentador de academia | Conteúdo em vídeo curto, humor, preço baixo |
| **Adultos consumidores** (8) | Mãe, pai, profissional urbana, recém-casado, professora, motorista de aplicativo, enfermeira, vendedor | Oferta ao consumidor comum, varejo, serviço |
| **50+ e acessibilidade** (6) | Aposentada, aposentado, baixa visão, daltônico, leitor de tela (cego), TDAH | Toda peça: acham erro de contraste e de leitura |
| **Donos e compradores B2B** (6) | Dono de empresa, gerente de marketing, fundador de startup, dentista, comprador industrial, lojista de moda | Venda de serviço ou produto para empresa |
| **Especialistas** (10) | Direção de arte, redação, estratégia de marca, social media, UX, tráfego pago, edição de vídeo, identidade visual, conversão, pesquisa de consumo | Craft, clareza, coerência de marca, potencial de conversão |
| **Revisores** (2) | Marca e legal (CDC e CONAR); acessibilidade (WCAG) | Vetam; não entram na média |

Especialistas **opinam do ofício, não representam o público**: o que o público para para ver nem sempre é o que o diretor de arte aprova. O mediador explica esse conflito.

## Idioma

Não há nada para configurar: o Claude **detecta o idioma em que você escreve** e as personas, os revisores e o mediador respondem nele (a linha de números e o formato não mudam). A tela do visor segue o idioma do navegador (botão **PT | EN** no topo, ou `?lang=en`). As fichas e os nomes dos grupos ficam em português, porque as personas são brasileiras: numa decisão para outro país, o painel avisa que o resultado é hipótese de público brasileiro.

## Criar suas personas e domínios

**Editar ou criar uma persona:** pela tela Configurar, ou copie `_modelo-ficha.md` para a pasta do bloco. O cabeçalho (`id`, `nome`, `bloco`, `aderencia`, `resumo`...) é o que os scripts leem; `aderencia` (alta, media, baixa, nenhuma) é o peso na média.

**Criar um domínio novo** (por exemplo, RH, saúde, contabilidade):

```text
dominios/<nome>/
  _painel.md        para que serve, blocos e quando incluir cada um
  _blocos.json      nome de cada bloco na tela        (opcional)
  _paineis.json     painéis prontos e cota por bloco  (opcional)
  <bloco>/*.md      fichas (pasta = valor de "bloco:")
  revisores/*.md    1 ou 2 revisores
```

Confira com `node scripts/painel-config.mjs --listar` e `node scripts/consolidar.mjs <linhas.txt> --dominio <nome>`.

**Domínio só seu, fora do GitHub:** coloque a mesma pasta em `~/.painel-personas/dominios/<nome>/`. Ele aparece no `--listar` e funciona em qualquer projeto, sem entrar no repositório. É assim que o autor mantém o domínio de contabilidade do trabalho.

## Estrutura do repositório

```text
.claude-plugin/marketplace.json
plugins/painel-personas/
  .claude-plugin/plugin.json
  skills/painel-personas/
    SKILL.md             o roteiro que o Claude segue
    _rubrica.md          regras e formato de resposta das personas
    _mediador.md         formato da decisão
    _modelo-ficha.md     modelo para novas personas
    scripts/             consolidar, painel-config, painel-visor, validar-fichas, testes, lib-painel (Node)
    visor/               telas do localhost (Acompanhar e Configurar)
    dominios/marketing-design/
```

## Desenvolvimento

```powershell
claude plugin validate .
node plugins/painel-personas/skills/painel-personas/scripts/teste-nucleo.mjs
node plugins/painel-personas/skills/painel-personas/scripts/teste-visor.mjs
node plugins/painel-personas/skills/painel-personas/scripts/validar-fichas.mjs --dominio marketing-design
node plugins/painel-personas/skills/painel-personas/scripts/painel-config.mjs --dominio marketing-design
```

O `teste-nucleo` cobre a leitura das fichas, a ponderação e a linha de números; o `validar-fichas` confere as fichas de um domínio. Uma GitHub Action roda tudo isso e barra segredo e domínio privado. Veja o [CONTRIBUTING.md](CONTRIBUTING.md) e o [CHANGELOG](CHANGELOG.md).

O autoteste do visor sobe o visor numa porta livre com uma pasta de trabalho falsa e confere o total esperado, o voto final e a rota de encerrar.

## Limites

- As personas são o **mesmo modelo** vestido de pessoas: não são amostra nem pesquisa de mercado.
- O debate pode empurrar para um falso consenso; se ele quase não mexeu nos números, o mediador avisa.
- O revisor de marca e legal **não é aconselhamento jurídico**; o de acessibilidade não mede contraste com instrumento.
- As fichas têm 240 a 350 palavras: são arquétipos, não retratos completos. Ajuste-as com dado real quando tiver.

## Licença

[MIT](LICENSE): você pode usar, copiar, modificar e distribuir, inclusive em projeto comercial, mantendo o aviso de copyright. As personas são fictícias e o painel é fornecido sem garantia.

---

<div align="center">

Feito por João Antonio · use como hipótese, confirme com dado real.

</div>
