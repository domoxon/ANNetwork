"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Search, Loader2, Zap, RefreshCw, Radio, ChevronDown, Clock } from "lucide-react";
import { BorderRotate } from "@/components/ui/animated-gradient-border";
import NewsCard from "@/components/news-card";
import type { NewsItem } from "@/app/api/news/route";

const CATEGORIES = [
  { label: "All Topics", value: "" },
  { label: "Humanoid Robots", value: "humanoid robot" },
  { label: "Physical AI", value: "physical ai embodied" },
  { label: "Autonomous Vehicles", value: "autonomous vehicle self-driving" },
  { label: "Drones & UAVs", value: "drone uav aerial" },
  { label: "Industrial Automation", value: "industrial automation manufacturing" },
  { label: "AI Hardware & Chips", value: "nvidia gpu chip semiconductor" },
  { label: "Computer Vision", value: "computer vision perception" },
  { label: "Funding & Deals", value: "funding raised investment acquisition" },
  { label: "Manipulation", value: "manipulation grasping dexterous gripper" },
  { label: "Locomotion", value: "quadruped legged locomotion walking" },
  { label: "AG Tech", value: "agriculture farming agtech crop harvest precision ag" },
];

const TIME_OPTIONS = [
  { label: "Last 48 Hours", value: "48h" },
  { label: "Last Week", value: "1w" },
  { label: "Last Month", value: "1m" },
];

function CardSkeleton() {
  return (
    <div className="border rounded-2xl p-5 animate-pulse" style={{ backgroundColor: "#D6CCE8", borderColor: "#C4B8DA" }}>
      <div className="flex gap-2 mb-3">
        <div className="h-3 w-24 rounded" style={{ backgroundColor: "#C4B8DA" }} />
        <div className="h-3 w-16 rounded" style={{ backgroundColor: "#C4B8DA" }} />
      </div>
      <div className="h-4 w-full rounded mb-2" style={{ backgroundColor: "#C4B8DA" }} />
      <div className="h-4 w-3/4 rounded mb-3" style={{ backgroundColor: "#C4B8DA" }} />
      <div className="h-3 w-full rounded mb-1.5" style={{ backgroundColor: "#D6CCE8" }} />
      <div className="h-3 w-2/3 rounded" style={{ backgroundColor: "#D6CCE8" }} />
    </div>
  );
}

