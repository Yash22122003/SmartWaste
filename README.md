# SmartWaste 🌍♻

> **AI-powered waste classification platform** — Random Forest ML · Flask REST API · React dashboard · PostgreSQL · Docker · GitHub Actions CI/CD

---

## Features

| Layer | Tech | Details |
|---|---|---|
| ML Model | Scikit-learn Random Forest | 91%+ accuracy, 8 waste categories |
| REST API | Flask + Gunicorn | `/classify`, `/history`, `/stats`, `/health` |
| Database | PostgreSQL 16 | B-tree indexes, composite index on `(category, created_at)` |
| Frontend | React 18 + Vite | Dark-themed SPA with Recharts analytics |
| Container | Docker Compose | 4-service stack (db, backend, frontend, nginx) |
| CI/CD | GitHub Actions | Test → Build → Push GHCR → Deploy EC2 via SSH |

---

## Quick Start (Docker)

```bash
# 1. Clone
git clone https://github.com/<you>/smartwaste.git && cd smartwaste

# 2. Run everything
docker compose up --build -d

# 3. Open browser
open http://localhost
```

The backend Docker image automatically **trains the ML model** during `docker build`.

---

## Local Development

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Train the model first
cd ml && python train_model.py && cd ..

# Copy and edit env
cp .env.example .env   # set DATABASE_URL to your local postgres

python wsgi.py          # Flask dev server on :5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev             # Vite dev server on :3000 (proxies /api → :5000)
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/classify` | Classify an item |
| `GET`  | `/api/v1/history`  | Paginated history (`?page=1&per_page=20&category=Plastic`) |
| `GET`  | `/api/v1/history/:id` | Single record |
| `DELETE` | `/api/v1/history/:id` | Delete record |
| `GET`  | `/api/v1/stats` | Aggregate statistics |
| `GET`  | `/api/v1/health` | Health check |

### Example — Classify

```bash
curl -X POST http://localhost/api/v1/classify \
  -H "Content-Type: application/json" \
  -d '{
    "weight_g": 15,
    "volume_cm3": 350,
    "moisture_pct": 2,
    "hardness": 4.5,
    "is_magnetic": 0,
    "recyclability": 0.95
  }'
```

---

## AWS EC2 Deployment

1. **Provision** an EC2 instance (Ubuntu 22.04 LTS, t3.small+)
2. **Install** Docker + Docker Compose on EC2
3. **Clone** the repo to `/opt/smartwaste` on EC2
4. **Add GitHub Secrets**:
   - `EC2_HOST` — public IP / domain
   - `EC2_USER` — `ubuntu`
   - `EC2_SSH_KEY` — private key PEM content
   - `SECRET_KEY` — random Flask secret
5. **Push to `main`** → CI/CD pipeline auto-deploys

For HTTPS, attach an Nginx SSL config with Let's Encrypt (Certbot).

---

## Project Structure

```
SmartWaste/
├── backend/
│   ├── app/
│   │   ├── __init__.py       # Flask app factory
│   │   ├── config.py
│   │   ├── extensions.py     # SQLAlchemy singleton
│   │   ├── models.py         # DB model + B-tree indexes
│   │   ├── routes/           # classify, history, stats, health
│   │   └── services/         # ML inference service
│   ├── ml/
│   │   ├── train_model.py    # Random Forest training
│   │   └── models/           # Generated at build time
│   ├── wsgi.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/            # ClassifyPage, DashboardPage, HistoryPage
│   │   ├── components/       # Navbar, ResultCard
│   │   └── api/client.js     # Axios helpers
│   ├── Dockerfile
│   └── vite.config.js
├── nginx/nginx.conf           # Reverse proxy config
├── docker-compose.yml
└── .github/workflows/ci-cd.yml
```

---

## Waste Categories

`Plastic` · `Paper` · `Glass` · `Metal` · `Organic` · `E-Waste` · `Hazardous` · `Textile`

Each category returns a **disposal tip** tailored to environmentally safe handling.
