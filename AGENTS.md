# Repository Guidelines

## Repository map

This bilingual blog and digital garden uses Quartz 4, a TypeScript and Preact static-site generator.
Use the Quartz guides bundled in `docs/` and check this repo's configuration for overrides.

| Path                                   | Responsibility                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------- |
| `content/index.md`, `content/{en,es}/` | Shared language selector, localized home pages, articles, and attachments                |
| `docs/`                                | Quartz documentation and the alternate input used by the docs build                      |
| `quartz.config.ts`                     | Site URL, fallback locale, theme, content exclusions, and plugin order                   |
| `quartz.layout.ts`                     | Shared head, header, and footer, plus the content and listing layouts                    |
| `custom/`                              | Site-specific localization, breadcrumbs, tags, graph, SEO metadata, and author byline    |
| `quartz/`                              | Core build and CLI, plugins, Preact components, client scripts, styles, and path helpers |
| `.github/workflows/deploy.yml`         | GitHub Pages build and deployment on pushes to `v4`                                      |

Prefer configuring existing plugins and components or extending them in `custom/` for site-specific
behavior. Use `quartz/styles/custom.scss` for site-wide style overrides and
`quartz/components/styles/` for core component styles. Treat `public/`, `.quartz-cache/`,
`node_modules/`, and `tsconfig.tsbuildinfo` as generated artifacts and keep them out of commits.

## Writing and publishing content

- Write in the appropriate language tree and use lowercase, hyphenated filenames where practical.
  Add an `index.md` with a localized title and intro to customize a folder listing. Check the
  corresponding language home page when adding or moving a top-level section.
  [Authoring content](docs/authoring%20content.md) · [Folder and tag listings](docs/features/folder%20and%20tag%20listings.md)
- Use YAML frontmatter with a localized `title`, a short `description`, and `lang: en` or
  `lang: es`. Add localized `tags` for discovery and a `date` in `YYYY-MM-DD` format when the
  publication date is known. The default displayed date is `modified`, which uses Git history,
  then frontmatter, then the filesystem timestamp.
  [Frontmatter](docs/plugins/Frontmatter.md) · [Date handling](docs/plugins/CreatedModifiedDate.md)
- Use the same stable `translation_id` on both versions of a page, including translated folder
  indexes. Filenames can differ, as in `es/cocina/` and `en/cooking/`. Preserve IDs when moving pages
  and only assign a shared ID to genuine translations.
- `CrawlLinks` uses `shortest` resolution. When filenames or folder indexes repeat across languages,
  use the full content-root path with its language prefix, such as
  `[Cocina](/es/cocina/)`. Verify headings, wikilinks, and embeds in the built page.
  When moving a published page, update inbound links and use an alias for the old public route where
  compatibility matters. `AliasRedirects` emits redirect HTML for aliases and permalinks.
  [CrawlLinks](docs/plugins/CrawlLinks.md) · [Wikilinks](docs/features/wikilinks.md) · [AliasRedirects](docs/plugins/AliasRedirects.md)
- Use `draft: true` for unpublished notes. `RemoveDrafts` filters Markdown pages, while `Assets`
  can still copy their attachments. Keep private assets outside the publishing tree or exclude them
  through `ignorePatterns`, and keep private materials out of Git in a public repo.
  [Private pages](docs/features/private%20pages.md) · [Assets](docs/plugins/Assets.md)

## Localization and public routes

- `custom/localization.tsx` resolves the UI locale from frontmatter `lang`, the first slug segment,
  then the configured fallback (`es-ES`). Use `withPageLocale` for Quartz components that read
  `cfg.locale`. The English route uses `en-US`. For built-in interface strings, see
  [Quartz internationalization](docs/features/i18n.md).
- `quartz/components/LanguageSwitcher.tsx` tries `translation_id`, then the same path under the
  other language, then that language's home. `custom/SeoHead.tsx` emits reciprocal `hreflang` links
  for complete translation pairs. The shared root uses the `home` pair.
- Keep tag links under `/en/tags/` and `/es/tags/`. Use `custom/tagPaths.ts` and
  `custom/tagLocalization.tsx` for routing and rendering. `custom/localizedTagPage.tsx` emits legacy
  `/tags/` redirects, preferring the configured language when the tag exists there. It falls back to
  a language that has the tag.
- `custom/breadcrumbPaths.ts` serves both visible breadcrumbs and SEO structured data.
  `custom/localizedGraphData.ts` limits graph nodes to the active language plus the shared root.
  The graph adapter in `custom/localizedGraphScript.ts` matches blocks of Quartz's
  `graph.inline.ts`. If that script changes, run a full build to exercise the adapter.
- Use `quartz/util/path.ts` for URL generation. Keep `FullSlug` values such as `es/cocina/index` for
  build data, call `simplifySlug` for the public form `es/cocina/`, and use `resolveRelative` for
  links between generated pages. Verify the shared root and nested folder indexes when changing
  path logic. [Paths in Quartz](docs/advanced/paths.md)

## Build pipeline and components

- Quartz parses Markdown, applies transformers, filters pages, then runs emitters. In
  `quartz.config.ts`, keep `PageLanguage` after `FrontMatter` so it receives frontmatter data. Use
  remark for Markdown AST changes and rehype for HTML AST changes. Emitters that render components
  declare them through `getQuartzComponents`. If adding `partialEmit`, verify the affected files
  update after additions, edits, and deletions in watch mode.
  [Architecture](docs/advanced/architecture.md) · [Making plugins](docs/advanced/making%20plugins.md)
