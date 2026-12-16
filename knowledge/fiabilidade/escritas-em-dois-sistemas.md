---
id: fiabilidade/escritas-em-dois-sistemas
titulo: "Escritas em dois sistemas"
seccao: "Fiabilidade e resiliência"
paginas: []
fonte: "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html"
data_lancamento: null
confianca: media
verificado_em: 2026-12-16
---

# Escritas em dois sistemas

**Resumo:** Uma operação que escreve na base de dados e noutro sistema (um fornecedor de identidade, uma fila, um serviço de email, uma API externa) não tem uma transação que cubra os dois. Decide-se a ordem, o que acontece se falhar a meio e como se retoma: com uma outbox gravada na mesma transação, ou com uma compensação que se pode repetir.

## Conteúdo

- O problema, como a AWS o descreve: «A dual write operation occurs when an application writes to two different systems.» E a consequência: «A failure in one of these operations might result in inconsistent data.»
- A outbox transacional: a linha de negócio e a linha da outbox gravam-se na mesma transação, e um processo à parte lê a outbox e envia para o outro sistema. A Microsoft: «When you save the business object and its events within the same database transaction, the system guarantees no data loss.»
- O que a AWS manda ter em conta: as mensagens podem chegar em duplicado, por isso quem as recebe é idempotente («make the consuming service idempotent by tracking the processed messages»); os eventos saem pela ordem em que a base foi alterada; e nada sai se a transação foi desfeita («Do not send out an event notification if the transaction is rolled back»).
- Quando o segundo sistema já foi alterado e um passo seguinte falha, desfaz-se com uma transação de compensação. A Microsoft: «Use this pattern to undo work when one or more steps fail in an eventually consistent operation.» Os passos da compensação repetem-se sem dano («Define the steps in a compensating transaction as idempotent commands so that you can repeat them if the compensating transaction itself fails») e o progresso fica registado para se retomar do ponto em que falhou.
- A compensação não repõe sempre o estado de partida: «A compensating transaction doesn't necessarily return the system data to its state at the start of the original operation.» Repor à força pode apagar o que outro pedido fez entretanto.
- Numa saga, cada serviço faz a sua transação local e não há isolamento entre serviços: «there's no built-in isolation across services.» A página nomeia as anomalias (atualizações perdidas, leituras sujas, leituras não repetíveis) e as contramedidas, entre elas o bloqueio semântico, as atualizações comutativas e voltar a ler os valores antes de agir. Distingue ainda as transações que se podem compensar, a de viragem, a partir da qual já não se volta atrás, e as que se repetem até acabarem.

O que daqui se tira para uma escrita na base e num fornecedor de identidade, numa fila ou num serviço de email *(interpretação)*:

- A ordem escreve-se: primeiro o passo que se desfaz sem dano, por último o que não se desfaz (um email enviado, uma conta criada no fornecedor de identidade).
- O segundo passo não se chama a meio da transação da base. Sai da outbox depois do commit, ou a transação fica fechada antes de o chamar e o estado «pendente» fica gravado, para um processo o retomar.
- A chamada ao segundo sistema leva uma chave de idempotência ou é verificável (existe já a conta, foi já enviado), para uma repetição não duplicar.
- Uma falha a meio vê-se: o registo «pendente» com mais de alguns minutos gera alerta.

**Para uma skill:** uma operação que escreve na base e noutro sistema diz por escrito a ordem das escritas, o que acontece se falhar entre uma e outra e como se retoma; o segundo passo sai de uma outbox gravada na mesma transação ou tem uma compensação idempotente, e repete-se sem duplicar. Prova: um teste que faz falhar o segundo sistema depois de a primeira escrita ficar feita e confirma que o estado acaba coerente, repetido até ao fim ou compensado, e nunca a meio.

## Ver também

- [Idempotência e processamento fiável](idempotencia-e-processamento-fiavel.md) (Fiabilidade e resiliência)
- [Transações e ACID](../base-de-dados/transacoes-e-acid.md) (Base de dados)
- [Mensageria e filas (RabbitMQ, Kafka, NATS)](../infraestrutura/mensageria-e-filas.md) (Serviços de infraestrutura)

## Fontes oficiais

*Lidas a 2026-12-16. As páginas da AWS e da Microsoft não mostram data no texto.*

- [AWS Prescriptive Guidance: Transactional outbox pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html): a escrita dupla, a outbox na mesma transação, duplicados, ordem e transações desfeitas
- [Azure Architecture Center: Compensating Transaction pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction): compensação idempotente, retomável, que não repõe sempre o estado de partida
- [Azure Architecture Center: Saga design pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga): transações compensáveis, de viragem e repetíveis; falta de isolamento e contramedidas
- [Azure Architecture Center: Transactional Outbox pattern with Azure Cosmos DB](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/transactional-out-box-cosmos): a outbox e a entrega pelo menos uma vez

Fonte: as páginas acima, pedidas pelo Cláudio Baptista a 2026-12-16 depois da leitura das notas às skills (o revisor apontou a ordem das escritas entre o fornecedor de identidade e a base). Não vem do PDF.
