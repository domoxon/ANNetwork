"use client";

import { useEffect, useState } from "react";
import { Activity, TrendingUp, Flame, ThermometerSun, Minus, Snowflake } from "lucide-react";

interface SentimentNiche {
  label: string;
  count: number;
  score: number;
  trend: "hot" | "warm" | "neutral" | "cold";
}

interface SentimentData {
  niches: SentimentNiche[];
  totalArticles: number;
  totalSources: number;
  updatedAt: string;
}

const TREND_CONFIG = {
  hot: { label: "Hot", color: "#D92B2B", Icon: Flame },
  warm: { label: "Warm", color: "#1B23A8", Icon: ThermometerSun },
  neutral: { label: "Neutral", color: "#6B6080", Icon: Minus },
  cold: { label: "Quiet", color: "#C4B8DA", Icon: Snowflake },
};

function BarSkeleton() {
  return (
    <div className="py-3 animate-pulse">
      <div className="flex justify-between mb-1.5">
        <div className="h-3 w-28 rounded" style={{ backgroundColor: "#D6CCE8" }} />
        <div className="h-3 w-10 rounded" style={{ backgroundColor: "#D6CCE8" }} />
      </div>
      <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: "#D6CCE8" }} />
    </div>
  );
}

export default function SentimentTracker() {
  const [data, setData] = useState<SentimentData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/sentiment");
        if (!res.ok) throw new Error("failed");
        const json = await res.json();
        setData(json);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const updatedLabel = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div
      className="rounded-2xl border p-5"
      style={{ backgroundColor: "#EDE8F5", borderColor: "#D6CCE8" }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <Activity className="w-4 h-4" style={{ color: "#1B23A8" }} />
        <h3 className="text-sm font-semibold tracking-tight" style={{ color: "#02004A" }}>
          Sentiment Tracker
        </h3>
      </div>
      <p className="text-xs mb-5" style={{ color: "#6B6080" }}>
        Robotics niches ranked by weekly coverage volume
      </p>

      {loading && (
        <div className="space-y-1">
          {Array.from({ length: 8 }).map((_, i) => (
            <BarSkeleton key={i} />
          ))}
        </div>
      )}

      {!loading && data && (
        <>
          {/* Stats bar */}
          <div
            className="flex items-center justify-between rounded-lg px-3 py-2 mb-4 border"
            style={{ backgroundColor: "#E0D7F0", borderColor: "#D6CCE8" }}
          >
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3 h-3" style={{ color: "#1B23A8" }} />
              <span className="text-xs" style={{ color: "#4A3F6B" }}>
                {data.totalArticles} articles · {data.totalSources} sources
              </span>
            </div>
            {updatedLabel && (
              <span className="text-xs" style={{ color: "#8B7FA6" }}>{updatedLabel}</span>
            )}
          </div>

          {/* Niche bars */}
          <div className="space-y-0.5">
            {data.niches.map((niche, i) => {
              const cfg = TREND_CONFIG[niche.trend];
              const TrendIcon = cfg.Icon;

              return (
                <div key={niche.label} className="py-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono w-4 text-right" style={{ color: "#8B7FA6" }}>
                        {i + 1}
                      </span>
                      <span className="text-xs font-medium" style={{ color: "#02004A" }}>
                        {niche.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <TrendIcon className="w-3 h-3" style={{ color: cfg.color }} />
                      <span className="text-xs font-mono" style={{ color: cfg.color }}>
                        {niche.count}
                      </span>
                    </div>
                  </div>
                  {/* Bar */}
                  <div className="ml-6">
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: "#D6CCE8" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${Math.max(niche.score, 3)}%`,
                          background: niche.trend === "hot"
                            ? "linear-gradient(90deg, #1B23A8, #556CFF, #D92B2B)"
                            : niche.trend === "warm"
                            ? "linear-gradient(90deg, #1B23A8, #556CFF)"
                            : niche.trend === "neutral"
                            ? "linear-gradient(90deg, #1B23A8, #8B7FA6)"
                            : "#C4B8DA",
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t" style={{ borderColor: "#D6CCE8" }}>
            {(["hot", "warm", "neutral", "cold"] as const).map((t) => {
              const cfg = TREND_CONFIG[t];
              const TrendIcon = cfg.Icon;
              return (
                <div key={t} className="flex items-center gap-1">
                  <TrendIcon className="w-2.5 h-2.5" style={{ color: cfg.color }} />
                  <span className="text-xs" style={{ color: cfg.color }}>
                    {cfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {!loading && !data && (
        <p className="text-xs text-center py-8" style={{ color: "#8B7FA6" }}>
          Unable to load sentiment data
        </p>
      )}
    </div>
  );
}
