# ADR 0006 — SEO and answer-engine surfaces in `apps/frontend`

- **Status**: Accepted
- **Date**: 2026-12-03

## Context

The portfolio should rank for its owner's name and be quotable by answer engines (ChatGPT, Perplexity, Claude, Google AI Overviews). An audit on 2026-12-03 found no canonical URLs, Open Graph tags, or structured data; a `Home` title; a hidden `<h1>Loading…</h1>` on every page; an indexable `/storybook/`; and an `llms.txt` with duplicated content. Search and agent surfaces must stay in sync with the résumé without hand-copied text, and must not leak personal data.

## Decision

1. **Metadata from one place.** `apps/frontend/lib/seo/site-seo.ts` builds root and per-page metadata (canonical, Open Graph `profile`, Twitter card, robots). Pages call `buildPageMetadata`; Next merges `openGraph`/`twitter` shallowly, so shared fields are restated per page. Social descriptions are capped at 125 characters.
2. **Structured data derived from data.** `lib/seo/json-ld.ts` builds one `@graph` per page from `resumeData` and page content: `Person`, `WebSite`, `ProfilePage` on `/`; `CollectionPage` with `MobileApplication` and `SoftwareSourceCode` on `/projects`; `TechArticle` on `/site-architecture`; `BreadcrumbList` everywhere. Nodes share stable `@id`s; Person references also carry `name` and `url` because Google does not resolve `@id`s for author/publisher. No `telephone`, no invented ratings, no `FAQPage`.
3. **Only production is indexable.** `VERCEL_ENV === "production"` gates `index, follow`; previews, local, and CI builds get `noindex` and a `Disallow: /` robots.txt. `/storybook/` and `/ingest/` are disallowed and `/storybook/` sends `X-Robots-Tag: noindex`.
4. **AI crawlers are allowed.** No user-agent blocks. Agent text endpoints (`/llms.txt`, `/llms-full.txt`, `/resume.txt`, `/projects.txt`) are Markdown served as `text/plain` (so browsers display them) with `X-Robots-Tag: noindex` so they don't compete with the HTML pages.
5. **Answer-first content.** The home hero starts with a one-sentence factual answer, and a Quick facts `<dl>` lists role, location, focus, stack, and contact. `llms.txt` mirrors both.
6. **No phone number anywhere.** `ResumeData` has no phone field; guard tests fail on `tel:` links or phone-shaped numbers.
7. **Branded OG images** are generated at build time by `opengraph-image` route files via `lib/seo/og-image.tsx` (Raleway; satori cannot shape Lato).

## Alternatives considered

- **Hand-written JSON-LD per page**: rejected — drifts from `resumeData`.
- **`text/markdown` for the text endpoints**: rejected — some browsers download it instead of displaying it.
- **Blocking AI crawlers**: rejected — being cited by answer engines is a goal.
- **`FAQPage` schema for Quick facts**: rejected — Google limits FAQ rich results to authoritative government and health sites.

## Consequences

- **Pros**: one source of truth for search, social, and agent text; previews never get indexed; regressions caught by `lib/seo/*.test.ts`, `lib/agent-surfaces/*.test.ts`, and `apps/e2e/tests/routes/seo.spec.ts` (title, description length, canonical, OG image, one `<h1>`, heading order, image alts, JSON-LD types).
- **Cons**: adding a page means adding it to `SITEMAP_PATHS` (a unit test enforces this), giving it `buildPageMetadata`, a JSON-LD graph, and an `opengraph-image`.
- **Ops (outside the repo)**: Cloudflare 301 from `www` to the apex; Google Search Console and Bing Webmaster Tools verification and sitemap submission; LinkedIn Post Inspector to refresh cached previews.

## Related

- [ADR 0005](0005-cookieless-posthog-analytics.md) — analytics and UTM preservation, which the server-rendered home page relies on.
- `apps/frontend/lib/seo/`, `apps/frontend/lib/agent-surfaces/`.
