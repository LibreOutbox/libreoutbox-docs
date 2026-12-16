# LibreOutbox Docs

[![CI](https://github.com/LibreOutbox/libreoutbox-docs/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LibreOutbox/libreoutbox-docs/actions/workflows/ci.yml)
[![CodeQL](https://github.com/LibreOutbox/libreoutbox-docs/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/LibreOutbox/libreoutbox-docs/actions/workflows/codeql.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/LibreOutbox/libreoutbox-docs/badge)](https://scorecard.dev/viewer/?uri=github.com/LibreOutbox/libreoutbox-docs)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)
[![Built with Fumadocs](https://img.shields.io/badge/built%20with-Fumadocs-111111)](https://fumadocs.dev)
[![Discord](https://img.shields.io/badge/chat-Discord-5865F2?logo=discord&logoColor=white)](https://discord.gg/GAKrpYvFgD)

The documentation portal for LibreOutbox, the free and open-source email delivery platform you host
yourself. It is a static site built with [Fumadocs](https://fumadocs.dev) and Next.js.

## Local development

You need Node.js 26 (see `.nvmrc`), npm 11 and Git (the build reads the date of each page's last
commit).

```sh
npm ci          # install the pinned dependencies
npm run dev     # start the dev server on http://localhost:3000
npm run build   # build the static site into out/
npm run check   # the full quality gate
```

## Build settings

Set these environment variables when you build the site (`next build` reads them; the output is
static, so changing one needs a new build):

| Variable                  | Default                          | Purpose                                                                                    |
| ------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------ |
| `SITE_URL`                | `https://docs.libreoutbox.com`   | The public origin of the site: canonical URLs, the sitemap, Open Graph images, `llms.txt`. |
| `NEXT_PUBLIC_WEBSITE_URL` | `https://libreoutbox.com`        | The project website, linked from the navigation bar, the sidebar and some pages.           |
| `NEXT_PUBLIC_GITHUB_URL`  | `https://github.com/LibreOutbox` | The GitHub organisation: navigation, "Edit on GitHub" links and community links.           |
| `NEXT_PUBLIC_DISCORD_URL` | `https://discord.gg/GAKrpYvFgD`  | The Discord invite, linked like the website.                                               |
| `UMAMI_URL`               | (none)                           | With `UMAMI_WEBSITE_ID`, turns on Umami page-view analytics: the Umami proxy's base URL.   |
| `UMAMI_WEBSITE_ID`        | (none)                           | The website's ID in Umami. Analytics stays off unless both are set (see AGENTS.md).        |

You can also put them in local files, which git ignores (see `.env.example`): `.env.production` for
production builds, which `npm run deploy` copies into the build, and `.env.local` for development.

A link whose variable is set to an empty value is hidden everywhere, so
`NEXT_PUBLIC_WEBSITE_URL= npm run build` builds a site without a website link. The "Edit on GitHub"
links point to the `libreoutbox-docs` repository of the GitHub organisation.

```sh
SITE_URL=https://docs.example.org NEXT_PUBLIC_DISCORD_URL=https://discord.gg/YOUR_INVITE npm run build
```

## Contributing

Contributions are welcome: read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md), which
holds the information architecture, the writing rules and the conventions. We follow the
[Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in
[SECURITY.md](SECURITY.md); for help, see [SUPPORT.md](SUPPORT.md).

## Licences

- The documentation, including its code and its content (text, diagrams and images other than the
  logo), is licensed under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only),
  like LibreOutbox itself. Contributions are accepted under the
  [Contributor License Agreement](legal/CLA.md) shared by every LibreOutbox repository.
- The LibreOutbox name and logo are trademarks and are not covered by the licence. See
  [TRADEMARKS.md](TRADEMARKS.md).
- The bundled Manrope font is licensed under the SIL Open Font License 1.1
  ([public/licenses/manrope-OFL.txt](public/licenses/manrope-OFL.txt)).
