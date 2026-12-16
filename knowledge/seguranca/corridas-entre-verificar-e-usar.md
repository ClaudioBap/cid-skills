---
id: seguranca/corridas-entre-verificar-e-usar
titulo: "Corridas entre verificar e usar"
seccao: "Segurança"
paginas: []
fonte: "https://cwe.mitre.org/data/definitions/367.html"
data_lancamento: 2026-10-28
confianca: alta
verificado_em: 2026-12-16
---

# Corridas entre verificar e usar

**Resumo:** Um fluxo que verifica um estado e só depois age sobre ele (um token por usar, um limite, um fator de autenticação) pode ser ultrapassado por dois pedidos ao mesmo tempo. A verificação e a ação fazem-se numa só operação atómica, e a prova é um teste com pedidos em paralelo.

## Conteúdo

- A falha, como a MITRE a descreve na CWE-367: «The product checks the state of a resource before using that resource, but the resource's state can change between the check and the use in a way that invalidates the results of the check.» A CWE-362 fala da janela: «a timing window exists in which the shared resource can be modified by another code sequence operating concurrently.»
- As mitigações da CWE-367: o bloqueio toma-se antes da verificação («Ensure that locking occurs before the check, as opposed to afterwards»); quando as operações não podem ser atómicas, encurta-se o tempo entre verificar e usar; e volta-se a verificar depois de usar.
- O ASVS 5.0.0 pede o mesmo em três requisitos:
  - 15.4.2 (nível 3): as verificações ao estado de um recurso e as ações que dependem delas são «performed as a single atomic operation to prevent time-of-check to time-of-use (TOCTOU) race conditions»;
  - 2.3.3 (nível 2): há transações ao nível da lógica de negócio, de modo que «either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state»;
  - 2.3.4 (nível 2): há bloqueios ao nível da lógica de negócio, para que os recursos de quantidade limitada não se reservem duas vezes («cannot be double-booked by manipulating the application's logic»).
- Um token de reposição ou de convite é de uso único. A OWASP: «Single use and expire after an appropriate period» e «Invalidated after they have been used».

Onde isto aparece numa aplicação web *(interpretação)*:

- Token ou código de uso único (convite, reposição, confirmação de email, entrada de uso único): consome-se com uma só escrita condicional, por exemplo `UPDATE ... SET usado_em = now() WHERE id = ? AND usado_em IS NULL`, e decide-se pelo número de linhas alteradas. Ler primeiro e marcar depois deixa dois pedidos usarem o mesmo token.
- Limites e unicidade (uma inscrição por pessoa, um lugar, um nome por organização): quem garante é uma restrição da base, e a aplicação trata o erro da restrição. Um `SELECT` antes do `INSERT` não garante nada com dois pedidos em paralelo.
- Mudanças na conta (trocar ou repor o autenticador, mudar o papel, sair): a verificação e a mudança ficam na mesma transação, com a linha da conta bloqueada (`SELECT ... FOR UPDATE`), para um pedido que chega a meio não usar o estado antigo.
- Uma sessão, um cookie ou um registo por partição: o que é criado «se ainda não existe» cria-se com uma escrita que a base recusa em duplicado, e não com uma leitura seguida de escrita.

**Para uma skill:** cada fluxo que verifica um estado e depois age sobre ele (token de uso único, limite, unicidade, troca de fator, mudança de papel) faz as duas coisas numa só operação atómica, ou com o bloqueio tomado antes da verificação, e a unicidade fica numa restrição da base. Prova: um teste que lança o mesmo pedido em paralelo, pelo menos duas vezes ao mesmo tempo, e confirma um só efeito.

## Ver também

- [Um link enviado por email nunca dá sessão](links-por-email-sem-sessao.md) (Segurança)
- [Sessões robustas](sessoes-robustas.md) (Segurança)
- [Isolamento e concorrência](../base-de-dados/isolamento-e-concorrencia.md) (Base de dados)
- [Idempotência e processamento fiável](../fiabilidade/idempotencia-e-processamento-fiavel.md) (Fiabilidade e resiliência)

## Fontes oficiais

*Lidas a 2026-12-16.*

- [CWE-367: Time-of-check Time-of-use (TOCTOU) Race Condition](https://cwe.mitre.org/data/definitions/367.html) (CWE 5.0, 2026-10-28): a descrição e as mitigações
- [CWE-362: Concurrent Execution using Shared Resource with Improper Synchronization](https://cwe.mitre.org/data/definitions/362.html): a janela de tempo
- [OWASP ASVS 5.0.0, V15 Secure Coding and Architecture](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x24-V15-Secure-Coding-and-Architecture.md): 15.4.2
- [OWASP ASVS 5.0.0, V2 Validation and Business Logic](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x11-V2-Validation-and-Business-Logic.md): 2.3.3 e 2.3.4
- [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html): tokens de uso único
- [PostgreSQL 19: Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html): `SELECT ... FOR UPDATE`

Fonte: as páginas acima, pedidas pelo Cláudio Baptista a 2026-12-16 depois da leitura das notas às skills (o revisor apontou corridas em fluxos de autenticação em várias voltas). Não vem do PDF.
