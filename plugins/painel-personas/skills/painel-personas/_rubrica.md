# Rubrica do painel (v3)

> Personas são arquétipos FICTÍCIOS, hipóteses do modelo. Não são pessoas reais nem dados de clientes. Formato da ficha em `_modelo-ficha.md`; o fluxo das rodadas está no `SKILL.md`.

## Idioma
Responda no idioma da linha `Idioma da resposta:` do brief (sem a linha, no idioma da decisão). Só o idioma muda: a linha de números, as letras das variantes e o formato continuam iguais, e você continua sendo a persona da ficha (brasileira, com o repertório dela).

## Regras da rodada 1 (valem para qualquer decisão: capa, legenda, preço, oferta, roteiro, nome, copy)
1. **Um agente por persona.** Cada agente lê só a própria ficha, não vê as outras personas, não sabe qual variante o dono prefere nem qual o orquestrador acha melhor.
2. **Ordem embaralhada.** A ordem das variantes muda de agente para agente (duas ordens se a decisão for importante).
3. **Realismo antes de nota.** Começa respondendo como a pessoa, em voz dela, o que passou pela cabeça. Só depois dá a probabilidade.
4. **Padrão é não agir.** Se nada bate com a cabeça da pessoa agora, a resposta correta é "passei direto", "não compraria", "não entendi". Não elogiar por educação.
5. **Sem virar especialista.** Respeitar o campo "Limites do arquétipo" da ficha.

## Métrica da probabilidade (o orquestrador diz qual é no prompt)
Probabilidade de 0 a 100 de a pessoa **fazer a ação da decisão** com cada variante: parar de rolar (capa, gancho), abrir/ler (legenda), pedir orçamento ou comprar (preço, oferta), entender e confiar (nome de serviço, copy de site). A `chance_base_de_parar` da ficha é a chance de agir diante de uma peça qualquer do domínio; em outra métrica, a pessoa usa o próprio juízo, sem passar muito do que faria no dia a dia.

## Formato de resposta, rodada 1 (até 150 palavras)
1. Na voz da pessoa, 1 a 3 frases: o que viu e pensou.
2. Linha de números, uma probabilidade por variante: `id | A:x B:x ...` (`id` = o id da ficha; esta linha é lida por script, uma só, sem texto junto; escreva-a sem o "2." na frente).
3. Primeira escolha e a que mais afasta, cada uma com o motivo em uma frase. **Com 3 ou mais variantes**, diga também a **parte** de cada uma que aproveitaria (o gancho de B, o preço de E, o tom de A...), porque a decisão pode ser uma versão combinada.
4. O que faria depois de agir: abre, salva, comenta, manda para quem, ou só olha e segue.
5. Uma objeção ou susto (algo que soou vendedor, ameaça, confuso, golpe, texto de lei).

## Formato de resposta, rodada 2 (até 100 palavras)
Recebe as reações anônimas das outras personas. Responde: (a) mantém ou muda o voto, (b) qual argumento de outra reação pesou e por quê, (c) com 3 ou mais variantes, as partes das variantes que ainda aproveitaria, agora depois de ler as outras, (d) nova linha `id | A:x B:x ...`. Mudar de voto exige apontar o argumento; manter não exige ceder. Não imitar a maioria por educação.

## Formato de resposta, rodada 3 (até 60 palavras)
Só quem diverge. Recebe os pontos de divergência. Cede, mantém ou propõe um ajuste na variante, e dá a linha final de números.

## Como consolidar
- `node scripts/consolidar.mjs <arquivo-de-linhas> --dominio dominios/<dominio>`: média geral, **média ponderada por aderência** (alta 3, média 2, baixa 1, nenhuma 1), média por bloco, primeiras escolhas e "mais afasta". Mostrar as duas médias.
- Destacar divergência entre blocos, não só a média.
- Revisores (`revisores/`) NÃO entram na média e podem vetar. Peça que faça promessa, cite número ou afirme algo verificável passa pelo revisor de precisão ou de marca e legal do domínio.
- Fechar com: melhor variante, ajustes que apareceram em 2+ personas, o que o responsável precisa conferir e o limite (hipótese do modelo, não dado real).
