# Security policy

The documentation is a static site, but people copy commands and configuration from it into their
own installations. We treat reports about it seriously.

## Reporting a vulnerability

**Please do not open public issues for security problems.**

- Preferred: use GitHub's private vulnerability reporting ("Report a vulnerability" on the
  [Security tab](https://github.com/LibreOutbox/libreoutbox-docs/security/advisories/new)).
- Alternatively email **security@libreoutbox.com**.

Please include the affected page or commit, a description of the issue and its impact, and steps to
reproduce. We will:

1. acknowledge your report within **3 business days**,
2. confirm the issue and agree on a fix timeline within **10 business days**,
3. deploy a fix and, when the issue affected readers, publish a GitHub Security Advisory, crediting
   you unless you prefer to stay anonymous.

We ask you to give us up to **90 days** to fix the issue before disclosing publicly, and to avoid
degrading the site for others, automated scanning that generates heavy traffic, or social
engineering.

Vulnerabilities in the LibreOutbox server, web UI, renderer or website belong to their own
repositories; see the security policy of each.

## Supported versions

The documentation is not versioned: the site deployed at <https://docs.libreoutbox.com> from the
`main` branch is the only supported version.

## Scope

Reports about script injection or anything that bypasses the Content Security Policy, missing or
weak security headers, documented commands or settings that are insecure, content that could be
tampered with, the build and deployment pipeline (GitHub Actions, dependencies, the deploy script,
Cloudflare Pages), and anything that would let someone serve content under
`docs.libreoutbox.com` are especially welcome.

Out of scope: findings that only apply to the `*.pages.dev` addresses without affecting
`docs.libreoutbox.com`, missing headers that do not lead to an exploitable issue, and reports produced
by automated scanners without a demonstrated impact.
