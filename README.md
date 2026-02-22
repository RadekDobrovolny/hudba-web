# Hudba Web

Minimal static music magazine built with Astro, Tailwind CSS, and Payload CMS.

## Requirements

- Node.js 20+ (LTS recommended)
- npm

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Build fetches all posts from Payload CMS at build time and generates static pages into `dist/`.

## Environment Variables

- `CMS_API_URL` (optional): Payload posts endpoint.  
  Default: `https://cms-hudba.hippou.cz/api/posts`
- `CMS_PAGE_LIMIT` (optional): page size for API pagination.  
  Default: `20`
- `SITE_URL` (optional): site URL for Astro.  
  Default: `https://radekdobrovolny.github.io`
- `BASE_PATH` (optional): base path for GitHub Pages deployment.  
  Default: `/${repo-name}/`

## Deployment

Workflow is defined in `.github/workflows/deploy.yml`.

On each push to `main`, GitHub Actions:

1. installs dependencies with `npm ci`
2. runs static build
3. deploys `dist/` to branch `gh-pages`
