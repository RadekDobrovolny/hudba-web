# PRD -- Static Music Magazine (Astro + Payload + GitHub Pages)

## 1. Overview

This project aims to build a minimal static music magazine website
using:

-   Astro (Static Site Generation)
-   Tailwind CSS
-   Payload CMS (REST API)
-   GitHub Pages for hosting

The website will fetch published posts from a self-hosted Payload CMS
instance and generate fully static HTML pages at build time.

This is an MVP version --- no advanced features.

------------------------------------------------------------------------

## 2. Goals

-   Fetch all published posts from Payload CMS at build time
-   Convert Payload Lexical rich text into HTML
-   Generate static homepage and post detail pages
-   Deploy to GitHub Pages
-   Keep implementation simple and clean

------------------------------------------------------------------------

## 3. Tech Stack

-   Astro (latest stable)
-   TypeScript
-   Tailwind CSS
-   Static Site Generation (no SSR)
-   GitHub Actions for deployment

------------------------------------------------------------------------

## 4. Data Source

### API Endpoint

https://cms-hudba.hippou.cz/api/posts

### Pagination

/api/posts?page=1&limit=10

### Example Response Structure

``` json
{
  "docs": [
    {
      "id": 1,
      "title": "První článek",
      "slug": "prvni-clanek",
      "coverImage": null,
      "tags": [],
      "content": {
        "root": {
          "children": []
        }
      },
      "publishedAt": "2026-02-22T12:00:00.000Z"
    }
  ],
  "hasNextPage": false,
  "page": 1,
  "totalPages": 1
}
```

------------------------------------------------------------------------

## 5. Data Fetching Requirements

At build time:

1.  Fetch first page (`page=1`)
2.  Continue fetching while `hasNextPage === true`
3.  Merge all `docs`
4.  Filter posts that have `publishedAt` set
5.  Sort by `publishedAt` DESC

If API is unreachable → build must fail clearly.

No client-side fetching allowed.

------------------------------------------------------------------------

## 6. Rich Text Handling (Lexical JSON)

Payload uses Lexical rich text JSON format.

The system must implement a minimal serializer that converts Lexical
nodes into HTML.

Supported node types:

-   paragraph → `<p>`
-   heading → `<h1>`--`<h6>`
-   text
-   bold → `<strong>`
-   italic → `<em>`
-   unordered list → `<ul><li>`
-   ordered list → `<ol><li>`
-   link → `<a href="...">`

Unsupported node types should be ignored gracefully.

Serialized HTML must be rendered using:

``` astro
<Fragment set:html={htmlContent} />
```

------------------------------------------------------------------------

## 7. Pages to Generate

### Homepage (/)

Requirements:

-   Display up to 20 latest posts
-   Sorted by date DESC
-   For each post:
    -   Title (link)
    -   Published date
    -   Excerpt (first 200 characters of plain text)
    -   Cover image (if exists)

------------------------------------------------------------------------

### Post Detail Page (/posts/\[slug\])

Generated using `getStaticPaths`.

Each page must include:

-   Title
-   Published date
-   Cover image (if exists)
-   Full serialized HTML content

------------------------------------------------------------------------

## 8. Styling (Tailwind CSS)

Requirements:

-   Centered layout
-   Max width \~800px
-   Generous vertical spacing
-   Clean typography
-   Bold large titles
-   Subtle hover effect on homepage list
-   Fully responsive

------------------------------------------------------------------------

## 9. Astro Configuration

-   Use static output mode
-   Configure `site` and `base` for GitHub Pages
-   Support deployment to:

https://`<username>`{=html}.github.io/`<repo-name>`{=html}/

Base path must be configurable.

------------------------------------------------------------------------

## 10. Deployment

Create GitHub Actions workflow:

.github/workflows/deploy.yml

Workflow requirements:

-   Trigger on push to main
-   Use Node LTS
-   Install dependencies
-   Run `npm run build`
-   Deploy `/dist` to `gh-pages` branch

------------------------------------------------------------------------

## 11. Project Structure

    /src
      /lib
        api.ts
        lexicalSerializer.ts
      /layouts
        BaseLayout.astro
      /pages
        index.astro
        /posts
          [slug].astro
    /public
    astro.config.mjs
    tailwind.config.mjs
    package.json
    .github/workflows/deploy.yml

------------------------------------------------------------------------

## 12. Non-Functional Requirements

-   Fully static output
-   No runtime API calls
-   Clean TypeScript structure
-   Clear README with setup and deployment instructions

------------------------------------------------------------------------

## 13. Out of Scope (MVP)

-   RSS
-   Search
-   Pagination UI
-   Tag pages
-   Comments
-   Draft preview
-   Advanced SEO features

------------------------------------------------------------------------

## 14. Success Criteria

-   `npm run build` produces static `/dist`
-   Pages render correct content
-   Deployment works on GitHub Pages
-   No runtime dependency on CMS
-   Clean and maintainable structure
