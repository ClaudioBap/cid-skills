---
id: base-de-dados/isolamento-e-concorrencia
titulo: "Isolamento e concorrência"
seccao: "Base de dados"
paginas: [28, 29]
fonte: Dicionario-Boas-Praticas.pdf
verificado_em: 2026-12-16
editado_em: 2026-12-16
fontes_oficiais_consultadas_em: 2026-11-04
---

# Isolamento e concorrência

**Resumo:** Conhecer os níveis de isolamento e escolher explicitamente controlo otimista ou pessimista.

## Conteúdo

- Conhecer os níveis de isolamento (read committed, repeatable read, serializable) e o seu custo.
- Controlo otimista (coluna de versão) para conflitos raros; pessimista (locks) para disputa alta; prevenir e tratar deadlocks.

- Em read committed, um `UPDATE`, um `DELETE` ou um `SELECT ... FOR UPDATE` que encontra uma linha alterada por outra transação volta a avaliar a condição sobre a versão nova da linha. A documentação do PostgreSQL diz que este modo «is not sufficient for all cases»: uma decisão tomada com um valor lido antes pode já não valer quando se escreve.
- Em repeatable read e em serializable, a aplicação repete a transação inteira quando recebe uma falha de serialização (SQLSTATE 40001): «Applications using this level must be prepared to retry transactions due to serialization failures.»
- Os bloqueios tomam-se sempre pela mesma ordem: «The best defense against deadlocks is generally to avoid them by being certain that all applications using a database acquire locks on multiple objects in a consistent order.»

**Para uma skill:** cada escrita que lê antes de escrever diz o nível de isolamento e a estratégia de concorrência que usa (coluna de versão, bloqueio da linha ou restrição da base), e com repeatable read ou serializable a aplicação repete a transação ao receber o SQLSTATE 40001. Prova: um teste que corre duas transações em paralelo sobre a mesma linha e confirma que nenhuma atualização se perde.

## Fontes oficiais

*Ligações externas que apoiam esta entrada, consultadas a 2026-11-04. Não alteram o texto acima.*

- [Transaction Isolation (PostgreSQL)](https://www.postgresql.org/docs/current/transaction-iso.html) — Read committed, repeatable read, serializable; repetir após falha de serialização
- [Explicit Locking (PostgreSQL)](https://www.postgresql.org/docs/current/explicit-locking.html) — SELECT FOR UPDATE e prevenir deadlocks com ordem de locks consistente

*As duas páginas foram relidas a 2026-12-16, na documentação do PostgreSQL 19.*

> **Nota (fonte oficial):** No PostgreSQL, read committed é o nível por omissão, read uncommitted comporta-se como read committed, e repeatable read/serializable exigem que a aplicação repita transações (SQLSTATE 40001).

## Ver também

- [Corridas entre verificar e usar](../seguranca/corridas-entre-verificar-e-usar.md) (Segurança)
- [Isolamento por organização com segurança ao nível da linha (RLS)](isolamento-por-organizacao-com-rls.md) (Base de dados)

## Histórico

- **data não indicada**: antes, «**Para uma skill:** escolha de isolamento e de estratégia de concorrência explícita, não por omissão cega.» (PDF págs. 28, 29). Mudou porque o critério não dizia o que um teste tem de mostrar: nas notas às skills de 2026-11-18 a 2026-12-15, o revisor apontou defeitos de concorrência em várias voltas, e a documentação do PostgreSQL diz o que a aplicação tem de fazer em cada nível. Fonte: [Transaction Isolation (PostgreSQL 19)](https://www.postgresql.org/docs/current/transaction-iso.html). Confiança: media. Editado a 2026-12-16.

Fonte: págs. 28, 29 (Dicionario-Boas-Praticas.pdf)