- Preact renders page HTML at build time. Keep DOM access in browser scripts, usually
  `quartz/components/scripts/*.inline.ts` for core components. Initialize page-specific behavior
  on `nav` and use `window.addCleanup` to remove listeners or dispose of resources on SPA navigation.
  Test both a fresh load and navigation from another page.
  [Creating components](docs/advanced/creating%20components.md) · [SPA routing](docs/features/SPA%20Routing.md)
- `ContentIndex` generates `static/contentIndex.json`, `sitemap.xml`, and `index.xml` with this
  configuration. Search, Explorer, and graph consume the content index. After changes to indexed
  metadata or URLs, inspect the affected generated files and check the relevant UI.
  [ContentIndex](docs/plugins/ContentIndex.md) · [Full-text search](docs/features/full-text%20search.md)
- Follow `.prettierrc` with two-space indentation, a 100-character print width, trailing commas,
  and no semicolons. Use strict TypeScript and ESM-compatible imports. Name Preact components in
  PascalCase and helpers in camelCase.

## Development and verification

Use Node 22+ and npm 10.9.2+. The pinned Node version is in `.node-version`. Run commands from the
repo root and install the locked dependencies with `npm ci`.

| Command                    | Use                                                                         |
| -------------------------- | --------------------------------------------------------------------------- |
| `npm run serve`            | Preview the blog with hot reload at `http://localhost:8080/`                |
| `npm run docs`             | Preview the Quartz documentation with the same site configuration           |
| `npx quartz build`         | Build the blog from `content/` for GitHub Pages                             |
| `npx quartz build -d docs` | Verify a clean build with the documentation as input                        |
| `npm test`                 | Run the TypeScript tests with `tsx --test`                                  |
| `npm run check`            | Run the strict TypeScript and Prettier checks                               |
| `npm run format`           | Format all supported files. For one file, use `npx prettier <file> --write` |

Quartz clears the output directory before a full build. Both inputs default to `public/`.
Use `-o <output-dir>` with a dedicated generated directory when keeping both outputs or preserving an
existing preview. [Build flags](docs/build.md) · [GitHub Pages hosting](docs/hosting.md#github-pages)

- Run `npm test`, `npm run check`, and `npx quartz build -d docs` before submitting. Also build
  `content/` for changes to site content, routing, plugins, or rendering. Report any failed checks.
- Add focused `*.test.ts` regression tests next to behavior changes using `node:test` and
  `node:assert`. Start with `quartz/util/path.test.ts`, `quartz/components/scripts/search.test.ts`,
  or the tests in `custom/` for SEO, localized tags, and graph filtering. There is no coverage threshold.
- For navigation or layout changes, preview `/`, `/en/`, `/es/`, and a nested page on desktop and
  mobile. Exercise the language switcher, Explorer, tags, search, or graph as applicable. For SEO
  changes, inspect the emitted canonical URL, language alternates, and structured data.
  [Quartz layout and breakpoints](docs/layout.md#layout-breakpoints)

## Synchronizing content and updating Quartz

Run `git status --short`, `git branch --show-current`, and `git remote -v` before syncing. For this
site, `origin` is the blog repository and `v4` is the branch that triggers the GitHub Pages deploy.
Quartz uses `upstream` for updates from the Quartz project.

| Command                                          | Use                                                                                            |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `npm run sync` or `npx quartz sync`              | Stage and commit local changes, pull from `origin/v4`, and push the current branch to `origin` |
| `npm run sync -- --no-commit --no-push`          | Pull changes from `origin/v4` and skip the automatic commit and push                           |
| `npm run sync -- --no-pull --no-push`            | Create the automatic commit locally                                                            |
| `npm run sync -- --no-pull`                      | Skip the pull when making the first push to an empty remote branch                             |
| `npm run sync -- -m "docs: update blog content"` | Override the default commit message during a normal sync                                       |
| `npx quartz sync --help`                         | List options, including `-d <content-dir>` and `-v`                                            |
| `npx quartz update`                              | Pull Quartz updates from `upstream/v4`, then install dependencies                              |
| `npx quartz restore`                             | Restore the content directory from Quartz's cache after an interrupted sync or update          |

With the default flags, sync runs `git add .` and pushes with `git push -uf`. Review the whole
working tree before syncing. Use an explicit commit and a regular `git push` when you need to publish
selected changes or preserve remote history. The `-d` flag selects the content directory for the cache.
The commit still stages the whole working tree when run from the repo root.
[Setting up your GitHub repository](docs/setting%20up%20your%20GitHub%20repository.md)

Before upgrading Quartz, save local work and review changes to core files and site-specific
integrations after the merge. Before running `restore`, confirm that `.quartz-cache/content-cache/`
contains the expected backup and save any current work outside the target directory. Restore replaces
that directory and consumes the backup. [Upgrading Quartz](docs/upgrading.md)

## Commits and pull requests

- Keep commits focused and use Conventional Commit prefixes such as `feat:`, `fix:`, `docs:`, or
  `test:`. Automated content sync commits use `Quartz sync: <date>`.
- Explain the change and motivation, link relevant issues, and report verification commands and
  results. Include before-and-after screenshots for visual changes. Review generated or AI-assisted
  changes before submission. [Pull request template](.github/pull_request_template.md)
