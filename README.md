# Contentful Next.js Demo

A small server-rendered example of fetching published editorial content from Contentful's Content Delivery API, validating it at runtime, and rendering a page and hero section with Next.js, React, and TypeScript.

## Requirements

- Node.js 22.18 or later and pnpm 12.26.0.
- An authorized Contentful space and environment containing published test content and a Delivery API token. Never commit credentials or personal data.

## Content model

Create and publish a `page` entry with `title` (nonempty text), `slug` (unique text), and `sectionsI` (an array of linked entries). The supported linked entry type is `heroSection`, with `heading` (nonempty text), `bodyText` (supported rich text), and `imageId` (a linked published image asset). The asset must have a nonempty description used as alt text, image dimensions, an image content type, and an HTTPS URL on `images.ctfassets.net`. Unsupported or invalid sections display a fallback. Embedded rich-text entries and assets are not supported.

The dynamic route `/<slug>` is rendered on the server for each request and fetches published `page` entries matching the slug. Missing pages return not found; malformed page data, duplicate slugs, missing configuration, or failed API requests produce the error UI. Its **Try again** button retries the server render; if the underlying problem persists, the error remains visible. Only published Delivery API content is used; preview and content management are outside the demo.

## Setup

1. Copy `.env.example` to `.env.local` and set `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT`, and `CONTENTFUL_DELIVERY_ACCESS_TOKEN` locally. Keep `.env.local` private and untracked.
2. Install dependencies with `pnpm install --frozen-lockfile`.
3. Run `pnpm dev` and open `http://localhost:3000/<slug>` using the slug of a published page.

On Windows PowerShell, use `pnpm.cmd` if the `pnpm.ps1` shim is blocked by execution policy.

## Checks

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

The automated tests cover synthetic rich-text validation and do not require Contentful credentials; they do not cover the complete Contentful integration or browser retry flow. The app fetches published content at request time, so exercising live pages requires access to the configured Contentful environment. Verify missing-page, invalid-section, and unavailable-service behavior using authorized test content or controlled fixtures. No credentials are required for an unconfigured error-state check.
