import { Blog } from "@/types";
import { initialBlogs } from "@/data/blogs";

export const GITHUB_USER = "lokesh-repaka";
export const GITHUB_REPO = "articles";
export const GITHUB_BRANCH = "main";
export const GITHUB_RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/${GITHUB_BRANCH}`;
export const GITHUB_API_BASE = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}`;

function inferTags(slug: string, title: string, markdown: string): string[] {
  const primary = `${slug} ${title}`.toLowerCase();
  const secondary = markdown.slice(0, 1500).toLowerCase();
  const candidates: Array<[string, string]> = [
    ["model governance", "Model Governance"],
    ["canary", "Canary & Shadowing"],
    ["evaluating", "LLM Evaluation"],
    ["mlflow", "MLflow"],
    ["agent runtime", "Agent Runtime"],
    ["finops", "FinOps Budgets"],
    ["mcp", "MCP / A2A"],
    ["sandboxing", "Sandboxing"],
    ["guardrails", "Guardrails"],
    ["kill switch", "Kill Switches"],
    ["openmetadata", "OpenMetadata"],
    ["data governance", "Data Governance"],
    ["lineage", "Data Lineage"],
    ["pii", "PII Classification"],
    ["data quality", "Data Quality"],
    ["vault", "HashiCorp Vault"],
    ["secrets", "Secrets Governance"],
    ["openfga", "OpenFGA"],
    ["authorization", "Authorization"],
    ["policy governance", "Policy Governance"],
    ["opa", "OPA Rego"],
    ["spiffe", "SPIFFE/SPIRE"],
    ["spire", "SPIFFE/SPIRE"],
    ["mtls", "mTLS"],
    ["mutual tls", "mTLS"],
    ["keycloak", "Keycloak"],
    ["ai governance", "AI Governance"],
    ["zero trust", "Zero Trust"],
    ["langgraph", "LangGraph"],
    ["multi-agent", "Multi-Agent Systems"],
    ["rag", "Enterprise RAG"],
    ["kubernetes", "Kubernetes"],
    ["docker", "Docker"],
    ["identity", "Identity Governance"],
  ];

  const tags: string[] = [];
  // Prioritize matches in slug + title first so series intro mentions don't overshadow topic tags
  for (const [needle, label] of candidates) {
    if (primary.includes(needle) && !tags.includes(label)) {
      tags.push(label);
    }
    if (tags.length >= 4) break;
  }
  if (tags.length < 4) {
    for (const [needle, label] of candidates) {
      if (secondary.includes(needle) && !tags.includes(label)) {
        tags.push(label);
      }
      if (tags.length >= 4) break;
    }
  }

  return tags.length > 0 ? tags : ["AI Engineering", "Architecture"];
}

export function parseBlogMeta(markdown: string, slug: string) {
  const lines = markdown.split("\n");
  const titleLine = lines.find((l) => l.startsWith("# "));
  const title = titleLine ? titleLine.replace(/^# /, "").trim() : slug;

  const descLine = lines.find((l) => /^\*[^*].+\*$/.test(l.trim()));
  const desc = descLine ? descLine.replace(/^\*|\*$/g, "").trim() : "";

  const wordCount = markdown.split(/\s+/).length;
  const mins = Math.max(1, Math.round(wordCount / 200));

  const imgMatch = markdown.match(/!\[.*?\]\((?:\.\/)?(images\/[^)]+)\)/);
  const img = imgMatch ? `${GITHUB_RAW_BASE}/articles/${slug}/${imgMatch[1]}` : "";

  const tags = inferTags(slug, title, markdown);

  return { title, desc, img, badge: `${mins} MIN READ`, tags };
}

interface GitHubContentItem {
  name: string;
  type: string;
  path: string;
}

export async function fetchGitHubBlogs(): Promise<Blog[]> {
  try {
    const res = await fetch(`${GITHUB_API_BASE}/contents/articles?ref=${GITHUB_BRANCH}`, {
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (!res.ok) {
      return initialBlogs;
    }

    const items = (await res.json()) as GitHubContentItem[];
    if (!Array.isArray(items)) {
      return initialBlogs;
    }

    const articleDirs = items
      .filter((item) => item.type === "dir" && !item.name.startsWith("."))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    const fetchedBlogs = await Promise.all(
      articleDirs.map(async (dir): Promise<Blog | null> => {
        const slug = dir.name;
        const rawUrl = `${GITHUB_RAW_BASE}/articles/${slug}/README.md`;
        const localMatch = initialBlogs.find(
          (b) => b.githubSlug === slug || b.id === slug
        );

        try {
          const mdRes = await fetch(rawUrl, { cache: "no-store" });
          if (!mdRes.ok) return localMatch ?? null;
          const markdown = await mdRes.text();
          const meta = parseBlogMeta(markdown, slug);

          return {
            id: localMatch?.id ?? slug,
            title: meta.title || localMatch?.title || slug,
            category: localMatch?.category ?? "governance",
            badge: localMatch?.badge ?? meta.badge,
            date: localMatch?.date ?? "2026",
            desc: meta.desc || localMatch?.desc || "",
            tags: localMatch?.tags?.length ? localMatch.tags : meta.tags,
            img: meta.img || localMatch?.img || "",
            githubSlug: slug,
            githubRaw: rawUrl,
            content: localMatch?.content,
          };
        } catch {
          return localMatch ?? null;
        }
      })
    );

    const validBlogs = fetchedBlogs.filter((b): b is Blog => b !== null);
    if (validBlogs.length > 0) {
      return validBlogs;
    }
  } catch (e) {
    console.warn("Could not sync blogs from GitHub articles repo:", e);
  }

  return initialBlogs;
}

export async function fetchArticleMarkdown(slug: string): Promise<{ markdown: string; title?: string }> {
  const safeSlug = slug || "01-ai-and-identity-governance";
  try {
    const rawUrl = `${GITHUB_RAW_BASE}/articles/${safeSlug}/README.md`;
    const res = await fetch(rawUrl, { cache: "no-store" });
    if (res.ok) {
      const rawMarkdown = await res.text();
      const baseImgUrl = `${GITHUB_RAW_BASE}/articles/${safeSlug}/`;
      const fixedMarkdown = rawMarkdown.replace(
        /!\[([^\]]*)\]\((?:\.\/)?(images\/[^)]+)\)/g,
        (_, alt, path) => `![${alt}](${baseImgUrl}${path})`
      );
      return { markdown: fixedMarkdown };
    }
  } catch (e) {
    console.error("Error fetching article from GitHub:", e);
  }

  const localBlog =
    initialBlogs.find((b) => b.githubSlug === safeSlug || b.id === safeSlug) ||
    initialBlogs[0];
  if (localBlog && localBlog.content) {
    return { markdown: localBlog.content, title: localBlog.title };
  }

  return { markdown: "# Article Not Found\n\nCould not locate this article content." };
}
