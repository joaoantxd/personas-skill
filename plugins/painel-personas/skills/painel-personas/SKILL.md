---
name: painel-personas
description: Painel de personas fictícias que reagem sozinhas, debatem entre si em 3 rodadas e chegam a um consenso com mediador e vetos de revisores. Use para decidir entre variantes (legenda A/B, capa, preço, oferta, roteiro, nome de serviço, copy de site) antes de publicar ou lançar. O domínio padrão é marketing e design (campanhas, logos, layouts, copy, legendas, ofertas); outros domínios, como o de contabilidade do dono, ficam só no computador dele. Pedidos típicos "roda o painel", "testa essas capas com as personas", "qual legenda o público prefere", "focus group", "teste A/B com personas"; em inglês: "run the persona panel", "synthetic focus group", "which logo/caption/offer would people prefer". Resultado é hipótese do modelo, não dado real.
---

# Painel de personas (debate em 3 rodadas)

Personas são arquétipos **fictícios** feitos pelo mesmo modelo. O painel gera hipóteses e ajustes, não prova nada: validar com dado real (Insights, vendas, conversa com cliente). Nunca use nome de cliente real.

Pasta desta skill (chamada `RAIZ` abaixo): a "Base directory" informada ao carregar a skill.

## Antes de começar
1. **Domínio**: padrão `marketing-design`. Rode `node RAIZ/scripts/painel-config.mjs --listar` para ver os domínios disponíveis (os da skill em `RAIZ/dominios/` e os só deste computador em `~/.painel-personas/dominios/`); `--dominio` aceita o nome ou a pasta. Se o usuário citar outro domínio (por exemplo, contabilidade) e ele existir, use-o. Leia `<pasta-do-dominio>/_painel.md` (quem faz parte, para que serve, quando incluir cada bloco). Se o domínio não existir, pare e diga como criar (README do repositório).
2. **Decisão e variantes**: o que será decidido, as variantes (A/B/…; texto, ou caminho absoluto de imagem), a métrica da decisão (parar de rolar, clicar, pedir orçamento, entender, pagar) e o contexto (público, canal, data).
3. **Painel**: rode `node RAIZ/scripts/painel-config.mjs --dominio <dominio>` e use a saída (JSON): `selecao` (`auto` ou `manual`), `personas` (com `caminho` da ficha, que já vale a versão editada pelo usuário), `revisores`, `rodadas` (`[1]` = modo rápido), `modelo` e `limiteAgentes`. É o que o usuário escolheu na tela Configurar do visor; sem configuração, o padrão é ~18 personas + 2 revisores (≈20 agentes), só a rodada 1. O script imprime em stderr a **estimativa de agentes** (modo rápido e completo): diga esses números ao usuário e espere o aceite antes de disparar os agentes (o painel de 20 agentes custa caro; o completo, mais ainda). Se o script avisar que passa do limite de agentes, diga o número também. Só rode as rodadas 2 e 3 se a saída trouxer `[1,2,3]` ou se o usuário pedir; as 36 fichas, só se ele escolher o painel completo. `_painel.md` descreve os blocos e os revisores. Revisores entram sempre que a tabela do domínio mandar.
   - **`selecao: manual`**: use exatamente a lista `personas` da saída.
   - **`selecao: auto`** (padrão): a saída traz também `catalogo` (id, nome, bloco, aderência e resumo de cada ficha) e `limitePersonas`. Escolha você, a partir da decisão e do público dela, até `limitePersonas` personas do catálogo: cubra os públicos que a decisão atinge, inclua especialistas dos ofícios envolvidos (arte, texto, marca, tráfego, acessibilidade...) e pelo menos uma persona cética ou de baixa aderência. Diga ao usuário quem escolheu e por quê, em uma ou duas linhas, antes de rodar, e grave a lista em `<pasta-de-trabalho>/selecao.json` como `{"personas": ["id", ...]}`. A lista `personas` da saída é só a sugestão padrão.
4. Leia `RAIZ/_rubrica.md` (regras e formatos) e `RAIZ/_mediador.md`. Não leia as 36 fichas: cada agente lê só a sua.

