# Exemplo: painel de demonstração (caso fictício)

Decisão: qual **abertura de anúncio** usar para a "Padaria Estrela do Bairro" (padaria **fictícia**) lançar uma assinatura semanal de pães entregues em casa. Domínio `marketing-design`, painel padrão (seleção automática: 18 personas escolhidas pela IA + 2 revisores), **modo rápido** (só a rodada 1) e o mediador. Os números e textos abaixo são a saída real do painel, sem edição. É hipótese de um modelo, não dado de público real.

![Tela Acompanhar do visor com o painel concluído](../docs/visor-acompanhar.png)

## As 4 aberturas
- **A:** Pão quentinho na sua porta toda manhã, por R$ 49 por semana.
- **B:** Você ainda acorda cedo e vai buscar pão? A gente leva.
- **C:** Assinatura Estrela: 6 pães artesanais por semana. Cancele quando quiser.
- **D:** Sua manhã merece cheiro de pão feito às 5h. Receba amanhã.

## Números (saída do `consolidar.mjs`)
```
18 personas
                      A       B       C       D       
média geral           34.8    23.5    23.8    15.6    
média ponderada       34.9    24.3    23.2    16.3    
1ª escolha (nº)       11      3       3       1       
mais afasta (nº)      0       0       6       12      
maduros-e-acessibilidade (3)32.7    19.3    28      12.7    
adultos (8)           37.6    20.9    24.8    13.4    
especialistas (5)     32.8    34.8    20.4    24      
jovens (2)            32      12      22.5    7.5     
```

## Decisão do mediador (`mediador.md`)

**1. Consenso**
A lidera: média geral 34,8 e ponderada 34,9, contra B 24,3, C 23,2 e D 16,3 (ponderada). A teve 11 de 18 primeiras escolhas (B 3, C 3, D 1). D é a que mais afasta: 12 de 18; C afasta 6; A e B, nenhuma. Nos "Levo:", "Cancele quando quiser" (C) aparece em 15 das 18 reações e "R$ 49 por semana" (A) em 15. Só a rodada 1 foi feita (modo rápido): não há consenso "em todas as rodadas", só o da primeira.

**2. Dissensos por grupo**
- Especialistas (5): B vence A (34,8 contra 32,8) e D pontua mais (24,0) que no resto; valorizam gancho e marca. São profissionais de marketing, não o público da padaria: servem para ver alcance. A aderência por grupo não consta nas tabelas.
- Maduros e acessibilidade (3): A lidera (32,7), mas C sobe para 28,0 pela clareza do "6 pães" e do cancelamento; público real (entrega em casa), aderência não informada.
- Jovens (2): A 32,0, mas B cai a 12,0 e D a 7,5; só 2 pessoas, amostra fraca.
- Adultos (8): seguem a maioria (A 37,6).

**3. O que o debate mudou**
Nada: só a rodada 1, sem troca de voto nem números finais para comparar. As diferenças acima são da própria rodada 1.

**4. Vetos e alertas dos revisores**
- Marca e legal: A publicar com ajuste; B publicar com ajuste; C publicar; **D não publicar** (promessas de "5h" e "amanhã" sem prova). Sem guia de marca, não avaliou consistência.
- Acessibilidade: A e B publicar; C e D publicar com ajuste ("5h" vira "5 da manhã"; benefício antes do nome em C). Veto: nenhum, desde que a arte seja conferida na ferramenta (contraste, fonte, legenda e alt text não foram vistos).
Veto vigente: D, pelo revisor de marca e legal.

**5. Decisão recomendada**
A é a variante mais forte (34,9 contra 24,3 do segundo: diferença acima de 5 pontos), mas exige ajuste do revisor. Versão combinada: preço de A, transparência de C, entrega e área do revisor.
"Pão na sua porta por R$ 49 por semana: 6 pães artesanais, entrega antes das 7h no bairro e arredores. Cancele quando quiser."
- "R$ 49 por semana" (A): 15 personas.
- "Cancele quando quiser" (C): 15 personas.
- "6 pães artesanais" (C): 7 personas.
- Retirar "toda manhã" e "quentinho" (revisor de marca e legal; 6 personas levam "quentinho na sua porta", o ajuste vale mesmo assim sem comprovação) e descartar D.
Alternativa para especialistas e para quem prefere gancho: abrir com "A gente leva." de B (5 personas levam), depois o preço.

**6. O que o responsável precisa conferir e o limite**
Confirmar a área de entrega, o horário "antes das 7h" e se "quentinho" é sustentável. Conferir a arte na ferramenta. Tudo é hipótese de um mesmo modelo, com personas fictícias e sem dado real. Validar com teste A/B real, pela taxa de clique, Insights do Instagram e número de assinaturas e orçamentos pedidos.
