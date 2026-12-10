# Contributing to the LibreOutbox documentation

Thanks for helping! This is the documentation of [LibreOutbox](https://github.com/LibreOutbox/libreoutbox),
served at <https://docs.libreoutbox.com>.

## Before you start

- Small fixes (a typo, a broken link, an outdated sentence) are welcome straight away: every page has
  an **Edit on GitHub** link at the bottom.
- For a new page or a larger change, open an issue first, so we can agree on the change before you
  spend time on it.
- The API reference is generated from the OpenAPI document of the LibreOutbox server; changes to the
  API itself belong in the [LibreOutbox repository](https://github.com/LibreOutbox/libreoutbox).
- Security problems go to [SECURITY.md](SECURITY.md), never to public issues.
- We follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Contributor License Agreement

The documentation, including its code and its content, is licensed under the [GNU AGPL-3.0](LICENSE),
like LibreOutbox itself. Before your first pull request is merged, accept the
[Contributor License Agreement](legal/CLA.md) (companies: the [Corporate CLA](legal/CORPORATE-CLA.md)).
The [CLA Assistant](https://cla-assistant.io) bot comments on your first pull request; sign by clicking
its link and signing in with GitHub. It is the same agreement as in the other LibreOutbox repositories,
so if you have signed it there, you are already covered. The CLA is a licence grant (you keep your
copyright) with a promise that contributions stay open source. Do not submit text, images or code you
cannot license that way.

## Development

Requirements: Node.js 26 (see `.nvmrc`) with npm 11.10 or later, and Git (the build reads the date of
each page's last commit).

```sh
npm ci
npm run dev       # http://localhost:3000
npm run check
```

`npm run check` runs Prettier, the content rules, ESLint, the type check, the build, and the link and
header checks on the built site. CI runs the same command.

## Conventions

The rules for humans and coding agents are in [AGENTS.md](AGENTS.md): the information architecture,
the writing rules, the page structure, SEO and vendor neutrality. Changes to `public/_headers` (the
Content Security Policy and other security headers), to the workflows in `.github/` or new external
origins are security changes: explain them in the pull request.

## Commits and pull requests

- [Conventional Commits](https://www.conventionalcommits.org) for commits and pull request titles
  (we squash-merge): `docs(guides): add the webhooks guide`, `fix: …`, `feat(seo): …`.
- CI must be green: the quality gate, CodeQL, dependency review, secret scanning, workflow linting,
  the pull request title check and the CLA Assistant check.
- Maintainers deploy `main` to <https://docs.libreoutbox.com>; the documentation is not versioned.
