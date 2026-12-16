---
id: seguranca/cabecalhos-do-proxy-de-confianca
titulo: "Cabeçalhos do proxy: só vale o que um proxy de confiança escreveu"
seccao: "Segurança"
paginas: []
fonte: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For"
data_lancamento: 2025-07-04
confianca: alta
verificado_em: 2026-12-16
---

# Cabeçalhos do proxy: só vale o que um proxy de confiança escreveu

**Resumo:** `X-Forwarded-For`, `X-Forwarded-Proto` e `X-Forwarded-Host` chegam com o que o cliente quiser lá pôr. Para limites de taxa, listas de acesso e registos de segurança só conta o valor que um proxy de confiança acrescentou, e quem são esses proxies fica configurado por extenso.

## Conteúdo

- A MDN (página alterada a 2025-07-04) avisa que o cabeçalho se forja: «If any proxy is malicious or misconfigured, any part of the header not added by a trusted proxy may be spoofed». E o uso em segurança tem uma regra: «Any security-related use of X-Forwarded-For (such as for rate limiting or IP-based access control) must only use IP addresses added by a trusted proxy.»
- Os valores mais à esquerda são os que o cliente controla: «Leftmost (untrusted) values must only be used for cases where there is no negative impact from using spoofed values.»
- Há duas formas de escolher o endereço certo, a contar da direita: pelo número de proxies de confiança («The count of reverse proxies between the internet and the server is configured») ou pela lista deles («The IPs or IP ranges of the trusted reverse proxies are configured»).
- O RFC 7239 (junho de 2014), que normaliza o cabeçalho `Forwarded`, diz o mesmo dele: o conteúdo «cannot be relied upon to be correct, as it may be modified» por qualquer nó do caminho, cliente incluído.
- No nginx, o módulo `realip` só troca o endereço do cliente quando o pedido vem de um endereço declarado: `set_real_ip_from` «Defines trusted addresses that are known to send correct replacement addresses.»
- No Express, `trust proxy` vem desligado. Ligado com `true`, o endereço do cliente passa a ser a entrada mais à esquerda de `X-Forwarded-For`, e a página avisa: o último proxy de confiança tem de apagar ou reescrever esses cabeçalhos, «otherwise it may be possible for the client to provide any value». A opção muda também `req.hostname` (de `X-Forwarded-Host`) e `req.protocol` (de `X-Forwarded-Proto`).

O que daqui se tira *(interpretação)*:

- O proxy da borda apaga ou reescreve os `X-Forwarded-*` que chegam de fora, e a aplicação só os lê quando a ligação vem desse proxy.
- A aplicação que não está atrás de um proxy não confia nesses cabeçalhos de todo. Num ambiente de testes sem proxy, a mesma configuração de produção deixava qualquer cliente escolher o seu endereço.
- O limite de taxa, o bloqueio por tentativas e o registo de eventos de segurança usam o mesmo endereço, tirado da mesma forma.

**Para uma skill:** o endereço do cliente usado em limites de taxa, listas de acesso e registos de segurança sai da ligação ou do valor que um proxy de confiança escreveu, com a lista ou a contagem de proxies configurada por extenso; o proxy da borda apaga ou reescreve os `X-Forwarded-*` que chegam de fora. Prova: um pedido feito por fora com `X-Forwarded-For` forjado não muda o endereço que a aplicação regista nem escapa ao limite de taxa.

## Ver também

- [Rate limit e WAF](rate-limit-e-waf.md) (Segurança)
- [TLS e cabeçalhos versionados](tls-e-cabecalhos-versionados.md) (Segurança)
- [Proxy reverso e borda (Traefik, Nginx, Caddy)](../infraestrutura/proxy-reverso-e-borda.md) (Serviços de infraestrutura)

## Fontes oficiais

*Lidas a 2026-12-16.*

- [MDN: X-Forwarded-For](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For) (alterada a 2025-07-04): o cabeçalho forja-se, só valem os endereços de proxies de confiança, contagem ou lista de proxies
- [RFC 7239: Forwarded HTTP Extension](https://www.rfc-editor.org/rfc/rfc7239.html) (junho de 2014): secção 8.1, validade e integridade do cabeçalho
- [nginx: ngx_http_realip_module](https://nginx.org/en/docs/http/ngx_http_realip_module.html): `set_real_ip_from`, `real_ip_header`, `real_ip_recursive`
- [Express: behind proxies](https://expressjs.com/en/guide/behind-proxies.html): `trust proxy` e o aviso sobre os cabeçalhos que o cliente pode enviar

Fonte: as páginas acima, pedidas pelo Cláudio Baptista a 2026-12-16 depois da leitura das notas às skills (a confiança em `X-Forwarded-For` só foi tratada depois de o revisor a apontar). Não vem do PDF.
