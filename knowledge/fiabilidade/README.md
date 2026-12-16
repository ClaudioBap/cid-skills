# Fiabilidade e resiliência

Tag no Logseq: `#fiabilidade`.

Fonte: págs. 11–12 (Dicionario-Boas-Praticas.pdf)

## Entradas

- [SLO, SLI e orçamento de erro](slo-sli-e-orcamento-de-erro.md) — Definir o que se mede (SLI), a meta (SLO) e usar o orçamento de erro para decidir entre lançar e estabilizar. *(pág. 11)*
- [Degradação graciosa](degradacao-graciosa.md) — Timeouts, retries com recuo, circuit breaker e fallback: melhor servir menos do que cair por inteiro. *(pág. 11)*
- [Testes de carga e resiliência](testes-de-carga-e-resiliencia.md) — Testar carga e resiliência (chaos) para saber onde o sistema parte e se recupera. *(pág. 11)*
- [Recuperação de desastre](recuperacao-de-desastre.md) — Definir RTO e RPO, ensaiar o restauro completo e ter plano para perder máquina, região e fornecedor. *(pág. 11)*
- [Idempotência e processamento fiável](idempotencia-e-processamento-fiavel.md) — Operações repetíveis são idempotentes, com chaves de idempotência e filas com dead-letter. *(pág. 12)*
- [Cópias de segurança 3-2-1](copias-de-seguranca-3-2-1.md) — Três cópias, em dois tipos de suporte, uma fora do local; e uma cópia só conta depois de se provar que se consegue repor. *(fora do PDF)*
- [Incidentes e postmortem sem culpa](incidentes-e-postmortem-sem-culpa.md) — Um incidente segue um processo escrito, com papéis e passos definidos, e termina num postmortem que procura as causas e não culpados. *(fora do PDF)*
- [Monitorização: os quatro sinais dourados](monitorizacao-quatro-sinais.md) — Quatro medidas chegam para saber se um serviço está bem (latência, tráfego, erros e saturação), e recolhem-se com um padrão aberto em vez da ferramenta de um só fornecedor. *(fora do PDF)*
- [Operação padronizada e runbooks](operacao-padronizada-e-runbooks.md) — As operações de rotina, pontuais e de emergência seguem procedimentos escritos e iguais para todos, apoiados em infraestrutura como código, monitorização e entregas seguras. *(fora do PDF)*
- [Prontidão operacional e passagem](prontidao-operacional-e-passagem.md) — Uma plataforma só se entrega a quem a vai operar quando existem, com prova, monitorização, runbooks, cópias testadas, processo de incidentes, registo de alterações e sondas de saúde. *(fora do PDF)*
- [Escritas em dois sistemas](escritas-em-dois-sistemas.md) — Uma operação que escreve na base de dados e noutro sistema (um fornecedor de identidade, uma fila, um serviço de email, uma API externa) não tem uma transação que cubra os dois. Decide-se a ordem, o que acontece se falhar a meio e como se retoma: com uma outbox gravada na mesma transação, ou com uma compensação que se pode repetir. *(fora do PDF)*
