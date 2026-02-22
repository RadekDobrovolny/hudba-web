export interface LexicalRoot {
  root?: {
    children?: LexicalNode[];
  };
}

export interface LexicalNode {
  type?: string;
  children?: LexicalNode[];
  [key: string]: unknown;
}

export interface Post {
  id: number | string;
  title: string;
  slug: string;
  coverImage?: unknown;
  tags?: unknown[];
  content?: LexicalRoot | null;
  publishedAt?: string | null;
}

interface PostsPage {
  docs: unknown[];
  hasNextPage: boolean;
}

const DEFAULT_API_URL = "https://cms-hudba.hippou.cz/api/posts";
const DEFAULT_PAGE_LIMIT = 20;

function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPost(value: unknown): value is Post {
  if (!isObject(value)) {
    return false;
  }

  return (
    (typeof value.id === "string" || typeof value.id === "number") &&
    typeof value.title === "string" &&
    typeof value.slug === "string"
  );
}

function isPostsPage(value: unknown): value is PostsPage {
  if (!isObject(value)) {
    return false;
  }

  return Array.isArray(value.docs) && typeof value.hasNextPage === "boolean";
}

async function fetchPage(endpoint: URL): Promise<PostsPage> {
  let response: Response;
  try {
    response = await fetch(endpoint);
  } catch (error) {
    throw new Error(
      `Failed to reach CMS API at ${endpoint.toString()}: ${toErrorMessage(error)}`,
    );
  }

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `CMS API request failed (${response.status}) at ${endpoint.toString()}: ${body.slice(0, 400)}`,
    );
  }

  const payload: unknown = await response.json();
  if (!isPostsPage(payload)) {
    throw new Error(
      `CMS API response has unexpected shape at ${endpoint.toString()}`,
    );
  }

  return payload;
}

function parsePublishedAt(publishedAt: string | null | undefined): number {
  if (!publishedAt) {
    return Number.NaN;
  }

  const timestamp = new Date(publishedAt).getTime();
  return Number.isNaN(timestamp) ? Number.NaN : timestamp;
}

export async function fetchPublishedPosts(): Promise<Post[]> {
  const apiUrl = process.env.CMS_API_URL ?? DEFAULT_API_URL;
  const pageLimit = Number(process.env.CMS_PAGE_LIMIT ?? DEFAULT_PAGE_LIMIT);

  const allPosts: Post[] = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const endpoint = new URL(apiUrl);
    endpoint.searchParams.set("page", String(page));
    endpoint.searchParams.set("limit", String(pageLimit));

    const postsPage = await fetchPage(endpoint);
    const parsedPosts = postsPage.docs.filter(isPost);

    allPosts.push(...parsedPosts);
    hasNextPage = postsPage.hasNextPage;
    page += 1;
  }

  return allPosts
    .filter((post) => !Number.isNaN(parsePublishedAt(post.publishedAt)))
    .sort(
      (a, b) =>
        parsePublishedAt(b.publishedAt) - parsePublishedAt(a.publishedAt),
    );
}
