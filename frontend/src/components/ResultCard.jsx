import { RadialBarChart, RadialBar, Tooltip, ResponsiveContainer } from "recharts";
import "./ResultCard.css";

const CATEGORY_META = {
  Plastic:   { color: "#3b82f6", emoji: "🧴" },
  Paper:     { color: "#f59e0b", emoji: "📄" },
  Glass:     { color: "#06b6d4", emoji: "🍶" },
  Metal:     { color: "#6366f1", emoji: "🔩" },
  Organic:   { color: "#10b981", emoji: "🌿" },
  "E-Waste": { color: "#f43f5e", emoji: "📱" },
  Hazardous: { color: "#ef4444", emoji: "☣️"  },
  Textile:   { color: "#ec4899", emoji: "👕" },
};

export default function ResultCard({ result }) {
  const meta = CATEGORY_META[result.category] || { color: "#6366f1", emoji: "♻" };

  // Top-5 probabilities for bar display
  const topClasses = Object.entries(result.class_probabilities || {})
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className="result-card glass-card animate-in">
      {/* Header */}
      <div className="result-header" style={{ borderColor: meta.color + "44" }}>
        <span className="result-emoji">{meta.emoji}</span>
        <div>
          <p className="result-label">Detected Category</p>
          <h2 className="result-category" style={{ color: meta.color }}>
            {result.category}
          </h2>
          <p className="result-confidence">
            <span style={{ color: meta.color }}>{result.confidence}%</span> confidence
          </p>
        </div>
        <span className="result-id">#{result.id}</span>
      </div>

      {/* Probability bars */}
      <div className="prob-bars">
        <p className="section-title">Class Probabilities</p>
        {topClasses.map(([cls, pct]) => {
          const m = CATEGORY_META[cls] || { color: "#6366f1" };
          return (
            <div key={cls} className="prob-row">
              <span className="prob-label">{cls}</span>
              <div className="prob-track">
                <div
                  className="prob-fill"
                  style={{ width: `${pct}%`, background: m.color }}
                />
              </div>
              <span className="prob-value">{pct}%</span>
            </div>
          );
        })}
      </div>

      {/* Disposal tip */}
      <div className="disposal-tip" style={{ borderColor: meta.color + "55" }}>
        <p className="section-title">♻ Disposal Tip</p>
        <p className="tip-text">{result.disposal_tip}</p>
      </div>
    </div>
  );
}