## Idioma (detectado, sem configuração)
Veja em que idioma o usuário escreveu o pedido (e as variantes) e use esse idioma em tudo: o resumo para o usuário, o que as personas, os revisores e o mediador escrevem, e o rótulo das variantes. Em cada brief, acrescente a linha `Idioma da resposta: <idioma>` (por exemplo, "inglês"). A linha de números e o formato da rubrica não mudam. As fichas e os nomes dos grupos ficam em português, porque as personas são brasileiras: se a decisão for para outro país, diga isso no limite ("hipótese de público brasileiro"). O visor traduz sozinho a tela, pelo idioma do navegador (botão PT | EN no topo, ou `?lang=en`); o texto das personas aparece no idioma em que foi escrito.

## Pasta de trabalho
Crie uma pasta nova por painel (ex.: `painel-AAAA-MM-DD-hhmm`, no diretório temporário da sessão) com `rodada1/`, `revisores/` e, só se for rodar, `rodada2/` e `rodada3/`. O visor lê exatamente estes nomes: `selecao.json` (só no modo automático), `rodadaN/<id>.md` (uma resposta por persona), `revisores/<id-do-revisor>.md` e `mediador.md`.

## Visor (antes da rodada 1)
- Logo depois de criar a pasta de trabalho e antes de disparar os agentes, rode em segundo plano `node RAIZ/scripts/painel-visor.mjs <pasta-de-trabalho> --dominio RAIZ/dominios/<dominio>` (se já houver um visor no ar na mesma porta, por exemplo o de configuração, o novo pede para ele sair e assume o lugar): abre no navegador uma tela local (127.0.0.1) que mostra as personas respondendo, as médias, os revisores, o mediador e a decisão. Tem também a aba **Configurar** (personas do painel, rodadas, modo, modelo e edição das fichas, gravados em `~/.painel-personas`). O visor fica aberto até o painel decidir e se desliga 10 min depois; não gasta tokens. Se a porta 4173 estiver ocupada, use `--porta`. Para rever um painel gravado, use `--reproduzir`.

## Rodada 1: reação isolada (obrigatória; é o "modo rápido")
- Um agente por persona (ferramenta Agent, `model: sonnet`, todos em paralelo, uma única mensagem).
- Prompt de cada agente: caminho da ficha, a rubrica (regras e formato de resposta), o contexto, as variantes, **ordem embaralhada por agente** (alterne a ordem; em decisão importante, use duas ordens e confira se o resultado muda), e a instrução de **ler a ficha e, se for imagem, ler o arquivo com Read**. Não diga qual variante o João prefere nem quais são as outras personas.
- Cada agente responde no formato da rubrica, com a linha `id | A:x B:x ...`, e **grava a resposta inteira** em `<pasta-de-trabalho>/rodada1/<id>.md` (ferramenta Write) e devolve só "ok <id>": assim as reações não passam pelo contexto do orquestrador.
- Revisores em paralelo, com a ficha em `revisores/` e o mesmo estímulo; veredito deles não entra na média. Cada revisor **grava o parecer** em `<pasta-de-trabalho>/revisores/<id-do-revisor>.md` (é o que o visor mostra).
- Rode `node RAIZ/scripts/consolidar.mjs <pasta-de-trabalho>/rodada1 --dominio RAIZ/dominios/<dominio>` (aceita também um arquivo de linhas) para a média geral, ponderada por aderência, por bloco, contagem de primeiras escolhas e "mais afasta". Não calcule média de cabeça.
- **Modo rápido**: pare aqui e entregue a tabela, os pontos que aparecem em 2+ personas, os vetos e o limite.

## Rodada 2: debate cruzado
- Gere as reações anônimas: `node RAIZ/scripts/consolidar.mjs <pasta>/rodada1 --dominio ... --anonimizar <pasta>/reacoes-r1.md` (embaralha, troca o id por R01, R02… e grava `.mapa.json`). Para cada persona, um agente novo recebe: a própria ficha, o arquivo anônimo (diga qual Rnn é a dela, para ignorar) e o caminho para gravar em `<pasta>/rodada2/<id>.md`. Peça: manter ou mudar o voto, números novos, e o porquê em até 80 palavras, dizendo qual argumento alheio pesou. **Com 3 ou mais variantes**, peça também as partes de cada variante que a persona aproveitaria (gancho, preço, tom, imagem, frase): o orquestrador junta as mais citadas numa síntese, que vai ao mediador e é o ponto de partida da rodada 3. Quem muda tem que apontar o argumento; quem mantém não precisa ceder.
- Reaplique `consolidar.mjs` nos números novos e compare com a rodada 1.
- **Convergiu** se uma variante é a primeira escolha de pelo menos 70% das personas votantes e lidera a média por 8 pontos ou mais. Se convergiu, vá para a rodada 4 (mediador).

