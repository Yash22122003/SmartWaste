import { NavLink } from "react-router-dom";
import { Leaf, BarChart2, Clock } from "lucide-react";
import "./Navbar.css";

const links = [
  { to: "/",          label: "Classify",  Icon: Leaf      },
  { to: "/dashboard", label: "Dashboard", Icon: BarChart2  },
  { to: "/history",   label: "History",   Icon: Clock      },
];

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <NavLink to="/" className="navbar-brand">
          <span className="brand-icon">♻</span>
          <span>Smart<span className="gradient-text">Waste</span></span>
        </NavLink>

        {/* Links */}
        <ul className="navbar-links">
          {links.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "nav-link--active" : ""}`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Badge */}
        <div className="navbar-badge">
          <span className="badge" style={{ background: "rgba(16,185,129,0.15)", color: "#10b981" }}>
            ● 91% Accuracy
          </span>
        </div>
      </div>
    </nav>
  );
}
