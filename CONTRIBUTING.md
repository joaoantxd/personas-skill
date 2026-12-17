# Como contribuir

Obrigado pelo interesse. Contribuições em português ou inglês são bem-vindas.

## Antes de abrir um pull request
1. Rode as verificações (precisa do Node.js; não há dependências para instalar):
   ```powershell
   node plugins/painel-personas/skills/painel-personas/scripts/teste-nucleo.mjs
   node plugins/painel-personas/skills/painel-personas/scripts/teste-visor.mjs
   node plugins/painel-personas/skills/painel-personas/scripts/validar-fichas.mjs --dominio marketing-design
   claude plugin validate .
   ```
2. Se mudou o comportamento, atualize o `CHANGELOG.md` e o README (os dois idiomas).

## Regras que não mudam
- **Personas são fictícias.** Nunca use nome de cliente, de pessoa real, CPF/CNPJ ou dado de trabalho. O CI barra os casos mais comuns.
- **Revisores vetam e não entram na média.** O mediador nunca vota.
- Contas (médias, ponderação) ficam em script, não no modelo.
- Domínios privados (de uma empresa, de um cliente) não entram aqui: use `~/.painel-personas/dominios/<nome>/`.

## Novas personas e domínios
Use `_modelo-ficha.md` e confira com `validar-fichas.mjs`. Veja o README, seção "Criar suas personas e domínios".

## Segurança
Não abra issue pública com segredo ou dado pessoal. Para um problema de segurança, abra uma issue pedindo contato privado, sem detalhes da falha.
