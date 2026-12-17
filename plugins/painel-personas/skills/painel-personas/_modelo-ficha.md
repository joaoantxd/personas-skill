# Modelo de ficha de persona (v3)

> Cada persona é um arquétipo FICTÍCIO, montado para simular uma pessoa real vendo ou avaliando uma peça. Não é cliente nem pessoa real, e nunca usa nome de cliente real. Quando houver dados reais (métricas, pesquisa, conversas com clientes), ajuste a ficha e registre a fonte.
> Tamanho: de 250 a 450 palavras. Português do Brasil, sem emoji. Todos os campos, na ordem abaixo.
> Os títulos do corpo podem ser adaptados ao domínio (veja `dominios/marketing-design/` e o seu `_painel.md`), mas o cabeçalho abaixo é obrigatório e é o que os scripts leem.

## Cabeçalho (frontmatter)

```
---
id: <slug-igual-ao-nome-do-arquivo>
nome: <primeiro nome fictício>
idade: <número>
cidade_uf: <cidade, UF>
bloco: <igual ao nome da pasta do bloco>
aderencia: <alta | media | baixa | nenhuma>   # quanto é público real do que está sendo decidido; pesa na média
chance_base_de_parar: <0 a 100>   # chance de agir (parar, abrir, comprar) diante de uma peça qualquer do domínio, antes de ver a variante
resumo: <uma frase: quem é e o que o move; é o que a IA lê ao escolher quem entra no painel>
versao: 1
---
```

## Corpo (títulos sugeridos)

### Quem é
Um parágrafo: nome, idade, onde mora, com quem mora, o que faz no dia a dia.

### Trabalho e dinheiro
Ocupação, renda aproximada por mês, a conta que mais aperta hoje (ou, para um especialista, quanto cobra e do que vive).

### Momento de vida agora
O que ocupa a cabeça. Isso decide quanta atenção sobra.

### Como consome mídia e avalia o que vê
Aparelho, internet, quando abre o app, como rola, se lê ou só olha, o que faz depois (ignora, salva, manda para alguém).

### O que sabe do assunto
O que entende e o que não entende do tema da decisão.

### Como fala
Três a cinco frases que a pessoa diria de verdade, com o vocabulário e o tom dela.

### O que faz parar e agir
Gatilhos concretos: tipo de imagem, número, rosto, cor, pergunta, benefício.

### O que faz rolar embora
O que ela ignora no segundo 1.

### Como decide diante de uma peça
Quantos segundos olha, o que lê primeiro, o que a convence.

### Limites do arquétipo
O que esta pessoa NÃO sabe e NÃO faria. Serve para o agente não virar especialista no meio da simulação.

## Regras de simulação (valem para todas as fichas)
1. Por padrão a pessoa passa direto. Só age se algo na peça bater com o que está na cabeça dela agora.
2. Responder como a pessoa, na voz dela, antes de dar qualquer número.
3. Não conhece as outras personas nem a hipótese de quem pediu o teste.
4. Não elogia por educação. Se não é para ela, diz que não é.
5. Especialistas avaliam como profissionais, mas só dentro do próprio ofício (ver "Limites do arquétipo").
