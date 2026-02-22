import type { LexicalNode, LexicalRoot } from "@/lib/api";

const BOLD_FORMAT_FLAG = 1;
const ITALIC_FORMAT_FLAG = 2;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value);
}

function normalizeChildren(node: LexicalNode): LexicalNode[] {
  return Array.isArray(node.children) ? node.children : [];
}

function normalizeHeadingTag(tag: unknown): "h1" | "h2" | "h3" | "h4" | "h5" | "h6" {
  if (typeof tag !== "string") {
    return "h2";
  }

  return /^h[1-6]$/.test(tag) ? (tag as "h1" | "h2" | "h3" | "h4" | "h5" | "h6") : "h2";
}

function applyTextFormatting(text: string, format: unknown): string {
  if (typeof format === "number") {
    let formatted = text;
    if ((format & BOLD_FORMAT_FLAG) === BOLD_FORMAT_FLAG) {
      formatted = `<strong>${formatted}</strong>`;
    }
    if ((format & ITALIC_FORMAT_FLAG) === ITALIC_FORMAT_FLAG) {
      formatted = `<em>${formatted}</em>`;
    }

    return formatted;
  }

  if (typeof format === "string") {
    const tokens = new Set(format.split(/\s+/).filter(Boolean));
    let formatted = text;
    if (tokens.has("bold")) {
      formatted = `<strong>${formatted}</strong>`;
    }
    if (tokens.has("italic")) {
      formatted = `<em>${formatted}</em>`;
    }

    return formatted;
  }

  return text;
}

function resolveLinkHref(node: LexicalNode): string | null {
  if (typeof node.url === "string") {
    return node.url;
  }

  if (
    node.fields &&
    typeof node.fields === "object" &&
    node.fields !== null &&
    "url" in node.fields &&
    typeof (node.fields as { url?: unknown }).url === "string"
  ) {
    return (node.fields as { url: string }).url;
  }

  return null;
}

function serializeChildren(children: LexicalNode[]): string {
  return children.map(serializeNode).join("");
}

function serializeNode(node: LexicalNode): string {
  const children = normalizeChildren(node);

  switch (node.type) {
    case "root":
      return serializeChildren(children);
    case "paragraph":
      return `<p>${serializeChildren(children)}</p>`;
    case "heading": {
      const tag = normalizeHeadingTag(node.tag);
      return `<${tag}>${serializeChildren(children)}</${tag}>`;
    }
    case "text": {
      const text = typeof node.text === "string" ? escapeHtml(node.text) : "";
      return applyTextFormatting(text, node.format);
    }
    case "list": {
      const listTag = node.listType === "number" ? "ol" : "ul";
      return `<${listTag}>${serializeChildren(children)}</${listTag}>`;
    }
    case "listitem":
    case "list-item":
      return `<li>${serializeChildren(children)}</li>`;
    case "link": {
      const href = resolveLinkHref(node);
      const content = serializeChildren(children);
      if (!href) {
        return content;
      }

      return `<a href="${escapeAttribute(href)}">${content}</a>`;
    }
    default:
      return serializeChildren(children);
  }
}

export function serializeLexicalToHtml(content: LexicalRoot | null | undefined): string {
  if (!content?.root?.children) {
    return "";
  }

  return serializeChildren(content.root.children);
}

function collectPlainText(node: LexicalNode): string {
  if (node.type === "text" && typeof node.text === "string") {
    return node.text;
  }

  const children = normalizeChildren(node);
  const childrenText = children.map(collectPlainText).join(" ");

  if (
    node.type === "paragraph" ||
    node.type === "heading" ||
    node.type === "listitem" ||
    node.type === "list-item"
  ) {
    return `${childrenText}\n`;
  }

  return childrenText;
}

export function extractPlainTextFromLexical(
  content: LexicalRoot | null | undefined,
): string {
  if (!content?.root?.children) {
    return "";
  }

  return content.root.children
    .map(collectPlainText)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function createExcerpt(
  content: LexicalRoot | null | undefined,
  length = 200,
): string {
  const text = extractPlainTextFromLexical(content);

  if (text.length <= length) {
    return text;
  }

  return `${text.slice(0, length).trimEnd()}...`;
}
