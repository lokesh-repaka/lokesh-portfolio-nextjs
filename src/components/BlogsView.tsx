"use client";

import React, { useState } from "react";
import { BlogCategory, Blog } from "@/types";

interface BlogsViewProps {
  categories: BlogCategory[];
  blogs: Blog[];
  isActive: boolean;
  onSelectBlog: (blogId: string) => void;
}

export const BlogsView: React.FC<BlogsViewProps> = ({
  categories,
  blogs,
  isActive,
  onSelectBlog,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const getShortCardHeading = (b: Blog): string => {
    const rawTitle = (b.title || "").trim();
    const slug = (b.githubSlug || b.id || "").toLowerCase();

    // Explicit clean overrides for known series titles
    if (/missing guardrail/i.test(rawTitle) || slug.includes("01-ai-and-identity")) {
      return "AI & Identity Governance";
    }
    if (/model governance/i.test(rawTitle) || slug.includes("model-governance")) {
      return "Model Governance";
    }
    if (/agent runtime/i.test(rawTitle) || slug.includes("agent-runtime")) {
      return "Agent Runtime Governance";
    }

    // 1. Take part before ":" or "—"
    let short = rawTitle.split(/[:—–]/)[0].trim();
    // 2. Strip trailing " for ...", " with ...", " using ...", " via ..."
    short = short
      .replace(/\s+(?:for|with|using|via)\b.*$/i, "")
      .trim();

    // 3. If still long (> 30 chars), keep first 3 words and strip any dangling connector
    if (short.length > 30) {
      const words = short.split(/\s+/).slice(0, 3);
      while (
        words.length > 1 &&
        /^(?:&|and|for|of|in|to|with|on|the|a|an)$/i.test(words[words.length - 1])
      ) {
        words.pop();
      }
      short = words.join(" ");
    }

    return short || "AI Engineering";
  };

  const filteredBlogs = blogs.filter((b) => {
    const matchesCategory = activeCategory === "all" || b.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesCategory;

    const matchesSearch =
      b.title.toLowerCase().includes(q) ||
      b.desc.toLowerCase().includes(q) ||
      (b.tags && b.tags.some((t) => t.toLowerCase().includes(q))) ||
      (b.category && b.category.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  return (
    <div id="view-blogs" className={`page-view ${isActive ? "active" : ""}`}>
      <div className="page-header">
        <div className="page-tag">Engineering Articles</div>
        <h2 className="page-title">
          Technical <span>Blogs</span>
        </h2>
        <p className="page-subtitle">
          Deep architectural analyses, real disaster post-mortems, and reproducible zero-trust code.
        </p>
      </div>

      {/* Real-Time Search Bar */}
      <div style={{ maxWidth: "560px", margin: "0 auto 1.4rem auto", position: "relative" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <span
            style={{
              position: "absolute",
              left: "16px",
              color: "var(--gold-bright)",
              fontSize: "1rem",
              pointerEvents: "none",
            }}
          >
            🔍
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles by title, tags, or keyword..."
            style={{
              width: "100%",
              padding: "0.75rem 2.8rem 0.75rem 2.8rem",
              background: "#080c16",
              border: "1px solid rgba(234, 179, 8, 0.35)",
              borderRadius: "9999px",
              color: "#f8fafc",
              fontSize: "0.9rem",
              outline: "none",
              boxShadow: "0 0 15px rgba(234, 179, 8, 0.08)",
              transition: "border-color 0.2s, box-shadow 0.2s",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "var(--gold-bright)";
              e.currentTarget.style.boxShadow = "0 0 20px rgba(234, 179, 8, 0.25)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "rgba(234, 179, 8, 0.35)";
              e.currentTarget.style.boxShadow = "0 0 15px rgba(234, 179, 8, 0.08)";
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              style={{
                position: "absolute",
                right: "14px",
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                fontSize: "1rem",
                cursor: "pointer",
                padding: "4px 8px",
              }}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="filter-container">
        <div className="filter-bar" id="blogsFilterBar">
          <button
            type="button"
            className={`filter-btn ${activeCategory === "all" ? "active" : ""}`}
            onClick={() => setActiveCategory("all")}
          >
            ALL
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`filter-btn ${activeCategory === cat.id ? "active" : ""}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {filteredBlogs.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "4rem 1rem",
            color: "var(--text-muted)",
            maxWidth: "500px",
            margin: "0 auto",
          }}
        >
          <div style={{ fontSize: "2.4rem", marginBottom: "0.8rem" }}>🔍</div>
          <div style={{ fontSize: "1.15rem", color: "var(--gold-bright)", fontWeight: 600 }}>
            No articles found
          </div>
          <p style={{ fontSize: "0.88rem", marginTop: "0.4rem", lineHeight: "1.5" }}>
            No articles matched &quot;{searchQuery}&quot;. Try adjusting your search query.
          </p>
          <button
            type="button"
            className="btn-gold"
            style={{ marginTop: "1.2rem", padding: "0.5rem 1.4rem", fontSize: "0.85rem" }}
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("all");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          className="blogs-grid"
          id="blogsGrid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
            gap: "1.25rem",
            maxWidth: "1200px",
            margin: "0 auto",
            alignItems: "stretch",
          }}
        >
          {filteredBlogs.map((b, index) => {
            const slugSource = b.githubSlug || b.id || "";
            const numMatch = slugSource.match(/^(\d+)/);
            const articleNum = numMatch
              ? numMatch[1].padStart(2, "0")
              : String(index + 1).padStart(2, "0");

            return (
              <div
                key={b.id}
                className="gold-project-card clickable-card"
                data-category={b.category}
                style={{
                  cursor: "pointer",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  minHeight: "unset",
                  borderRadius: "14px",
                  overflow: "hidden",
                }}
                onClick={() => onSelectBlog(b.id)}
              >
                {/* Sleek Golden Topic Banner (Cover diagrams appear inside the article when opened) */}
                <div
                  style={{
                    height: "136px",
                    minHeight: "136px",
                    padding: "12px 14px",
                    background:
                      "radial-gradient(circle at 50% 60%, rgba(234, 179, 8, 0.16) 0%, rgba(15, 23, 42, 0.92) 65%, #070b14 100%)",
                    borderBottom: "1px solid rgba(234, 179, 8, 0.22)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* Top Pill Row: Article Number & Read Time */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.5rem",
                      zIndex: 2,
                    }}
                  >
                    <div
                      style={{
                        background: "linear-gradient(135deg, #eab308, #ca8a04)",
                        color: "#080b11",
                        fontSize: "0.66rem",
                        fontWeight: 800,
                        letterSpacing: "0.06em",
                        padding: "0.2rem 0.58rem",
                        borderRadius: "9999px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ARTICLE #{articleNum}
                    </div>

                    {b.badge && (
                      <div
                        style={{
                          background: "rgba(8,11,17,0.85)",
                          border: "1px solid rgba(234,179,8,0.35)",
                          color: "var(--gold-bright)",
                          fontSize: "0.63rem",
                          fontWeight: 700,
                          padding: "0.18rem 0.52rem",
                          borderRadius: "9999px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {b.badge}
                      </div>
                    )}
                  </div>

                  {/* Center Golden Topic Heading */}
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                      padding: "0.25rem 0.5rem 0.1rem",
                      zIndex: 2,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Cinzel', Georgia, serif",
                        fontSize: "1.18rem",
                        fontWeight: 800,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        background: "linear-gradient(180deg, #fef08a 0%, #eab308 55%, #ca8a04 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        lineHeight: 1.25,
                        filter: "drop-shadow(0 2px 10px rgba(234, 179, 8, 0.25))",
                      }}
                    >
                      {getShortCardHeading(b)}
                    </div>
                  </div>
                </div>

                <div
                  className="card-bottom-bar"
                  style={{
                    padding: "0.95rem 1.05rem 1rem",
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    textAlign: "left",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.35rem",
                    }}
                  >
                    <span
                      className="card-category-label"
                      style={{ fontSize: "0.66rem", marginBottom: 0 }}
                    >
                      {(b.category || "ARTICLE").toUpperCase()}
                    </span>
                    {b.date && (
                      <span style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>
                        {b.date}
                      </span>
                    )}
                  </div>

                  <h3
                    className="card-main-title"
                    style={{
                      fontSize: "0.96rem",
                      lineHeight: 1.35,
                      marginBottom: "0.45rem",
                      textAlign: "left",
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {b.title}
                  </h3>

                  <p
                    className="card-desc"
                    style={{
                      fontSize: "0.78rem",
                      lineHeight: 1.48,
                      marginBottom: "0.65rem",
                      textAlign: "left",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {b.desc}
                  </p>

                  <div
                    className="card-tags"
                    style={{
                      margin: "0 0 0.75rem",
                      justifyContent: "flex-start",
                      gap: "0.35rem",
                    }}
                  >
                    {b.tags &&
                      b.tags.slice(0, 4).map((t, idx) => (
                        <span
                          key={idx}
                          className="card-tag"
                          style={{ fontSize: "0.66rem", padding: "0.18rem 0.48rem" }}
                        >
                          {t}
                        </span>
                      ))}
                  </div>

                  <div
                    className="card-links-row"
                    style={{
                      marginTop: "auto",
                      paddingTop: "0.55rem",
                      borderTop: "1px solid rgba(234,179,8,0.12)",
                      justifyContent: "flex-start",
                    }}
                  >
                    <span
                      className="card-link-item read-link"
                      style={{ fontSize: "0.78rem" }}
                    >
                      Read Article #{articleNum} →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
