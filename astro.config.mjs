import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

const repositoryName =
  process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "hudba-web";
const defaultBase = `/${repositoryName}/`;
const rawBase = process.env.BASE_PATH ?? defaultBase;
const baseWithLeadingSlash = rawBase.startsWith("/") ? rawBase : `/${rawBase}`;
const normalizedBase = baseWithLeadingSlash.endsWith("/")
  ? baseWithLeadingSlash
  : `${baseWithLeadingSlash}/`;

export default defineConfig({
  output: "static",
  site: process.env.SITE_URL ?? "https://radekdobrovolny.github.io",
  base: normalizedBase,
  vite: {
    plugins: [tailwindcss()],
  },
});