function Dropdown({ options, value, onChange, icon }: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
  icon?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs transition-colors"
        style={{
          backgroundColor: "rgba(27,35,168,0.06)",
          borderColor: open ? "#1B23A8" : "#C4B8DA",
          color: value ? "#1B23A8" : "#6B6080",
        }}
      >
        {icon}
        <span className="truncate max-w-[140px]">{selected?.label ?? "Select"}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          className="absolute top-full left-0 mt-1 w-56 rounded-lg border py-1 z-50 max-h-64 overflow-y-auto"
          style={{ backgroundColor: "#EDE8F5", borderColor: "#1B23A8" }}
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className="w-full text-left px-3 py-2 text-xs transition-colors"
              style={{
                color: opt.value === value ? "#1B23A8" : "#4A3F6B",
                backgroundColor: opt.value === value ? "rgba(27,35,168,0.1)" : "transparent",
              }}
              onMouseEnter={(e) => {
                if (opt.value !== value) e.currentTarget.style.backgroundColor = "rgba(27,35,168,0.06)";
              }}
              onMouseLeave={(e) => {
                if (opt.value !== value) e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function BotSection() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [timeRange, setTimeRange] = useState("1w");
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [lastQuery, setLastQuery] = useState("");

  const search = useCallback(async (q: string, cat: string, time: string) => {
    setLoading(true);
    setError("");
    setSearched(true);
    setLastQuery(q);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (cat) params.set("category", cat);
      if (time) params.set("time", time);
      const res = await fetch(`/api/news?${params.toString()}`);
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      setItems(data.items ?? []);
    } catch {
      setError("Signal lost. Check your connection and try again.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    search(query.trim(), category, timeRange);
  };

  const handleCategoryChange = (v: string) => {
    setCategory(v);
    search(query.trim(), v, timeRange);
  };

  const handleTimeChange = (v: string) => {
    setTimeRange(v);
    if (searched) search(query.trim(), category, v);
  };

  return (
    <section id="bot" className="min-h-screen px-0 lg:px-4 pb-32 pt-8" style={{ backgroundColor: "#E0D7F0" }}>
      <div className="max-w-3xl mx-auto">
        {/* Section divider */}
        <div className="flex items-center gap-4 mb-16 px-4 lg:px-0">
          <div className="h-px flex-1" style={{ background: "linear-gradient(to right, transparent, #1B23A8, #556CFF)" }} />
          <div className="flex items-center gap-2">
            <Radio className="w-3 h-3" style={{ color: "#1B23A8" }} />
            <span className="tracking-[0.35em] text-xs uppercase font-light" style={{ color: "#1B23A8" }}>
              Signal Scanner
            </span>
          </div>
          <div className="h-px flex-1" style={{ background: "linear-gradient(to left, transparent, #1B23A8, #556CFF)" }} />
        </div>

        {/* Bot container */}
        <div className="px-4 lg:px-0">
          <BorderRotate
            animationMode="auto-rotate"
            animationSpeed={4}
            gradientColors={{
              primary: "#02004A",
              secondary: "#1B23A8",
              accent: "#556CFF",
            }}
            backgroundColor="#E0D7F0"
            borderWidth={1.5}
            borderRadius={24}
            className="p-6 sm:p-8"
          >
            {/* Bot header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-5 border" style={{ backgroundColor: "rgba(27,35,168,0.06)", borderColor: "#1B23A8" }}>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: "#1B23A8" }} />
                  <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: "#1B23A8" }} />
                </span>
                <Zap className="w-3 h-3" style={{ color: "#1B23A8" }} />
                <span className="tracking-widest text-xs uppercase font-medium" style={{ color: "#1B23A8" }}>
                  ANN
                </span>
              </div>

              <h2 className="text-2xl font-semibold tracking-tight leading-tight" style={{ color: "#02004A" }}>
                Search to Scan
              </h2>
              <p className="text-sm mt-2" style={{ color: "#4A3F6B" }}>
                Scanning robotics, physical AI & deep tech in real time
              </p>
            </div>

            {/* Search input */}
            <form onSubmit={handleSubmit}>
              <div
                className="flex items-center gap-3 rounded-xl px-4 py-3.5 border transition-colors duration-200 focus-within:border-[#1B23A8]"
                style={{ backgroundColor: "#F5F1FB", borderColor: "#C4B8DA" }}
              >
                <Search className="w-4 h-4 flex-shrink-0" style={{ color: "#1B23A8" }} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search robotics news..."
                  className="flex-1 bg-transparent text-sm outline-none"
                  style={{ color: "#02004A" }}
                  autoComplete="off"
                  spellCheck={false}
                />
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" style={{ color: "#1B23A8" }} />
                ) : (
                  <button
                    type="submit"
                    className="text-xs transition-colors tracking-widest uppercase font-semibold flex-shrink-0"
                    style={{ color: "#1B23A8" }}
                  >
                    Scan
                  </button>
                )}
              </div>
            </form>

            {/* Filters row */}
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <Dropdown
                options={CATEGORIES}
                value={category}
                onChange={handleCategoryChange}
                icon={<ChevronDown className="w-3 h-3" />}
              />
              <Dropdown
                options={TIME_OPTIONS}
                value={timeRange}
                onChange={handleTimeChange}
                icon={<Clock className="w-3 h-3" />}
              />
            </div>
          </BorderRotate>
        </div>

        {/* Results area */}
        <div className="mt-10 px-4 lg:px-0">
          {searched && !loading && (
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <span className="text-sm" style={{ color: "#4A3F6B" }}>
                  {items.length > 0
                    ? `${items.length} signals`
                    : "No signals found"}
                </span>
                {lastQuery && (
                  <>
                    <span className="text-sm" style={{ color: "#8B7FA6" }}>for</span>
                    <span className="text-sm font-medium" style={{ color: "#1B23A8" }}>
                      &ldquo;{lastQuery}&rdquo;
                    </span>
                  </>
                )}
              </div>
              <button
                onClick={() => search(lastQuery, category, timeRange)}
                className="flex items-center gap-1.5 text-xs transition-colors"
                style={{ color: "#4A3F6B" }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#1B23A8"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "#4A3F6B"; }}
              >
                <RefreshCw className="w-3 h-3" />
                Refresh
              </button>
            </div>
          )}

          {error && (
            <p className="text-red-600 text-sm mb-4 text-center">{error}</p>
          )}

          {loading && (
            <div className="grid gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          )}

          {!loading && items.length > 0 && (
            <div className="grid gap-3">
              {items.map((item, i) => (
                <NewsCard key={`${item.link}-${i}`} item={item} />
              ))}
            </div>
          )}

          {!loading && searched && items.length === 0 && !error && (
            <div className="text-center py-16">
              <p className="text-sm uppercase tracking-widest" style={{ color: "#4A3F6B" }}>
                No signals detected
              </p>
              <p className="text-xs mt-2" style={{ color: "#8B7FA6" }}>
                Try a broader keyword or different time range
              </p>
            </div>
          )}

          {!searched && (
            <div className="text-center py-20">
              <div className="inline-flex flex-col items-center gap-3" style={{ color: "#8B7FA6" }}>
                <div className="w-px h-12" style={{ background: "linear-gradient(to bottom, transparent, #1B23A8)" }} />
                <span className="text-xs tracking-[0.4em] uppercase">
                  Select a category or search above
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
