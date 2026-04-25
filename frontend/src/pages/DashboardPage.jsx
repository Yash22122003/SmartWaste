import { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { fetchStats } from "../api/client";
import toast from "react-hot-toast";
import "./DashboardPage.css";

const COLORS = ["#6366f1","#22d3ee","#10b981","#f59e0b","#f43f5e","#ec4899","#3b82f6","#a78bfa"];

const StatBox = ({ value, label, color }) => (
  <div className="stat-box glass-card" style={{ borderColor: color + "44" }}>
    <p className="stat-value" style={{ color }}>{value}</p>
    <p className="stat-label">{label}</p>
  </div>
);

export default function DashboardPage() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats()
      .then(({ data }) => setStats(data))
      .catch(() => toast.error("Could not load stats."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="dashboard-loading">
      <span className="spinner" style={{ width: 40, height: 40 }} />
      <p>Loading analytics…</p>
    </div>
  );

  if (!stats || stats.total === 0) return (
    <div className="dashboard-empty animate-in">
      <h2>No data yet</h2>
      <p>Classify some items first to see analytics here.</p>
    </div>
  );

  const top = stats.categories.slice().sort((a, b) => b.count - a.count)[0];
  const avgConf = (stats.categories.reduce((s, c) => s + c.avg_confidence, 0) / stats.categories.length).toFixed(1);

  return (
    <div className="dashboard-page animate-in">
      <h1>Analytics <span className="gradient-text">Dashboard</span></h1>

      {/* KPI row */}
      <div className="kpi-row">
        <StatBox value={stats.total}              label="Total Classifications" color="#6366f1" />
        <StatBox value={stats.categories.length}  label="Waste Categories Found" color="#22d3ee" />
        <StatBox value={`${avgConf}%`}            label="Avg Confidence"         color="#10b981" />
        <StatBox value={top?.category ?? "—"}     label="Most Common Category"   color="#f59e0b" />
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Pie */}
        <div className="glass-card chart-card">
          <h3>Category Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.categories}
                dataKey="count"
                nameKey="category"
                cx="50%" cy="50%"
                outerRadius={100}
                label={({ category, percentage }) => `${category} ${percentage}%`}
                labelLine={false}
              >
                {stats.categories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8 }}
                formatter={(v) => [`${v} items`, "Count"]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar */}
        <div className="glass-card chart-card">
          <h3>Avg Confidence by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.categories} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="category"
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                angle={-35}
                textAnchor="end"
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                unit="%"
              />
              <Tooltip
                contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8 }}
                formatter={(v) => [`${v}%`, "Avg Confidence"]}
              />
              <Bar dataKey="avg_confidence" radius={[6, 6, 0, 0]}>
                {stats.categories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card table-card">
        <h3 style={{ marginBottom: 16 }}>Category Breakdown</h3>
        <div className="table-wrapper">
          <table className="stats-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Count</th>
                <th>Share</th>
                <th>Avg Confidence</th>
              </tr>
            </thead>
            <tbody>
              {stats.categories.sort((a,b) => b.count - a.count).map((row, i) => (
                <tr key={row.category}>
                  <td>
                    <span className="cat-dot" style={{ background: COLORS[i % COLORS.length] }} />
                    {row.category}
                  </td>
                  <td>{row.count}</td>
                  <td>{row.percentage}%</td>
                  <td>{row.avg_confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
