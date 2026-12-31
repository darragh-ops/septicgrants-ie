import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface GuideSource {
  title: string;
  url: string;
}

export interface GuideMeta {
  id: string;
  slug: string;
  h1: string;
  title_tag: string;
  meta_description: string;
  sources: GuideSource[];
  sources_count: number;
  drafted: string;
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface Guide extends GuideMeta {
  /** Path slug without slashes, e.g. "septic-tank-replacement-cost-ireland". */
  path: string;
  summary: string;
  html: string;
  faqs: GuideFaq[];
}

const GUIDE_IDS = ["SG-001", "SG-002", "SG-003"];

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Turn absolute septicgrants.ie links into links relative to the page depth. */
function localHref(url: string, depth: number): string {
  if (!url.startsWith("https://septicgrants.ie/")) return url;
  const rest = url.slice("https://septicgrants.ie/".length);
  const prefix = depth === 0 ? "./" : "../".repeat(depth);
  if (rest === "") return prefix;
  if (rest.startsWith("#")) return prefix + rest;
  return prefix + rest;
}

function inline(text: string, depth: number): string {
  let out = escapeHtml(text);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, url: string) => {
    const href = localHref(url.replaceAll("&amp;", "&"), depth);
    const external = /^https?:\/\//.test(href);
    const attrs = external ? ' target="_blank" rel="noopener"' : "";
    return `<a href="${escapeHtml(href)}"${attrs}>${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return out;
}

function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1")
    .replace(/\*\*/g, "")
    .trim();
}

function splitRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function renderMarkdown(markdown: string, depth: number): { html: string; faqs: GuideFaq[] } {
  const lines = markdown.split(/\r?\n/);
  const out: string[] = [];
  const faqs: GuideFaq[] = [];
  let i = 0;
  let inFaq = false;
  let faqQuestion: string | null = null;
  let faqAnswer: string[] = [];

  const closeFaq = () => {
    if (faqQuestion) faqs.push({ question: faqQuestion, answer: faqAnswer.join(" ").trim() });
    faqQuestion = null;
    faqAnswer = [];
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      i++;
      continue;
    }
    if (trimmed.startsWith("<!--")) {
      i++;
      continue;
    }
    if (trimmed === "---") {
      i++;
      continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(trimmed);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      if (level === 1) {
        i++;
        continue; // h1 is rendered by the page template
      }
      if (level === 2) {
        closeFaq();
        inFaq = /^frequently asked questions/i.test(text);
      }
      if (level === 3 && inFaq) {
        closeFaq();
        faqQuestion = plain(text);
      } else if (level === 3) {
        // not a FAQ question
      }
      const id = plain(text)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      out.push(`<h${level} id="${id}">${inline(text, depth)}</h${level}>`);
      i++;
      continue;
    }
    if (trimmed.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = splitRow(lines[i]);
        if (!cells.every((cell) => /^:?-{2,}:?$/.test(cell) || cell === "")) rows.push(cells);
        i++;
      }
      if (rows.length) {
        const [head, ...body] = rows;
        const thead = `<thead><tr>${head.map((c) => `<th>${inline(c, depth)}</th>`).join("")}</tr></thead>`;
        const tbody = `<tbody>${body
          .map((row) => `<tr>${row.map((c) => `<td>${inline(c, depth)}</td>`).join("")}</tr>`)
          .join("")}</tbody>`;
        out.push(`<div class="table-wrap"><table class="data">${thead}${tbody}</table></div>`);
      }
      continue;
    }
    const bullet = /^[-*]\s+(.*)$/.exec(trimmed);
    const numbered = /^\d+\.\s+(.*)$/.exec(trimmed);
    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      const items: string[] = [];
      while (i < lines.length) {
        const t = lines[i].trim();
        const m = ordered ? /^\d+\.\s+(.*)$/.exec(t) : /^[-*]\s+(.*)$/.exec(t);
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag} class="guide-list">${items.map((item) => `<li>${inline(item, depth)}</li>`).join("")}</${tag}>`);
      continue;
    }
    // paragraph: gather consecutive plain lines
    const para: string[] = [];
    while (i < lines.length) {
      const t = lines[i].trim();
      if (!t || t.startsWith("|") || /^#{1,3}\s/.test(t) || /^[-*]\s+/.test(t) || /^\d+\.\s+/.test(t) || t === "---") break;
      para.push(t);
      i++;
    }
    const text = para.join(" ");
    if (inFaq && faqQuestion) faqAnswer.push(plain(text));
    const isCallout = /^not sure which/i.test(text) || /^check which route/i.test(text);
    out.push(`<p${isCallout ? ' class="callout"' : ""}>${inline(text, depth)}</p>`);
  }
  closeFaq();
  return { html: out.join("\n"), faqs };
}

function stripDraft(markdown: string): { body: string; appendix: string } {
  const marker = markdown.search(/^## Appendix \(not for publication\)/m);
  const body = marker >= 0 ? markdown.slice(0, marker) : markdown;
  const appendix = marker >= 0 ? markdown.slice(marker) : "";
  return { body: body.replace(/<!--[\s\S]*?-->/g, "").replace(/\n---\s*$/g, "\n"), appendix };
}

export function loadGuides(depth: number): Guide[] {
  return GUIDE_IDS.map((id) => {
    const meta = JSON.parse(readFileSync(join("content/guides", `${id}-meta.json`), "utf8")) as GuideMeta;
    const raw = readFileSync(join("content/guides", `${id}.md`), "utf8");
    const { body } = stripDraft(raw);
    const { html, faqs } = renderMarkdown(body, depth);
    const firstPara = body
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p && !p.startsWith("#"));
    return {
      ...meta,
      path: meta.slug.replace(/^\/guides\//, "").replace(/\/$/, ""),
      summary: plain(firstPara ?? meta.meta_description),
      html,
      faqs,
    };
  });
}
