# LibreOutbox Docs: agent and contributor rules

`libreoutbox-docs` is the public documentation portal for LibreOutbox, the free and open-source,
self-hostable email delivery platform. It is a fully static [Fumadocs](https://fumadocs.dev) site on Next.js
(App Router, `output: "export"`). It is a standalone project: keep content, examples, dependencies
and configuration independent of any consuming application and of any hosting product. Accuracy comes
first: every statement must match the behaviour of the LibreOutbox server, dashboard and renderer.

The docs must make LibreOutbox look as simple as it is to use. Readers are evaluating the product or
starting with it. Short, plain pages win over complete ones; detail lives one click away.

Fumadocs changes quickly and may differ from your training data. Read its docs for the task at hand
before you change the site: <https://fumadocs.dev/llms.txt> lists every page, and adding `.md` to a
docs URL returns its Markdown.

## Commands

The project needs Node.js 26 (see `.nvmrc`; `engine-strict` refuses other versions) and npm 11.10+.

```sh
npm ci                  # install exactly what package-lock.json pins
npm run dev             # dev server with hot reload on http://localhost:3000
npm run build           # static site in out/ (next build, then scripts/postbuild.mjs)
npm run preview         # serve out/ like a static host on http://localhost:3000
npm run check           # the full quality gate (see below)
npm run format          # Prettier write
npm run lint:fix        # ESLint autofix
npm run sync:openapi    # refresh openapi/libreoutbox.json (see "API reference")
npm run deploy          # maintainers: build origin/main and deploy it (see "Deployment and versioning")
```

`SITE_URL` is the public origin of the site, used for canonical URLs, the sitemap, Open Graph
images, structured data and the absolute links in `llms.txt`. It defaults to
`https://docs.libreoutbox.com`, the official docs; set it only to build for another origin, such as a
preview (`SITE_URL=https://preview.example.org npm run build`). Never hardcode the origin anywhere else.

The website, GitHub and Discord links are configured in `src/lib/shared.ts` (`communityLinks`) and
overridden at build time with `NEXT_PUBLIC_WEBSITE_URL`, `NEXT_PUBLIC_GITHUB_URL` and
`NEXT_PUBLIC_DISCORD_URL`; an empty value hides the link everywhere (see the README). In content, use
`<CommunityLinks />` (cards), `<StarButton />` (the invitation to star the server repository) and `<CommunityLink to="issues">text</CommunityLink>` instead of
hardcoding these URLs. `to` is a community link (`website`, `github`, `discord`) or a named page of the
server repository (`repository`, `discussions`, `issues`, `security`); `path` appends a path. Keep the whole element
on one line inside its sentence: MDX turns a tag that starts a line into a block of its own, which
splits the sentence into separate paragraphs (`lint:content` reports it). The site is fully static: do not add
routes that need a running server or middleware. The only host-specific file is `public/_headers`
(response headers in the Cloudflare Pages format; other static hosts ignore it).

## Project layout

```text
content/docs/                 Every page, as MDX, plus meta.json files (the page tree)
  meta.json                   Order of the four root folders (sections)
  (documentation)/            Documentation: the product. The group folder adds no URL segment
    introduction.mdx          /introduction/ (the first page of the Documentation section)
    quickstart.mdx            /quickstart/
    concepts/                 /concepts/ (category page) and every concept: /concepts/workspaces/, ...
      users/                  /concepts/users/ and /concepts/users/roles-and-permissions/
      providers/              /concepts/providers/ and one page per provider type: .../smtp/, ...
    monitoring/               /monitoring/ (category page), /monitoring/sent-emails/, .../tracking/
    web-ui.mdx                /web-ui/
    rest-api.mdx              /rest-api/ (the REST API and API keys)
    mcp.mdx                   /mcp/
    community.mdx             /community/
  guides/                     Guides: task-oriented how-tos, /guides/<task>/, and contributor guides
  self-hosting/               Self-hosting: try it, deploy, configure, operate
  api-reference/              API Reference: overview, MCP server; one page per tag is generated
openapi/libreoutbox.json      The OpenAPI document the API pages are generated from
source.config.ts              Global Fumadocs MDX options (Mermaid, Shiki themes)
src/app/                      Next.js routes: the documentation home (/), one layout and page route
                              per section, llms routes, search index, OG images, sitemap, robots,
                              icons, 404
src/components/               MDX components, section layout and page route, documentation home,
                              search, API page, structured data, community links, Mermaid, logo
src/lib/source.ts             The content collection and the loader (page tree, URLs, API pages)
src/lib/sections.ts           The four sections, their sidebar trees and navigation tabs
src/lib/icons.ts              The Lucide icons the page tree may use
src/lib/redirects.ts          Published pages that moved, and where they lead
src/lib/llms.ts               llms.txt, llms-full.txt and the Markdown of each page
src/lib/shared.ts             Site name, SITE_URL, community links, URL helpers
src/lib/analytics.ts          Optional Umami analytics, read from the build environment (see Analytics)
scripts/                      postbuild, link check, content check, OpenAPI sync, static server
```

## Information architecture

The site has four sections, each a root folder (`"root": true`) shown as a tab in the navigation bar.
Each section has its own route and layout (`src/app/<section>/`), so the sidebar, and the page tree
sent with every page, holds only the open section.

| Section           | Audience and purpose                                                                    |
| ----------------- | --------------------------------------------------------------------------------------- |
| **Documentation** | Everyone. How LibreOutbox works, organised around concepts, without technicalities.     |
| **Guides**        | Everyone. One task per page: what you need, numbered steps, how to check the result.    |
| **Self-hosting**  | Operators. Try it locally, deploy, configure and operate. Technical but concise.        |
| **API Reference** | Developers. Generated from OpenAPI (one page per tag), the overview and the MCP server. |

The Documentation sidebar, in order:

1. **Introduction** and **Quickstart**.
2. **Concepts**, a folder with its own category page (`/concepts/`): users, workspaces, providers,
   contacts, audiences, templates, transactional and marketing emails, sequences, events, webhooks
   and suppressions.
3. **Monitoring**, a folder with its own category page (`/monitoring/`): sent emails and tracking.
4. **Web UI**, **REST API** (with API keys) and **MCP server** as standalone pages. They are ways to
   use LibreOutbox, not integrations, so there is no "Integrate" group.
5. **Community and support**.

A new concept page goes into `concepts/`; do not add more top-level items.

### The navigation bar

Keep it quiet: the wordmark, the sections, search, Discord and the theme switch. The wordmark is two
links: the logo leads to the website, "Docs" to the documentation home. The other community links and
`llms.txt` belong in the footers (home and sidebar).

### The documentation home

`/` is the documentation home (`src/app/page.tsx`, `src/components/docs-home.tsx`), not a marketing
page: the product pitch lives on the website (`communityLinks.website`). It has no sidebar and
holds, in order: the title with the Introduction's description as its subtitle, a search field that
opens the search dialog, the invitation to star the server repository on GitHub, a card per section
(title, description and icon from the section's `meta.json`), the **Start here** links and a footer
with the community links, Community and support, and the `llms.txt` files. The **Start here** links
are slugs in `docs-home.tsx`; their titles, descriptions and icons come from the pages' frontmatter,
and the build fails when one of them no longer exists. Keep the list short (about eight pages) and
update it when the most useful pages change.

Guides end with a **Contribute** group for contributors, such as
[Integrate a new provider](/guides/integrate-a-new-provider/). Contributor guides are technical: they
may name Java types and repository paths. Extension points of the core (the `spi` package) are for
the maintainers and are not documented publicly.

Product pages link to the API Reference for request details instead of repeating them, and end with
"Next steps" cards that lead to guides and related pages. Guides link back to the concept pages.

## Page tree and `meta.json`

- The page tree comes from the folders. Each folder's `meta.json` sets its `title`, `icon` and the
  order of its `pages`. A page that is not listed in `pages` is hidden, so add every new page to its
  folder's `meta.json`. `api-reference/meta.json` ends with `"..."`, so tag pages added by an OpenAPI
  sync appear even before they are ordered.
- Every page, folder and section has a [Lucide](https://lucide.dev/icons) icon: `icon` in
  frontmatter and in `meta.json`. Only the icons in `src/lib/icons.ts` are bundled; the build fails
  on any other name, so add new ones there. Generated API pages get their icon from their OpenAPI
  tag (`apiTagIcons`).
- **Category pages.** Every folder in the sidebar (an entry with a dropdown) has an `index.mdx`, and
  clicking the folder opens it. Never list `"index"` in the folder's `pages`: Fumadocs then shows the
  index as a child with the folder's own name, a duplicate (`lint:content` reports it). The index of a
  top-level folder (`concepts/index.mdx`, `monitoring/index.mdx`) is a short overview with cards to
  its pages; the index of a nested folder (`concepts/users/index.mdx`) is the concept page itself,
  and its children are the sub-pages (`roles-and-permissions`).
- **Nested URLs.** URLs follow the file path, with a trailing slash, so child pages nest under their
  category: `concepts/users/roles-and-permissions.mdx` is `/concepts/users/roles-and-permissions/`.
  Do not use group folders in parentheses (no URL segment) inside a section. Separators
  (`"---Send email---"`) group pages inside a section without a dropdown; use them where a group needs
  no page of its own, as in Guides and Self-hosting.
- When you move or rename a page, update every link to it and the dashboard's `DOCS_PAGES`
  (`libreoutbox-web/src/lib/docs.ts`) if it links there. Once a page has been published, also add
  its old path to `src/lib/redirects.ts`.
- The dashboard links to `/introduction/`, `/concepts/templates/`, `/concepts/templates/layouts/`,
  `/concepts/templates/partials/`, `/guides/template-language/`, `/guides/personalise-emails/` and
  `/concepts/providers/brevo/`. Keep these URLs working.

## Provider type pages

Every provider type has its own page under `concepts/providers/`, so adding a provider type to the
server means adding one page here. The concept page (`providers/index.mdx`) explains providers in
general and the guide `/guides/set-up-a-provider/` holds the steps and fields shared by every type;
provider type pages never repeat them.

To add a page for a new provider type:

1. Read the provider's module in the server (`libreoutbox-provider-<type>`): its `ProviderDescriptor`
   (display name, settings, `deliveryFeedback`, `engagementFeedback`, `developmentOnly`), its failure codes and, if it has
   one, its feedback handler. Check the web UI's provider form and feedback instructions
   (`libreoutbox-web/src/features/providers`) for the labels and steps it shows.
2. Create `<type>.mdx` (lower case, such as `brevo.mdx`), titled with the display name the web UI
   shows, and add it to `providers/meta.json`. Pick a Lucide icon (register it in `src/lib/icons.ts`).
3. Use these sections, in this order, and keep the page short:
   - an opening paragraph explaining how LibreOutbox uses the provider and when to choose it;
   - `## Prerequisites` with bullets for the account, credentials and sender setup to prepare;
   - `## Settings`: a table with one row per `SettingField`, labelled as in the web UI, marking
     optional and write-only settings;
   - `## Set it up`: `<Steps>` from **New provider** to **Send test**;
   - `## Delivery feedback`: how feedback reaches LibreOutbox, with the webhook set-up at the service
     (only for types that report feedback, or to say what is missing);
   - `## Good to know`: gotchas and the most useful error codes;
   - `## Next steps`.
4. Add a row to the provider types table on `providers/index.mdx`, and name the type in the
   terminology table and under "Vendor neutrality" below.

How to build the provider module itself is the guide `/guides/integrate-a-new-provider/`; keep it in
step with the provider SPI (`libreoutbox-provider-api`) and the test kit.

## Product docs versus technical docs

Documentation pages and guides explain what a feature is and how to use it. They never mention
internal Java class names, node roles, configuration properties, environment variables, database
details or numeric limits. When a reader needs those, link to the Self-hosting or API Reference page
that has them. Contributor guides (the Guides section's **Contribute** group) are the exception.

Self-hosting and API Reference pages are technical, but still concise: tables for configuration,
short paragraphs, one task per section. The first Self-hosting page runs everything with one
`docker compose up`; production deployment lists only the handful of settings that must change, and
the configuration reference lists every setting, checked against the `@ConfigurationProperties`
classes and the yml files of the server and the renderer's configuration.

## Writing rules

### Keep it short

| Page                       | Prose budget (code and tables excluded) | Shape                                                              |
| -------------------------- | --------------------------------------- | ------------------------------------------------------------------ |
| Introduction               | 150–600 words                           | Pitch, why LibreOutbox, feature cards, get-started cards.          |
| Category page              | up to 200 words                         | One short paragraph, then cards to the folder's pages.             |
| Quickstart                 | 250–450 words                           | About five `<Steps>`, one command or click path each.              |
| Concept page               | 150–400 words                           | Concept first, then how it works, at most one example, next steps. |
| Guide                      | 150–500 words                           | What you need, numbered steps, how to check the result.            |
| Contributor guide          | 150–700 words                           | Like a guide, with short code excerpts from the real code.         |
| Self-hosting and API pages | up to about 1,500 words                 | Technical and complete, but no padding. Tables for options.        |

`scripts/check-content.mjs` fails when a page is over its budget (and a product page under it), or
lacks a title, description or icon. If a page needs more, split it or move the detail to Self-hosting
or the API Reference.

- Common sense, intuitive and easy to follow; never verbose. Short pages, short sentences.
- The description says what the thing is; the first paragraph builds on it with something new, such
  as how it works or when to use it. Never start with "This page explains" or "This guide".
- Say each thing once. Do not repeat the description in the first paragraph, or a sentence from one
  section in another; link to the page that owns a fact instead of restating it.
- Plain language, second person ("you"), present tense, active voice.
- Write like a person explaining it to a colleague: warm, direct and concrete. Vary how sentences
  start, and avoid hype and filler ("seamless", "effortless", "leverage", "robust", "in today's
  world"). Persuade with specifics (what breaks, what it costs you), not adjectives.
- Name today's provider types as examples, never as the full list ("such as an SMTP server"); more
  are coming, so do not write sentences that only make sense for SMTP and Brevo.
- One idea per paragraph; paragraphs of at most three sentences.
- Prefer lists, `<Steps>`, `<Tabs>`, `<Cards>` and `<Callout>` to long prose. Use callouts sparingly
  (at most two per page).
- At most one small example per concept page. Mermaid diagrams only where they truly help (today:
  the architecture page).
- Sentence-case headings, `##` and `###` only. The title comes from frontmatter; never write a `#`
  heading.
- Concept pages and guides end with a `## Next steps` section: two or three `<Card>`s that lead
  somewhere new (a guide, a related concept, the API reference), never back to the parent page alone.
  Category pages have none: they are cards already.
- Link with root-relative URLs and a trailing slash (`/concepts/contacts/`, `/self-hosting/production/`). The
  link check fails on broken links and anchors.
- Name UI elements in bold as the web UI shows them (**Templates**, **New template**).
- Never reference internal decision logs or planning documents.
- Do not mention the software licence on product pages; say the project is open source and link to
  the community links instead.

### Terminology

Use exactly one name per object, on every page:

| Use                                  | Meaning                                                                          | Not                                                  |
| ------------------------------------ | -------------------------------------------------------------------------------- | ---------------------------------------------------- |
| user                                 | A person with an account; owns workspaces.                                       | account holder                                       |
| workspace                            | An isolated space for one product, with its own data and members.                | tenant, project, organisation                        |
| member, role, permission             | A user in a workspace, their Owner/Admin/Editor/Viewer role, and what it grants. | seat                                                 |
| scope                                | A permission given to an API key or an AI assistant.                             |                                                      |
| provider                             | A configured email delivery account in a workspace, such as an SMTP server.      | connection, integration, email service               |
| provider type                        | The kind of provider: SMTP server, Amazon SES, Brevo, Resend, console.           | provider (for the kind)                              |
| contact, attribute                   | A person you email, and your custom data on them.                                | subscriber, recipient (for the record), custom field |
| audience                             | A saved rule that selects contacts.                                              | segment, list                                        |
| template, layout, partial, helper    | Email content, its shared frame, a reusable snippet, a Handlebars function.      |                                                      |
| transactional email, marketing email | The two template categories.                                                     |                                                      |
| campaign                             | One marketing template sent to one audience.                                     | broadcast, blast                                     |
| sequence, sequence run, step         | An event-triggered automation, one contact's journey through it, its parts.      | workflow, journey, flow, run (alone)                 |
| event                                | Something a contact did, recorded by your app or by LibreOutbox.                 |                                                      |
| suppression, unsubscribe             | A blocked address; a contact's marketing opt-out.                                | blocklist                                            |
| message, sent email                  | One email LibreOutbox sends (**Messages** in the web UI).                        |                                                      |
| tracking                             | Deliveries, bounces, complaints, opens and clicks.                               | analytics                                            |
| webhook endpoint                     | An address a sequence's Webhook step calls.                                      | webhook URL (for the endpoint)                       |
| web UI                               | The dashboard application.                                                       | dashboard, admin panel, console                      |
| REST API, API key                    | The HTTP API and the workspace credential for it.                                | token (for an API key)                               |
| MCP server, AI assistant / agent     | The `/mcp` endpoint and the AI client that uses it.                              | bot                                                  |

API paths, permissions and MCP tools follow the same names: `/v1/providers`, `/v1/sequences`,
`providers:*`, `sequences:*`, `start_sequence`.

### Frontmatter

`title` and `description` are required. The description is one short, crisp line of at most 160
characters: it is the page's subtitle and feeds search results, Open Graph images and `llms.txt`.
Because the subtitle sits right above the first paragraph, that paragraph must add new information;
if it would only repeat the description, drop it. `lint:content` flags a first paragraph that starts
with the description's first four words or contains three quarters of its meaningful words.

```yaml
---
title: Audiences
description: Saved rules that select contacts, for campaigns and scheduled sequences.
---
```

### Components

Fumadocs UI components are available in every page without imports: `Callout` (`type="info"`,
`"warn"`, `"error"`, `"success"`, `"idea"`), `Cards`/`Card`, `Steps`/`Step`, `Tabs`/`Tab`,
`Accordions`/`Accordion`, `Files`/`Folder`/`File`, `TypeTable` and `Mermaid` (or a ` ```mermaid `
code block). Code blocks are highlighted by Shiki with light and dark themes; add `title="..."` to
name a file, and `tab="..."` on consecutive blocks for code tabs.

### Code samples

- Every sample runs as written once placeholders are replaced. Use `http://localhost:8080` for a local
  server and `https://api.example.com` for a deployed one, and uppercase placeholders such as
  `YOUR_API_KEY` for values the reader supplies.
- Never put real secrets, tokens, keys, passwords or personal data in samples. Use `example.com`
  addresses (`ada@example.com`).
- Give every code block a language (`sh`, `json`, `yaml`, `handlebars`, `js`, `text`).
- Request and response bodies must match the OpenAPI document.

### Accuracy

- Check behaviour against the LibreOutbox source (server, dashboard and renderer repositories), not
  against memory. Configuration keys, defaults, limits and error codes must match the code.
- Do not invent features. When behaviour is unclear after reading the code, leave it out.

## LLM features

- `/llms.txt` indexes every page; `/llms-full.txt` holds them all. Guides, Self-hosting and API
  Reference also get their own (`/guides/llms-full.txt`). `src/lib/llms.ts` builds them.
- Every page has a Markdown copy next to it (`/quickstart/` → `/quickstart.md`). The build writes the
  copies under `/llms.mdx/` and `scripts/postbuild.mjs` moves them into place; the dev server serves
  the same URLs through a rewrite.
- Every page shows the page actions: **Copy Markdown** and **Open** (view as Markdown, edit on
  GitHub, open in ChatGPT, Claude, Cursor or Scira).
- The sidebar footer links to `llms.txt` and `llms-full.txt`, and so do the
  documentation home, the Introduction and the API overview.
- The Markdown copies are made from the MDX source, so write content that also reads well as plain
  Markdown: meaningful link text, no layout that only works visually.

## SEO

Every page gets a title (`%s | LibreOutbox Docs`), its description, a canonical URL, Open Graph and
Twitter tags with its generated image (`/og/<page>/image.png`), a `text/markdown` alternate link, and
TechArticle and BreadcrumbList structured data (`src/components/structured-data.tsx`). The documentation
home is titled `LibreOutbox Docs`, uses `/og/image.png`, and carries WebSite structured data without
a SearchAction, because the search dialog cannot be opened from a URL; it comes first in the sitemap. The sitemap
takes each page's last Git commit as `lastModified`. Keep titles and descriptions specific: they are
the search result.

## Search

Search is static: `/search.json` is the exported index, searched in the browser. The dialog filters
by section (Documentation, Guides, Self-hosting, API Reference). Titles, descriptions and headings carry the
most weight, so make them specific.

## API reference

- `fumadocs-openapi` generates one page per OpenAPI tag at build time from
  `openapi/libreoutbox.json`, with every operation of the tag (`/api-reference/<tag>/`, such as
  `/api-reference/contacts/`). A page per operation multiplied the output size; keep it per tag.
  Never hand-edit the document; fix it in the server and sync it.
- `content/docs/api-reference/meta.json` orders the tag pages; add new tags there. Its trailing
  `"..."` keeps unlisted tags visible.
- Link to tag pages (`/api-reference/messages/`), never to anchors of single operations.
- The pages load the document once from `/openapi.json`. The playground sends requests straight from
  the browser to the server chosen on the page, so it works only against a server that allows the
  docs origin (CORS).
- `npm run sync:openapi` copies `../libreoutbox-web/openapi/libreoutbox-api.json`; pass a path or URL
  to use another source (`npm run sync:openapi -- https://host/internal/openapi`). When the source
  has no `servers`, the copy gets the placeholders `https://api.example.com` and
  `http://localhost:8080`. Review the diff, then update the hand-written pages it affects, and drop
  entries of `src/lib/redirects.ts` that the new tag pages replace.

## Analytics

- The site can count page views with [Umami](https://umami.is), self-hosted by the project. It is
  off unless both `UMAMI_URL` (the base URL of the Umami proxy) and `UMAMI_WEBSITE_ID` are set
  when the site is built (`src/lib/analytics.ts`), so forks and local builds send nothing. Setting
  one without the other fails the build. Production values go in `.env.production`, which git
  ignores and `npm run deploy` copies into the build. Never commit their values.
- The Umami proxy serves the tracker at `UMAMI_URL`, and the tracker posts page views to
  `<UMAMI_URL>/api/send`. It sets no cookies, sends only from the site's own host name and keeps
  URL fragments. It records client-side navigation itself, and reports each page's Core Web Vitals
  (LCP, INP, CLS, FCP, TTFB) and time on page.
- `scripts/postbuild.mjs` adds the tracker's origin, read from the built page, to `script-src` in
  `out/_headers`; `connect-src` already allows HTTPS origins. `public/_headers` stays without it,
  and `npm run check:headers` verifies the result.
- The analytics origin must expose only what the tracker needs: the script (`GET`) and the
  collection endpoint (`POST` and CORS preflight from the site's origins), with a small body size
  and per-client rate limits. Do not point `UMAMI_URL` at a server that exposes the rest of
  Umami.
- No custom events, user identification or session replays without a documented decision.
- Cloudflare Web Analytics, which Cloudflare Pages injects into the production site, is allowed:
  `script-src` in `public/_headers` lists its beacon script (`https://static.cloudflareinsights.com`),
  and `connect-src` already allows its collection endpoint.

## Vendor neutrality

- Do not recommend specific hosting, cloud, orchestration, observability, database-as-a-service or
  infrastructure products. Describe requirements generically (a PostgreSQL database, a reverse proxy
  that terminates TLS, an OpenTelemetry collector, a container runtime).
- Name email services only where they are actual provider types: SMTP, Amazon SES, Brevo and Resend, and the
  console provider type for local development only. Each has its page under `/concepts/providers/`. The
  Introduction makes the case against lock-in without naming any vendor.
- The trial stack (the server repository's root `compose.yaml`) includes a local test inbox; it is
  part of the sample, not a recommendation.
- Name AI assistants only to explain how a client connects to the MCP server.

## Security

- No secrets in examples, ever. Write-only settings are described as write-only. Connection
  strings carry no password (`pg_dump` and other clients read it from `~/.pgpass` or the
  environment). Write the host of a JDBC URL as a variable (`jdbc:postgresql://${DB_HOST}:5432/…`):
  the secret scanner reports a JDBC URL with a literal host, even a placeholder.
- Document secure defaults first; describe how to weaken a default only together with its risk.
- Keep `/internal` endpoints described as internal-network only.
- `public/_headers` sets the Content Security Policy and the other security headers on every path, and
  `npm run preview` applies them too. Changes to it, to the workflows in `.github/`, and any new
  external origin are security changes: explain them in the pull request.

## Dependencies

- `.npmrc` enforces `ignore-scripts`, `engine-strict`, `save-exact` and `min-release-age=7` (only
  versions public for at least seven days). Do not weaken these. `package-lock.json` is committed.
- Pin exact versions. Before adding a dependency, check its maintenance, licence and downloads, and
  prefer a Fumadocs feature over a new package.
- Upgrade the Fumadocs packages together (`fumadocs-core`, `fumadocs-ui`, `fumadocs-mdx`,
  `fumadocs-openapi`) and read <https://fumadocs.dev/docs/next/upgrade.md> first. Dependabot skips
  them: `fumadocs-ui` is an npm alias of `@fumadocs/base-ui` (the openapi package imports
  `fumadocs-ui`), which Dependabot cannot update, so upgrade them by hand.

## Quality gate

`npm run check` must pass before every commit. It runs, in order:

1. `format:check`: Prettier on code, configuration and content.
2. `lint:content`: `scripts/check-content.mjs` (frontmatter and icons, a first paragraph that repeats
   the description, headings, `Next steps`, word budgets).
3. `lint`: ESLint (Next.js core web vitals and strict typed TypeScript rules).
4. `typecheck`: `next typegen` and `tsc --noEmit`.
5. `build`: the static export with the API pages, search index, OG images, sitemap, redirects and
   LLM files.
6. `check:links`: `scripts/check-links.mjs` checks every internal link and anchor in `out/`.
7. `check:headers`: `scripts/check-headers.mjs` checks that the files every deploy needs exist in
   `out/` and that `public/_headers` sets the security headers on every path.

## Deployment and versioning

- A maintainer deploys by hand, when a change should go live, with `npm run deploy`
  (`scripts/deploy.sh`, which needs git and Docker): it builds the commit at `origin/main` (never the
  working tree) in the pinned Node.js container, runs `npm run check`, and uploads `out/` to
  Cloudflare Pages with a pinned Wrangler after a browser sign-in that is revoked at the end.
  Cloudflare does not build the site, CI holds no deployment credentials, and there are no preview
  deployments.
- The documentation is not versioned: no releases, tags or changelog, and `package.json` keeps
  `"version": "0.0.0"`. A merged pull request is the unit of change.
- Workflows follow the same rules as the other LibreOutbox repositories: actions pinned to full
  commit SHAs, `permissions: {}` at the top and the least each job needs, no persisted checkout
  credentials, `step-security/harden-runner` first in every job, and no secrets.

## Licences

- The documentation, including its code and its content (text, diagrams and images other than the
  logo), is licensed under the GNU AGPL-3.0-only (`LICENSE`), like LibreOutbox itself. Contributions
  are accepted under the Contributor License Agreement (`legal/CLA.md`), shared by every LibreOutbox
  repository.
- The LibreOutbox name and logo are trademarks and are not covered by the licence (`TRADEMARKS.md`).
- Manrope: SIL Open Font License 1.1 (`public/licenses/manrope-OFL.txt`).

## Git commits

- Use Conventional Commits (`docs:`, `feat:`, `fix:`, `style:`, `build:`, `chore:`, `ci:`), one
  logical change per commit, and commit only when `npm run check` passes. Pull requests are
  squash-merged, so their titles follow the same convention.
- Do not add `Co-Authored-By` trailers or any other co-author or AI attribution lines.
- Commit messages, pull request descriptions and code comments are public. Describe what a change
  does and the rule it follows, not how the code could be attacked: do not explain potential attack
  vectors, exploit paths or weaknesses unless a maintainer explicitly asks for it. Naming a published
  advisory (a CVE or GHSA ID) is fine. Report suspected vulnerabilities privately, as the security
  policy describes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
