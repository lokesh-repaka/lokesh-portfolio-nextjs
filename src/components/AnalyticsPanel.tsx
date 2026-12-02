"use client";

import React, { useState, useEffect, useCallback } from "react";

interface VisitRecord {
  id: string;
  timestamp: string;
  visitorHash: string;
  isNewVisitor: boolean;
  section: string;
  country: string;
  region: string;
  city: string;
  referrer: string;
  referrerRaw: string;
  device: string;
  browser: string;
  os: string;
}

interface AnalyticsData {
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  dailyViews: Record<string, number>;
  sections: Record<string, number>;
  countries: Record<string, number>;
  cities: Record<string, number>;
  referrers: Record<string, number>;
  devices: Record<string, number>;
  browsers: Record<string, number>;
  recentVisits: VisitRecord[];
  updatedAt: string;
  storageMode: string;
}

interface AnalyticsPanelProps {
  isActive: boolean;
  onShowToast: (msg: string, icon?: string) => void;
}

const ADMIN_AUTH_HEADER =
  typeof window !== "undefined" ? btoa("lokesh:L0k3sh@Admin#2025") : "";

function topEntries(record: Record<string, number>, limit = 6): Array<[string, number]> {
  return Object.entries(record || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function getLast14Days(dailyViews: Record<string, number>) {
  const days: Array<{ date: string; label: string; count: number }> = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    days.push({ date: key, label, count: dailyViews?.[key] || 0 });
  }
  return days;
}

function formatTimeAgo(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ isActive, onShowToast }) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analytics", {
        cache: "no-store",
        headers: {
          "x-admin-auth": ADMIN_AUTH_HEADER,
        },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as AnalyticsData;
      setData(json);
    } catch (e) {
      setError("Could not load analytics data. Please try refreshing.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isActive) {
      fetchAnalytics();
    }
  }, [isActive, fetchAnalytics]);

  const handleReset = async () => {
    if (!confirm("Reset all portfolio visitor analytics data? This cannot be undone.")) return;
    try {
      const res = await fetch("/api/analytics", {
        method: "DELETE",
        headers: {
          "x-admin-auth": ADMIN_AUTH_HEADER,
        },
      });
      if (res.ok) {
        onShowToast("Analytics data cleared.", "🧹");
        fetchAnalytics();
      }
    } catch {
      onShowToast("Failed to reset analytics.", "⚠️");
    }
  };

  const last14 = getLast14Days(data?.dailyViews || {});
  const maxDaily = Math.max(1, ...last14.map((d) => d.count));
  const topReferrer = topEntries(data?.referrers || {}, 1)[0]?.[0] || "Direct";

  const renderBreakdownList = (
    title: string,
    icon: string,
    record: Record<string, number>
  ) => {
    const entries = topEntries(record, 6);
    const maxVal = Math.max(1, ...entries.map(([, v]) => v));

    return (
      <div
        className="admin-form-box"
        style={{ marginBottom: 0, padding: "1.1rem 1.2rem" }}
      >
        <div
          className="admin-form-title"
          style={{ fontSize: "0.92rem", marginBottom: "0.85rem" }}
        >
          <span>{icon}</span> {title}
        </div>
        {entries.length === 0 ? (
          <div style={{ fontSize: "0.82rem", color: "var(--text-dim)" }}>
            No visits recorded yet.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {entries.map(([label, count]) => (
              <div key={label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.82rem",
                    marginBottom: "0.22rem",
                  }}
                >
                  <span style={{ color: "#f8fafc", fontWeight: 500 }}>
                    {label.charAt(0).toUpperCase() + label.slice(1)}
                  </span>
                  <span style={{ color: "var(--gold-bright)", fontWeight: 700 }}>
                    {count}
                  </span>
                </div>
                <div
                  style={{
                    height: "6px",
                    background: "rgba(255,255,255,0.06)",
                    borderRadius: "9999px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(8, (count / maxVal) * 100)}%`,
                      height: "100%",
                      background: "linear-gradient(90deg, #ca8a04, #facc15)",
                      borderRadius: "9999px",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div id="panel-analytics" className={`admin-panel ${isActive ? "active" : ""}`}>
      {/* Header Row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          marginBottom: "1.25rem",
        }}
      >
        <div>
          <h3 style={{ margin: 0, color: "#f8fafc", fontSize: "1.2rem" }}>
            📊 Live Portfolio Visitor Analytics
          </h3>
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.8rem", color: "var(--text-dim)" }}>
            Private to your Admin Panel • Automatically tracks page views, locations, referrers &amp; devices.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem" }}>
          <button
            type="button"
            className="admin-add-btn"
            onClick={fetchAnalytics}
            disabled={loading}
            style={{ padding: "0.45rem 0.9rem", fontSize: "0.82rem" }}
          >
            {loading ? "⏳ Loading..." : "🔄 Refresh"}
          </button>
          <button
            type="button"
            className="admin-delete-btn"
            onClick={handleReset}
            style={{ padding: "0.45rem 0.9rem", fontSize: "0.82rem" }}
          >
            🧹 Reset
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: "0.8rem 1rem",
            borderRadius: "10px",
            background: "rgba(239,68,68,0.12)",
            border: "1px solid rgba(239,68,68,0.35)",
            color: "#fca5a5",
            marginBottom: "1rem",
            fontSize: "0.85rem",
          }}
        >
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
          gap: "0.9rem",
          marginBottom: "1.25rem",
        }}
      >
        {[
          { label: "Total Page Views", value: data?.totalViews ?? 0, icon: "👁️" },
          { label: "Unique Visitors", value: data?.uniqueVisitors ?? 0, icon: "👥" },
          { label: "Visits Today", value: data?.todayViews ?? 0, icon: "📅" },
          { label: "Top Traffic Source", value: topReferrer, icon: "🔗" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{
              background: "rgba(15, 23, 42, 0.75)",
              border: "1px solid rgba(234, 179, 8, 0.25)",
              borderRadius: "12px",
              padding: "1rem 1.1rem",
            }}
          >
            <div style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: "0.35rem" }}>
              {kpi.icon} {kpi.label}
            </div>
            <div
              style={{
                fontSize: typeof kpi.value === "number" ? "1.65rem" : "1.2rem",
                fontWeight: 800,
                color: "var(--gold-bright)",
                wordBreak: "break-word",
              }}
            >
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* 14-Day Bar Chart */}
      <div className="admin-form-box" style={{ marginBottom: "1.25rem", padding: "1.1rem 1.2rem" }}>
        <div className="admin-form-title" style={{ fontSize: "0.92rem", marginBottom: "1rem" }}>
          <span>📈</span> Daily Page Views (Last 14 Days)
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(14, 1fr)",
            gap: "6px",
            alignItems: "end",
            height: "110px",
            paddingTop: "10px",
          }}
        >
          {last14.map((day) => {
            const pct = day.count > 0 ? Math.max(12, (day.count / maxDaily) * 100) : 4;
            return (
              <div
                key={day.date}
                title={`${day.label}: ${day.count} views`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  height: "100%",
                  justifyContent: "flex-end",
                  gap: "4px",
                }}
              >
                <span style={{ fontSize: "0.62rem", color: "var(--gold-bright)" }}>
                  {day.count > 0 ? day.count : ""}
                </span>
                <div
                  style={{
                    width: "100%",
                    height: `${pct}%`,
                    background:
                      day.count > 0
                        ? "linear-gradient(180deg, #facc15, #a16207)"
                        : "rgba(255,255,255,0.08)",
                    borderRadius: "4px 4px 2px 2px",
                    transition: "height 0.25s ease",
                  }}
                />
                <span
                  style={{
                    fontSize: "0.58rem",
                    color: "var(--text-dim)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {day.label.split(" ")[1]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2x2 Breakdown Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1rem",
          marginBottom: "1.25rem",
        }}
      >
        {renderBreakdownList("Top Cities & Countries", "🌍", data?.cities || {})}
        {renderBreakdownList("Traffic Sources (Referrers)", "🔗", data?.referrers || {})}
        {renderBreakdownList("Most Viewed Sections", "📄", data?.sections || {})}
        {renderBreakdownList("Devices & Platforms", "💻", data?.devices || {})}
      </div>

      {/* Recent Visitors Table */}
      <div className="admin-form-box" style={{ padding: "1.1rem 1.2rem" }}>
        <div className="admin-form-title" style={{ fontSize: "0.92rem", marginBottom: "0.9rem" }}>
          <span>🕒</span> Recent Visitors Feed (Latest 50)
        </div>
        {!data || data.recentVisits.length === 0 ? (
          <div style={{ fontSize: "0.84rem", color: "var(--text-dim)", padding: "1rem 0" }}>
            No visitor sessions recorded yet. Visits will appear here in real time once people browse your portfolio.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.8rem",
                textAlign: "left",
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: "1px solid rgba(234,179,8,0.22)",
                    color: "var(--gold-bright)",
                  }}
                >
                  <th style={{ padding: "0.55rem 0.6rem" }}>Time</th>
                  <th style={{ padding: "0.55rem 0.6rem" }}>Visitor</th>
                  <th style={{ padding: "0.55rem 0.6rem" }}>Location</th>
                  <th style={{ padding: "0.55rem 0.6rem" }}>Source</th>
                  <th style={{ padding: "0.55rem 0.6rem" }}>Section</th>
                  <th style={{ padding: "0.55rem 0.6rem" }}>Device / Browser</th>
                </tr>
              </thead>
              <tbody>
                {data.recentVisits.slice(0, 50).map((v) => (
                  <tr
                    key={v.id}
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.06)",
                      color: "#e2e8f0",
                    }}
                  >
                    <td style={{ padding: "0.55rem 0.6rem", whiteSpace: "nowrap", color: "var(--text-dim)" }}>
                      {formatTimeAgo(v.timestamp)}
                    </td>
                    <td style={{ padding: "0.55rem 0.6rem", whiteSpace: "nowrap" }}>
                      <span
                        style={{
                          padding: "0.15rem 0.45rem",
                          borderRadius: "9999px",
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          background: v.isNewVisitor
                            ? "rgba(16,185,129,0.18)"
                            : "rgba(59,130,246,0.18)",
                          color: v.isNewVisitor ? "#6ee7b7" : "#93c5fd",
                          marginRight: "0.4rem",
                        }}
                      >
                        {v.isNewVisitor ? "NEW" : "RETURN"}
                      </span>
                      <span style={{ fontFamily: "monospace", fontSize: "0.72rem", color: "#94a3b8" }}>
                        #{v.visitorHash.slice(0, 6)}
                      </span>
                    </td>
                    <td style={{ padding: "0.55rem 0.6rem", whiteSpace: "nowrap" }}>
                      {v.city !== "Unknown" ? `${v.city}, ${v.country}` : v.country}
                    </td>
                    <td style={{ padding: "0.55rem 0.6rem", color: "var(--gold-bright)", fontWeight: 600 }}>
                      {v.referrer}
                    </td>
                    <td style={{ padding: "0.55rem 0.6rem", textTransform: "capitalize" }}>
                      {v.section}
                    </td>
                    <td style={{ padding: "0.55rem 0.6rem", color: "#94a3b8", whiteSpace: "nowrap" }}>
                      {v.device} · {v.os} · {v.browser}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
