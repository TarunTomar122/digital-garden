import fs from "fs";
import path from "path";
import matter from "gray-matter";

export type ProjectLink = { type?: string; url: string };

export type ProjectMeta = {
  slug: string;
  title: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  updated?: string;
  related?: string[];
  cover?: string;
  date?: string;
  links?: ProjectLink[];
  tags?: string[];
  wip?: boolean;
};

const projectsDir = path.join(process.cwd(), "projects");

export function getAllProjects(): ProjectMeta[] {
  if (!fs.existsSync(projectsDir)) return [];
  const files = fs
    .readdirSync(projectsDir)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  const items = files.map((filename) => {
    const fullPath = path.join(projectsDir, filename);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(raw);
    const firstLine = (content.split("\n")[0] || "").trim();
    const derivedTitle = firstLine.replace(/^#\s+/, "").trim();
    const title = (data.title as string) || derivedTitle || filename.replace(/\.(md|mdx)$/i, "");
    const description = (data.description as string) || undefined;
    const { seoTitle, seoDescription, updated, related } = getSearchMeta(data);
    const cover = (data.cover as string) || content.match(/!\[[^\]]*\]\((\/[^)\s]+)\)/)?.[1];
    const date = (data.date as string) || undefined;
    const tags = (data.tags as string[]) || undefined;
    const slug = filename.replace(/\.(md|mdx)$/i, "");
    const wip = data.wip === true;
    return { slug, title, description, seoTitle, seoDescription, updated, related, cover, date, tags, wip } satisfies ProjectMeta;
  });

  return items.sort((a, b) => {
    if (a.date && b.date) return a.date < b.date ? 1 : -1;
    if (a.date) return -1;
    if (b.date) return 1;
    return a.title.localeCompare(b.title);
  });
}

export function getProjectBySlug(
  slug: string
): { content: string; meta: ProjectMeta } | null {
  const candidates = [
    path.join(projectsDir, `${slug}.md`),
    path.join(projectsDir, `${slug}.mdx`),
  ];
  const existing = candidates.find((p) => fs.existsSync(p));
  if (!existing) return null;
  const raw = fs.readFileSync(existing, "utf8");
  const { data, content } = matter(raw);
  const firstLine = (content.split("\n")[0] || "").trim();
  const derivedTitle = firstLine.replace(/^#\s+/, "").trim();
  const title = (data.title as string) || derivedTitle || slug;
  const description = (data.description as string) || undefined;
  const { seoTitle, seoDescription, updated, related } = getSearchMeta(data);
  const cover = (data.cover as string) || content.match(/!\[[^\]]*\]\((\/[^)\s]+)\)/)?.[1];
  const date = (data.date as string) || undefined;
  const tags = (data.tags as string[]) || undefined;
  const links: ProjectLink[] | undefined = normalizeLinks((data as any).links);
  const wip = data.wip === true;
  return { content, meta: { slug, title, description, seoTitle, seoDescription, updated, related, cover, date, links, tags, wip } };
}

function normalizeLinks(input: any): ProjectLink[] | undefined {
  if (!input) return undefined;
  const output: ProjectLink[] = [];
  if (Array.isArray(input)) {
    let pendingType: string | undefined = undefined;
    for (const item of input) {
      if (typeof item === "string") {
        output.push({ url: item });
        pendingType = undefined;
        continue;
      }
      if (item && typeof item === "object") {
        if (typeof item.url === "string") {
          output.push({ type: item.type ?? pendingType, url: item.url });
          pendingType = undefined;
          continue;
        }
        if (typeof item.type === "string") {
          pendingType = item.type;
          continue;
        }
        // fallback keys some people use
        const url = item.link || item.href;
        if (typeof url === "string") {
          output.push({ type: item.type ?? pendingType, url });
          pendingType = undefined;
        }
      }
    }
  } else if (typeof input === "object") {
    for (const [key, val] of Object.entries(input)) {
      if (typeof val === "string") output.push({ type: key, url: val });
    }
  }
  return output.length ? output : undefined;
}

function getSearchMeta(data: Record<string, unknown>) {
  return {
    seoTitle: typeof data.seoTitle === "string" ? data.seoTitle : undefined,
    seoDescription: typeof data.seoDescription === "string" ? data.seoDescription : undefined,
    updated: typeof data.updated === "string" ? data.updated : undefined,
    related: Array.isArray(data.related)
      ? data.related.filter((value): value is string => typeof value === "string")
      : undefined,
  };
}
