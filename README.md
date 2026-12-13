# Portfolio

A static Astro site with reusable design components at `/backend-side/dev/components/` and
typed project and note collections. The home and project pages use sample
content with visible TODOs. Notes and RSS list only published entries.

## Setup

Use the Node.js LTS major in `.nvmrc`. With nvm:

```sh
nvm install
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
```

`package.json` pins the pnpm version. If Corepack cannot load it, use
`npx --yes pnpm@12.23.0` in place of `pnpm`. This does not require a global pnpm install.

TypeScript is pinned to 6.0.3 because the current Astro checker and typescript-eslint
do not support TypeScript 7. Upgrade when both tools support it.
ESLint uses an `.mjs` configuration file to avoid an extra loader or an experimental flag.
The application, tests, and other executable configuration files use TypeScript.

## Commands

Run all commands from this directory, not from `copilot-kit/`.

| Command        | Purpose                                                              |
| -------------- | -------------------------------------------------------------------- |
| `pnpm dev`     | Start the local development server.                                  |
| `pnpm check`   | Check Astro and TypeScript types, lint, and formatting.              |
| `pnpm format`  | Format project files. Fixed design references are excluded.          |
| `pnpm test`    | Run Vitest tests once.                                               |
| `pnpm build`   | Create the static site in `dist/`.                                   |
| `pnpm preview` | Serve the production build locally.                                  |
| `pnpm e2e`     | Run Chromium smoke, accessibility, responsive, and screenshot tests. |

After `pnpm dev`, open <http://127.0.0.1:4321/backend-side/>. Local URLs
include `/backend-side/` to match the GitHub Pages project path.

Build before running browser tests:

```sh
pnpm check
pnpm test
pnpm build
pnpm e2e
```

The full `pnpm e2e` command uses macOS screenshot baselines. On other
platforms, use `pnpm e2e --grep-invert @visual` for the functional,
responsive, and accessibility tests. Playwright starts and stops its own production preview on `127.0.0.1:4325` and
development server on `127.0.0.1:4326` for the draft preview test. It does not
reuse existing servers. Axe scans run with browser JavaScript enabled.
A separate test checks that the home page works with JavaScript disabled.

## Project rules

Read `.github/copilot-instructions.md`, `docs/build-plan.md`, and `docs/design-spec.md`.
Work on one phase at a time. Files under `docs/reference/` are fixed references.
All reference content is unverified sample content. Use visible `TODO:` placeholders
until approved content is supplied.

The original `copilot-kit/` directory is retained locally and ignored by Git.
The active instructions and references are in the root `.github/` and `docs/` directories.

## Phase 1 layout

`BaseLayout` provides the header, one `main` landmark, and the footer.
Pages put their content directly in its slot; do not add another `main`.
The optional `name` prop defaults to a visible TODO.

Archivo Black and DM Sans are served from local Fontsource packages with
`font-display: swap`. The layout preloads the font faces used near the top of
the pages, including DM Sans 500, to prevent text from shifting when fonts load.
This lets the browser load them early without contacting a font service.

The original design tokens are unchanged. Additional tokens cover reference
spacing, font weights, and focus styles that were missing from the token list.
The only breakpoint remains `max-width: 900px`.

The name, location, email, and LinkedIn address are TODOs, not confirmed content.
The GitHub link uses the repository owner's verified handle.
Contact links to the footer until an email address is supplied.
Projects and Notes point to the planned routes; those pages belong to later phases.

## Phase 2 components

Open <http://127.0.0.1:4321/backend-side/dev/components/> after starting the development server.
The page shows the hero, section headings, all poster colors, both sticker styles,
chips, delivered rows, idea stages, panels, all milestone states, targets,
architecture diagrams, a budget bar, and a pull quote. The shared header and footer
are also present. The page has `noindex`; sitemap generation excludes `/dev` routes.

All personal and project facts remain visible TODOs. The Model gateway diagram
and budget values are marked as illustrative reference examples, not real results.
Sample links point to a real section on the preview page, not invented project URLs.

