---
id: acesso-remoto/ssh-endurecido
titulo: "SSH endurecido"
seccao: "Acesso remoto (SSH e RDP)"
paginas: []
fonte: "Fontes oficiais dos projetos, fornecedores e organismos citados (OpenSSH, NIST, Microsoft, AWS, Cloudflare, Tailscale, OWASP), ligadas em cada ponto; consultadas a 2026-11-04. Não vem do PDF."
verificado_em: 2026-12-30
editado_em: 2026-12-30
---

# SSH endurecido

**Resumo:** No SSH entra-se só com chave (Ed25519, de preferência numa chave de hardware FIDO) ou certificado, nunca com password, sem login direto de root, só para os utilizadores autorizados e com o OpenSSH sempre na versão mais recente.

## Conteúdo

- Desligar a autenticação por password: `PasswordAuthentication` vem a `yes` por omissão e tem de ser posto a `no`; desligar também `KbdInteractiveAuthentication` quando não se usa — [sshd_config(5)](https://man.openbsd.org/sshd_config)
- Root: `PermitRootLogin` vem a `prohibit-password` por omissão; com `no` o root não entra de todo e cada pessoa entra com a sua conta — [sshd_config(5)](https://man.openbsd.org/sshd_config)
- Limitar quem entra com `AllowUsers`/`AllowGroups`, e exigir vários fatores com `AuthenticationMethods` (por exemplo, chave e depois um segundo método) — [sshd_config(5)](https://man.openbsd.org/sshd_config)
- Chaves: o `ssh-keygen` gera Ed25519 por omissão; as variantes `ed25519-sk` guardam a chave num autenticador FIDO (chave de hardware) — [ssh-keygen(1)](https://man.openbsd.org/ssh-keygen)
- Certificados SSH em vez de `authorized_keys` espalhados: uma CA assina chaves com prazo de validade e o servidor confia nela com `TrustedUserCAKeys` — [ssh-keygen(1), secção CERTIFICATES](https://man.openbsd.org/ssh-keygen), [sshd_config(5)](https://man.openbsd.org/sshd_config)
- Versão: a mais recente é o OpenSSH 10.7, de 2026-12-28 (o portable identifica-se como «10.7p2» por lapso, com tarballs idênticos), que traz muitas correções de segurança. Anuncia que o servidor passará a ter a compressão desligada por omissão e que o cliente deixará de aceitar por omissão Diffie-Hellman de campo finito e curvas elípticas de corpos primos inferiores a 384 bits; o `ssh-agent` passa a recusar por omissão que clientes de agentes reencaminhados adicionem chaves FIDO ou removam fornecedores PKCS#11. A equipa anunciou que vai lançar versões com mais frequência para fazer chegar mais depressa as correções de segurança, por isso atualizar o OpenSSH faz parte da manutenção — [OpenSSH release notes](https://www.openssh.org/releasenotes.html)
- Windows: o OpenSSH também existe como componente do Windows Server e do Windows — [OpenSSH para Windows](https://learn.microsoft.com/en-us/windows-server/administration/OpenSSH/openssh-overview)

**Para uma skill:** `sshd -T` no servidor mostra `passwordauthentication no` e `permitrootlogin no`, e uma tentativa de login por password é recusada.

## Ver também

- [Jump server (bastion)](../infraestrutura/jump-server-bastion.md) (Serviços de infraestrutura)
- [Acesso por identidade, sem portas abertas](acesso-por-identidade-sem-portas-abertas.md) (Acesso remoto (SSH e RDP))
- [Inventário de acessos, sem segredos](inventario-de-acessos-sem-segredos.md) (Acesso remoto (SSH e RDP))

## Histórico

- **2026-12-28**: antes, «Versão: a mais recente é o OpenSSH 10.6p2, de 2026-11-05, que corrige um contorno da autenticação por password no `sshd` em alguns sistemas Linux; o 10.6 tinha saído a 2026-10-06; a equipa anunciou versões mais frequentes para chegarem mais depressa as correções de segurança, por isso atualizar o OpenSSH faz parte da manutenção» (OpenSSH release notes, consultadas a 2026-11-04). Mudou porque saiu o OpenSSH 10.7, com muitas correções de segurança e novos valores por omissão (compressão no servidor a ser desligada, retirada de algoritmos clássicos de troca de chaves no cliente, restrições do ssh-agent reencaminhado). Fonte: [OpenSSH release notes](https://www.openssh.org/releasenotes.html). Editado a 2026-12-30.
- **2026-11-05**: antes, «Versão: o OpenSSH 10.6 saiu a 2026-10-06; a equipa anunciou que vai lançar versões com mais frequência para fazer chegar mais depressa as correções de segurança, por isso atualizar o OpenSSH faz parte da manutenção» (OpenSSH release notes, consultadas a 2026-11-04). Mudou porque saiu o OpenSSH 10.6p2, com uma correção de segurança no `sshd`. Fonte: [OpenSSH release notes](https://www.openssh.org/releasenotes.html). Editado a 2026-11-14.

Fonte: Fontes oficiais dos projetos, fornecedores e organismos citados (OpenSSH, NIST, Microsoft, AWS, Cloudflare, Tailscale, OWASP), ligadas em cada ponto; consultadas a 2026-11-04. Não vem do PDF.
