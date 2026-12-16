---
id: seguranca/sessoes-robustas
titulo: "Sessões robustas"
seccao: "Segurança"
paginas: [5, 6]
fonte: Dicionario-Boas-Praticas.pdf
verificado_em: 2026-12-16
editado_em: 2026-12-16
fontes_oficiais_consultadas_em: 2026-11-04
---

# Sessões robustas

**Resumo:** Identidade no servidor, cookie só com identificador assinado, sessões persistentes fora do processo, revogáveis e com timeout.

## Conteúdo

- Identidade no servidor; no cookie vai só um identificador assinado (`HttpOnly`, `Secure`, `SameSite`).
- Sessões fora da memória do processo (base de dados ou cache partilhada), para sobreviverem a reinícios e escalarem.
- Revogação imediata, `sid` rodado no login, timeout de inatividade além do absoluto.

- O ciclo de vida, no ASVS 5.0.0: ao entrar, a aplicação «generates a new session token on user authentication, including re-authentication, and terminates the current session token» (7.2.4, nível 1); ao sair ou expirar, «the application disallows any further use of the session», o que numa sessão guardada no servidor quer dizer invalidar os dados no backend (7.4.1, nível 1); e depois de mudar ou retirar um fator de autenticação, incluindo a palavra-passe reposta, a pessoa tem a opção de terminar todas as outras sessões ativas (7.4.3, nível 2).

**Para uma skill:** sessões persistentes, revogáveis e com timeout; cookie sem dados sensíveis. Ao entrar nasce uma sessão nova e a anterior deixa de valer; ao sair, a sessão é invalidada no servidor e apaga-se o cookie que a aplicação de facto usa *(interpretação)*; depois de mudar ou repor um fator, as outras sessões podem ser terminadas. Prova: um teste que guarda o cookie, sai, volta a entrar e confirma que o cookie antigo já não abre nada.

## Ver também

- [Gestão de sessões e estado para escalar](../custo/gestao-de-sessoes-e-estado-para-escalar.md) (Sessões, orquestração e custo-eficiência)
- [Cache e sessões (Redis / Valkey)](../infraestrutura/cache-e-sessoes-redis-valkey.md) (Serviços de infraestrutura)

## Fontes oficiais

*Ligações externas que apoiam esta entrada, consultadas a 2026-11-04. Não alteram o texto acima.*

- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — HttpOnly/Secure/SameSite, renovar ID no login, timeouts, invalidação no servidor
- [OWASP ASVS 5.0.0, V7 Session Management](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x16-V7-Session-Management.md) — 7.2.4, 7.4.1 e 7.4.3, lidos a 2026-12-16

## Histórico

- **data não indicada**: antes, «**Para uma skill:** sessões persistentes, revogáveis e com timeout; cookie sem dados sensíveis.» (PDF págs. 5, 6). Mudou porque o critério não cobria o que acontece à sessão anterior ao entrar e ao sair: nas notas às skills de 2026-11-18 a 2026-12-15, o revisor apontou a sessão anterior que continuava válida e o cookie errado apagado no sair. Fonte: [OWASP ASVS 5.0.0, V7 Session Management](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x16-V7-Session-Management.md). Confiança: media. Editado a 2026-12-16.

Fonte: págs. 5, 6 (Dicionario-Boas-Praticas.pdf)