Components use typed props and server-rendered HTML with no client scripts.
Posters use a title link with a CSS overlay across the card. This keeps the short
link name without hiding the status, description, or diagram from assistive tools.
Diagrams use typed nodes and routed edges; each instance needs a unique `id` for its
accessible text and arrow marker. Both diagram color variants include a legend.
The budget sizes blocks from positive values, highlights the largest non-headroom
step, and provides all labels and values in its accessible name even when narrow
blocks clip visual labels, as in the reference.

Additional tokens cover values already present in the fixed references.
The mobile section-heading scale and tighter panel padding follow the reference's
mobile patch. DM Sans 500 is loaded locally for the medium-weight reference text.

## Phase 3 content

Project and note MDX files live in `src/content/`. The filename becomes the entry
ID, and `src/content.config.ts` validates frontmatter during the build. Missing
or unconfirmed content is marked with visible TODOs. The latency-budget note is
a draft, and its date is a design fixture, not a publication date.

Astro loads and validates drafts but does not generate production pages for
them. Public lists and the feed exclude drafts even during development.

## Phase 4 pages

The home and Projects pages share the in-progress and delivered sections.
Project detail pages use a split layout for in-progress projects and ideas, or a
single-column layout for delivered projects. The home page keeps an unlinked
Latest note poster until the first note is published.

## Phase 5 Notes

The public index is `/backend-side/notes/` and the feed is `/backend-side/rss.xml`.
To preview the sample draft, run `pnpm dev` and open
<http://127.0.0.1:4321/backend-side/notes/latency-budget/> directly. Its
date is a design reference, not a publication date. Give new notes an approved
date and leave `draft: true` in their frontmatter until they are ready to publish.

Use fenced code blocks for Astro's built-in highlighting. MDX notes can import
`BudgetBar` and `PullQuote` from `src/components/ui/`; the sample shows both.

## Phase 6 quality

The configured public URL is <https://yayotron.github.io/backend-side/>.
Canonical links, social previews, the RSS feed, and the sitemap use this URL.
The draft is not built for production. The component preview and 404 are
marked `noindex` and omitted from the sitemap. The generated
`/backend-side/robots.txt` points to the sitemap, but crawlers consult
`/robots.txt` at the owner origin. This project does not control that file.

After an intentional design change, use macOS 15 (Intel), which matches the
visual CI runner, to refresh the four page baselines at 1440 px and 390 px:

```sh
pnpm build
pnpm e2e --grep @visual --update-snapshots
```

Review the changed PNGs in `tests/e2e/__screenshots__/` against the fixed
references before committing them. Text rendering differs across operating
systems. Browser emulation does not replace a review on a real phone.

## CI and deployment

On pull requests and pushes to `main`, `.github/workflows/ci.yml` runs checks,
unit tests, the build, and functional browser tests on Linux. A separate macOS
job runs visual regression tests.

The deployment workflow builds and publishes the site on pushes to `main`.
Before the first deployment, select **GitHub Actions** under **Settings →
Pages → Build and deployment → Source**. The intended URL is
<https://yayotron.github.io/backend-side/>.
The current site contains unverified sample content and visible TODOs; review
the publication checklist in `docs/build-plan.md` before publishing it.
List the content placeholders with:

```sh
rg -n 'TODO:' src/content
```

### Custom domain

1. Verify the domain with GitHub, then add it under **Settings → Pages**.
2. Configure DNS at your domain provider using GitHub's
   [custom domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
   Add the domain to GitHub before changing DNS.
3. Update `site` in `src/lib/site.ts` to the custom origin and remove the
   `/backend-side` base for a domain served at its root. Update the path tests
   and documentation as needed.
4. Deploy again, check the domain and HTTPS in Pages settings, and enable
   HTTPS enforcement when available.

The workflow uses a GitHub Actions artifact, so a `public/CNAME` file is not
required to configure the custom domain.
