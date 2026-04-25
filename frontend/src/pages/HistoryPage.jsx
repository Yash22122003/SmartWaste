import { useEffect, useState, useCallback } from "react";
import { fetchHistory, deleteRecord } from "../api/client";
import toast from "react-hot-toast";
import { Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import "./HistoryPage.css";

const CATEGORIES = ["All","Plastic","Paper","Glass","Metal","Organic","E-Waste","Hazardous","Textile"];
const CATEGORY_COLORS = {
  Plastic:"#3b82f6", Paper:"#f59e0b", Glass:"#06b6d4", Metal:"#6366f1",
  Organic:"#10b981", "E-Waste":"#f43f5e", Hazardous:"#ef4444", Textile:"#ec4899",
};

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [page, setPage]       = useState(1);
  const [total, setTotal]     = useState(0);
  const [pages, setPages]     = useState(1);
  const [filter, setFilter]   = useState("All");
  const [loading, setLoading] = useState(true);
  const PER_PAGE = 15;

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, per_page: PER_PAGE };
    if (filter !== "All") params.category = filter;
    fetchHistory(params)
      .then(({ data }) => {
        setRecords(data.records);
        setTotal(data.total);
        setPages(data.pages);
      })
      .catch(() => toast.error("Could not load history."))
      .finally(() => setLoading(false));
  }, [page, filter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!confirm(`Delete record #${id}?`)) return;
    try {
      await deleteRecord(id);
      toast.success(`Record #${id} deleted.`);
      load();
    } catch {
      toast.error("Delete failed.");
    }
  };

  const handleFilter = (cat) => { setFilter(cat); setPage(1); };

  return (
    <div className="history-page animate-in">
      <div className="history-header">
        <h1>Classification <span className="gradient-text">History</span></h1>
        <p className="history-count">{total} records</p>
      </div>

      {/* Filter pills */}
      <div className="filter-row">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`filter-pill ${filter === cat ? "filter-pill--active" : ""}`}
            style={filter === cat && cat !== "All" ? { borderColor: CATEGORY_COLORS[cat], color: CATEGORY_COLORS[cat] } : {}}
            onClick={() => handleFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="history-loading"><span className="spinner" style={{ width: 36, height: 36 }} /></div>
      ) : records.length === 0 ? (
        <div className="history-empty glass-card">
          <p>No records found.</p>
        </div>
      ) : (
        <div className="glass-card table-container">
          <div className="table-scroll">
            <table className="history-table">
              <thead>
                <tr>
                  <th>#</th><th>Category</th><th>Confidence</th>
                  <th>Weight (g)</th><th>Volume (cm³)</th>
                  <th>Moisture (%)</th><th>Classified At</th><th></th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id}>
                    <td className="id-cell">#{r.id}</td>
                    <td>
                      <span
                        className="category-badge"
                        style={{ color: CATEGORY_COLORS[r.category] || "#6366f1", borderColor: (CATEGORY_COLORS[r.category] || "#6366f1") + "44" }}
                      >
                        {r.category}
                      </span>
                    </td>
                    <td>
                      <span className="conf-bar-wrap">
                        <span className="conf-bar-fill" style={{ width: `${r.confidence}%`, background: CATEGORY_COLORS[r.category] || "#6366f1" }} />
                        <span className="conf-text">{r.confidence}%</span>
                      </span>
                    </td>
                    <td>{r.features?.weight_g?.toFixed(1)}</td>
                    <td>{r.features?.volume_cm3?.toFixed(1)}</td>
                    <td>{r.features?.moisture_pct?.toFixed(1)}</td>
                    <td className="date-cell">{new Date(r.created_at).toLocaleString()}</td>
                    <td>
                      <button
                        className="delete-btn"
                        title="Delete"
                        onClick={() => handleDelete(r.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="pagination">
              <button className="btn btn-ghost pag-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft size={16} />
              </button>
              <span className="pag-info">Page {page} of {pages}</span>
              <button className="btn btn-ghost pag-btn" disabled={page >= pages} onClick={() => setPage(p => p + 1)}>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
