import type { NewsItem } from "@/app/api/news/route";
import { ExternalLink, Clock } from "lucide-react";

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3_600_000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  const m = Math.floor(diff / 60_000);
  if (m > 0) return `${m}m ago`;
  return "just now";
}

const SOURCE_COLORS: Record<string, string> = {
  "The Robot Report": "#1B23A8",
  "IEEE Spectrum": "#02004A",
  TechCrunch: "#556CFF",
  VentureBeat: "#1B23A8",
  "MIT Tech Review": "#02004A",
  "O'Reilly Radar": "#556CFF",
};

export default function NewsCard({ item }: { item: NewsItem }) {
  const color = SOURCE_COLORS[item.source] ?? "#1B23A8";

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group block border rounded-2xl p-5 transition-all duration-200"
      style={{
        backgroundColor: "#EDE8F5",
        borderColor: "#D6CCE8",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#1B23A8";
        e.currentTarget.style.backgroundColor = "#F5F1FB";
        e.currentTarget.style.boxShadow = "0 0 24px rgba(27,35,168,0.08)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "#D6CCE8";
        e.currentTarget.style.backgroundColor = "#EDE8F5";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2.5">
            <span
              className="text-xs font-semibold tracking-wide"
              style={{ color }}
            >
              {item.source}
            </span>
            {item.pubDate && (
              <>
                <span style={{ color: "#D6CCE8" }}>·</span>
                <span className="flex items-center gap-1 text-xs" style={{ color: "#8B7FA6" }}>
                  <Clock className="w-3 h-3" />
                  {timeAgo(item.pubDate)}
                </span>
              </>
            )}
          </div>

          <h3 className="font-medium text-sm leading-snug line-clamp-2 transition-colors" style={{ color: "#02004A" }}>
            {item.title}
          </h3>

          {item.snippet && (
            <p className="text-xs mt-2 line-clamp-2 leading-relaxed" style={{ color: "#6B6080" }}>
              {item.snippet}
            </p>
          )}
        </div>

        <ExternalLink className="w-3.5 h-3.5 group-hover:text-[#1B23A8] transition-colors flex-shrink-0 mt-1" style={{ color: "#C4B8DA" }} />
      </div>
    </a>
  );
}
