import { useState } from "react";
import { classifyWaste } from "../api/client";
import toast from "react-hot-toast";
import { Zap, RotateCcw } from "lucide-react";
import ResultCard from "../components/ResultCard";
import "./ClassifyPage.css";

const FIELDS = [
  { key: "weight_g",         label: "Weight (g)",          placeholder: "e.g. 150",  min: 0 },
  { key: "volume_cm3",       label: "Volume (cm³)",        placeholder: "e.g. 500",  min: 0 },
  { key: "moisture_pct",     label: "Moisture (%)",        placeholder: "e.g. 10",   min: 0, max: 100 },
  { key: "hardness",         label: "Hardness (0-10)",     placeholder: "e.g. 3",    min: 0, max: 10  },
  { key: "color_hue",        label: "Colour Hue (0-360)",  placeholder: "e.g. 220",  min: 0, max: 360 },
  { key: "surface_roughness",label: "Surface Roughness",   placeholder: "0.0 – 1.0", min: 0, max: 1   },
  { key: "recyclability",    label: "Recyclability",       placeholder: "0.0 – 1.0", min: 0, max: 1   },
  { key: "biodegradable",    label: "Biodegradable Score", placeholder: "0.0 – 1.0", min: 0, max: 1   },
];

const TOGGLES = [
  { key: "is_transparent", label: "Transparent?" },
  { key: "is_magnetic",    label: "Magnetic?"     },
  { key: "has_label",      label: "Has Label?"    },
];

const PRESETS = {
  "Plastic Bottle":  { weight_g: 25,  volume_cm3: 500, moisture_pct: 3,  hardness: 2.5, color_hue: 210, surface_roughness: 0.15, recyclability: 0.65, biodegradable: 0.05, is_transparent: 1, is_magnetic: 0, has_label: 1 },
  "Cardboard Box":   { weight_g: 60,  volume_cm3: 400, moisture_pct: 8,  hardness: 1.2, color_hue: 45,  surface_roughness: 0.35, recyclability: 0.85, biodegradable: 0.75, is_transparent: 0, is_magnetic: 0, has_label: 1 },
  "Aluminium Can":   { weight_g: 15,  volume_cm3: 350, moisture_pct: 2,  hardness: 4.5, color_hue: 200, surface_roughness: 0.10, recyclability: 0.95, biodegradable: 0.01, is_transparent: 0, is_magnetic: 0, has_label: 1 },
  "Food Scraps":     { weight_g: 200, volume_cm3: 300, moisture_pct: 75, hardness: 0.8, color_hue: 90,  surface_roughness: 0.55, recyclability: 0.15, biodegradable: 0.95, is_transparent: 0, is_magnetic: 0, has_label: 0 },
  "Glass Bottle":    { weight_g: 400, volume_cm3: 700, moisture_pct: 1,  hardness: 7.0, color_hue: 170, surface_roughness: 0.04, recyclability: 0.92, biodegradable: 0.01, is_transparent: 1, is_magnetic: 0, has_label: 1 },
  "Old Phone":       { weight_g: 200, volume_cm3: 100, moisture_pct: 1,  hardness: 4.0, color_hue: 240, surface_roughness: 0.20, recyclability: 0.55, biodegradable: 0.02, is_transparent: 0, is_magnetic: 1, has_label: 1 },
};

const defaultForm = () => ({
  weight_g: "", volume_cm3: "", moisture_pct: "", hardness: "",
  color_hue: "", surface_roughness: "", recyclability: "", biodegradable: "",
  is_transparent: 0, is_magnetic: 0, has_label: 0,
});

export default function ClassifyPage() {
  const [form, setForm]     = useState(defaultForm());
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleToggle = (key) => {
    setForm(f => ({ ...f, [key]: f[key] ? 0 : 1 }));
  };

  const loadPreset = (name) => {
    setForm({ ...defaultForm(), ...PRESETS[name] });
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.weight_g || !form.volume_cm3) {
      toast.error("Weight and Volume are required.");
      return;
    }
    setLoading(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, v === "" ? 0 : parseFloat(v)])
      );
      const { data } = await classifyWaste(payload);
      setResult(data);
      toast.success(`Classified as ${data.category}!`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Classification failed.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setForm(defaultForm()); setResult(null); };

  return (
    <div className="classify-page animate-in">
      {/* Hero */}
      <div className="hero">
        <h1>AI Waste <span className="gradient-text">Classification</span></h1>
        <p className="hero-sub">
          Enter your item's physical properties and our Random Forest model will
          instantly identify the waste category and suggest the correct disposal method.
        </p>
      </div>

      {/* Presets */}
      <div className="presets">
        <span className="presets-label">Quick Presets:</span>
        {Object.keys(PRESETS).map(name => (
          <button key={name} className="btn btn-ghost preset-btn" onClick={() => loadPreset(name)}>
            {name}
          </button>
        ))}
      </div>

      <div className="classify-layout">
        {/* Form */}
        <form className="glass-card classify-form" onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: 20 }}>Item Properties</h3>

          <div className="fields-grid">
            {FIELDS.map(({ key, label, placeholder, min, max }) => (
              <div key={key} className="form-group">
                <label className="form-label" htmlFor={key}>{label}</label>
                <input
                  id={key} name={key} type="number" step="any"
                  min={min} max={max}
                  className="form-input"
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={handleChange}
                />
              </div>
            ))}
          </div>

          <div className="toggles-row">
            {TOGGLES.map(({ key, label }) => (
              <button
                key={key} type="button"
                className={`toggle-btn ${form[key] ? "toggle-btn--on" : ""}`}
                onClick={() => handleToggle(key)}
              >
                <span className="toggle-dot" />
                {label}
              </button>
            ))}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : <Zap size={16} />}
              {loading ? "Classifying…" : "Classify Item"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={reset}>
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </form>

        {/* Result */}
        {result && <ResultCard result={result} />}
      </div>
    </div>
  );
}
