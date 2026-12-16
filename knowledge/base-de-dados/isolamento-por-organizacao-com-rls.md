---
id: base-de-dados/isolamento-por-organizacao-com-rls
titulo: "Isolamento por organização com segurança ao nível da linha (RLS)"
seccao: "Base de dados"
paginas: []
fonte: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html"
data_lancamento: null
confianca: media
verificado_em: 2026-12-16
---

# Isolamento por organização com segurança ao nível da linha (RLS)

**Resumo:** Num esquema partilhado por várias organizações, a base recusa as linhas das outras com políticas de segurança ao nível da linha: ligadas e forçadas em cada tabela, com a condição da organização numa política restritiva, e com a aplicação ligada por um papel que não lhes passa por cima.

## Conteúdo

O que a documentação do PostgreSQL 19 diz (lida a 2026-12-16; as páginas não trazem data):

- Com a segurança ao nível da linha ligada e sem política nenhuma, a tabela não mostra nem deixa mudar linhas: «If no policy exists for the table, a default-deny policy is used, meaning that no rows are visible or can be modified.»
- Há quem passe por cima: «Superusers and roles with the BYPASSRLS attribute always bypass the row security system when accessing a table.» O dono da tabela também, a não ser que a tabela leve `ALTER TABLE ... FORCE ROW LEVEL SECURITY`.
- `USING` filtra as linhas que já existem; `WITH CHECK` valida as linhas novas de um `INSERT` ou `UPDATE`, e uma linha que não passa dá erro. Sem `WITH CHECK`, vale a expressão de `USING` para as duas coisas.
- As políticas juntam-se «using either OR (for permissive policies, which are the default) or using AND (for restrictive policies)». Só com políticas restritivas nada se lê: «If only restrictive policies exist, then no records will be accessible.»
- Uma política pode valer só para um comando (`ALL`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`) e só para certos papéis (`TO`); por omissão vale para `PUBLIC`.
- As verificações de integridade não passam pelas políticas: «Referential integrity checks, such as unique or primary key constraints and foreign key references, always bypass row security to ensure that data integrity is maintained.» A documentação avisa que isto pode deixar sair informação por um canal encoberto: um `INSERT` recusado por uma chave única diz que o valor já existe.
- O que se aplica à tabela inteira fica de fora: «Operations that apply to the whole table, such as TRUNCATE and REFERENCES, are not subject to row security.»
- Uma política que consulta outra tabela com um sub-`SELECT` pode ter uma corrida: «such accesses can create race conditions that could allow information leakage if care is not taken.» As saídas que a página dá: `SELECT ... FOR SHARE` no sub-`SELECT`, uma função `SECURITY DEFINER`, ou um bloqueio `ACCESS EXCLUSIVE` na tabela consultada quando ela se altera.
- `row_security` a `off` não passa por cima das políticas: faz a consulta falhar com erro quando uma política ia filtrar o resultado. Serve para uma cópia de segurança não sair com linhas a menos sem ninguém dar por isso.

O que daqui se tira para um esquema com várias organizações *(interpretação)*:

- A aplicação liga-se com um papel que não é dono das tabelas, não é superutilizador e não tem `BYPASSRLS`; as migrações correm com outro papel. Com o dono a servir os pedidos e sem `FORCE`, as políticas não se aplicam a ninguém.
- A condição da organização vai numa política restritiva, com `USING` e `WITH CHECK`. Assim, uma política permissiva acrescentada mais tarde não abre linhas de outra organização.
- Uma chave única que tem de valer dentro de cada organização inclui a coluna da organização. Única só no valor, a recusa de um `INSERT` mostra a uma organização o que existe noutra.
- Uma tabela nova com a coluna da organização e sem a segurança ligada fica aberta a todas. A migração que cria a tabela liga e força a segurança no mesmo passo.

**Para uma skill:** num esquema partilhado por várias organizações, cada tabela com dados de uma organização tem a coluna da organização, a segurança ao nível da linha ligada e forçada e uma política restritiva por essa coluna com `USING` e `WITH CHECK`; a aplicação usa um papel sem `BYPASSRLS` que não é dono das tabelas; as chaves únicas incluem a organização. Prova *(interpretação)*: um teste com duas organizações, corrido com o papel da aplicação, em que a sessão de uma não lê, não altera, não apaga nem insere linhas da outra, e uma consulta ao catálogo que não encontra nenhuma tabela com a coluna da organização sem a segurança ligada.

## Ver também

- [Multi-inquilino (modelos de tenancy)](../produto/multi-inquilino.md) (Modularização e produtização)
- [Isolamento e concorrência](isolamento-e-concorrencia.md) (Base de dados)
- [Menor privilégio na base de dados](../seguranca/menor-privilegio-na-base-de-dados.md) (Segurança)
- [Autorização no servidor, negar por omissão](../seguranca/autorizacao-no-servidor.md) (Segurança)

## Fontes oficiais

*Lidas a 2026-12-16.*

- [PostgreSQL 19: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html): negação por omissão, quem passa por cima, `FORCE ROW LEVEL SECURITY`, verificações de integridade e canal encoberto, corridas em sub-`SELECT`, `row_security`
- [PostgreSQL 19: CREATE POLICY](https://www.postgresql.org/docs/current/sql-createpolicy.html): `USING` e `WITH CHECK`, políticas permissivas e restritivas, por comando e por papel

Fonte: as páginas acima, pedidas pelo Cláudio Baptista a 2026-12-16 depois da leitura das notas às skills (o revisor apontou defeitos de isolamento por organização em várias voltas). Não vem do PDF.