## Rodada 3 (só se não convergiu): pontos de divergência
- O orquestrador resume em 2 a 3 pontos o que separa os grupos (ex.: "clareza para leigo x chamar atenção no feed").
- Só as personas que divergem da maioria respondem de novo, com os pontos, uma última vez (≤60 palavras: cede, mantém ou propõe ajuste na variante). Não rode uma 4ª rodada de debate.

## Rodada final: mediador
- Tabela final: o **último voto de cada persona** (rodada 3, senão 2, senão 1). Copie para `<pasta>/final/` o arquivo mais recente de cada persona e rode o `consolidar.mjs` nela; é a mesma conta da linha "Final" do visor. A média da rodada 3 sozinha é parcial (só quem divergiu).
- Agente separado (`model: sonnet`; `opus` só se a decisão for cara), que **nunca vota**, seguindo `RAIZ/_mediador.md`. Recebe as tabelas de cada rodada e a final, as mudanças de voto com os motivos, os vetos dos revisores e o contexto. Ele **grava a resposta** em `<pasta-de-trabalho>/mediador.md`; é isso que o visor mostra como resumo e decisão.
- Entrega: consenso, dissensos por grupo (blocos), vetos dos revisores, decisão recomendada com ajustes concretos, o que o dono precisa conferir e o limite.
- **O painel só termina com uma decisão**: se o mediador não trouxe o item "Decisão recomendada", peça de novo antes de encerrar. O visor mostra essa decisão em destaque no fim (ou avisa "Sem decisão").
- O orquestrador repassa o resultado ao usuário em português, curto, com a tabela e o que mudou entre as rodadas.

## Regras de custo
- Custo aproximado: rodada 1 = 1 agente por persona (+ revisores); rodada 2 = de novo um por persona, com mais texto na entrada; rodada 3 = só quem diverge; mediador = 1. Padrão (≈18 + 2 revisores, rodada 1) ≈ 20 agentes. Painel completo de 36 com 3 rodadas ≈ 75 a 95 agentes (~7 milhões de tokens no teste de 17/12/2026): só se o usuário pedir; diga antes o número de agentes.
- Use o **modo rápido** ou o painel reduzido quando a decisão for reversível (legenda, hashtag). Rodadas 2 e 3 só se o usuário pedir ou se a rodada 1 vier dividida (nenhuma variante com 70% das primeiras escolhas); no teste das capas D x C elas não mudaram nenhum voto.
- Imagens: passe só o arquivo da variante (caminho absoluto), não o vídeo.
- Não repita a rodada 1 por querer "mais um palpite": o mesmo modelo dá a mesma resposta; mude o estímulo ou o painel.

## Limites (sempre dizer no fim)
Mesmo modelo para todas as personas, então as vozes não são independentes de verdade e o debate tende a empurrar para o consenso. Personas são hipótese, não amostra. Se o debate quase não mexeu nos números, avise: a rodada 2 só acrescenta se mudou voto ou trouxe argumento novo.

## Adicionar persona ou domínio
Nova persona: copie `RAIZ/_modelo-ficha.md` para a pasta do bloco e preencha. Confira com `node RAIZ/scripts/validar-fichas.mjs --dominio <nome>` (cabeçalho, nomes, pesos, tamanho). Novo domínio: crie `<nome>/` com `_painel.md`, pastas de blocos, `revisores/` e, opcionais, `_blocos.json` (nome de cada bloco na tela) e `_paineis.json` (painéis prontos: Essencial, Equilibrado, Completo ou outros nomes, cada um com a cota de personas por bloco). Para um domínio só deste computador (não vai ao GitHub), use `~/.painel-personas/dominios/<nome>/`; nada mais muda.
