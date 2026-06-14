# 🚀 Startup Validator AI

An AI-powered startup validation platform for the **Indian startup ecosystem**, powered by **Microsoft AutoGen** multi-agent framework and **OpenAI GPT-4o-mini**.

## Live URL
**https://n8n.srv1622413.hstgr.cloud/startup/**

## What It Does

Users submit a startup idea and a board of 7 specialized AI agents collaborates to analyze, challenge, and score the idea:

| Agent | Role | Output |
|-------|------|--------|
| 👔 CEO Agent | Strategic lead, final report | Executive summary |
| 📊 Market Research | TAM/SAM/SOM analysis | Market Score |
| 🔍 Competitor Intel | Competitive landscape | Competition Score |
| 🚀 Product Strategy | MVP, roadmap, tech stack | Product Score |
| 💰 Finance Agent | Revenue, unit economics | Finance Score |
| ⚖️ Risk & Legal | Risks + India legal guide | Risk Score |
| 🏦 Investor Agent | VC perspective | Investment Score |

## India-Specific Features

- DPIIT Startup India recognition guidance
- State-wise government scheme recommendations
- Central schemes: SISFS, CGSS, FFS, AIM, NIDHI
- State schemes: T-Hub, KSUM, iCreate, StartupTN, iStart Rajasthan, etc.
- Legal formalities: Company registration, GST, PAN/TAN, sector licenses
- INR-denominated financial projections

## Tech Stack

- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS + Framer Motion + Recharts
- **Backend**: Python 3.12 + FastAPI
- **AI Agents**: Microsoft AutoGen GroupChat `pyautogen==0.2.35` (7 specialized agents)
- **AI Model**: OpenAI GPT-4o-mini
- **Database**: SQLite (upgradeable to PostgreSQL)
- **Deployment**: Docker + Traefik v3 on `n8n_default` network

## Deployment Notes

- API base URL must be `/startup/api` (not `/api`) so Traefik routes correctly via PathPrefix `/startup`
- `pyautogen==0.2.35` is the correct package version (0.2.36–0.2.38 don't exist)
- TypeScript strict unused-locals check is disabled (`noUnusedLocals: false`) in `tsconfig.app.json`
- Uses `deploy.sh` (direct `docker run`) rather than `docker compose` on the server

## Setup

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Add your OpenAI API key to .env
# OPENAI_API_KEY=sk-your-key-here

# 3. Deploy on server
bash deploy.sh
```

## Local Development

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
# Visit http://localhost:5174/startup/
```

## API Endpoints

All endpoints are accessible via `/startup/api/...` through Traefik (which strips the `/startup` prefix before forwarding to FastAPI).

| Method | Public URL | FastAPI Path | Description |
|--------|-----------|-------------|-------------|
| `POST` | `/startup/api/validate` | `/api/validate` | Submit startup for validation |
| `GET` | `/startup/api/validation/{id}` | `/api/validation/{id}` | Poll status & results |
| `GET` | `/startup/api/validation/{id}/report` | `/api/validation/{id}/report` | Download PDF |
| `GET` | `/startup/api/validations` | `/api/validations` | List all validations |
| `GET` | `/startup/api/agents` | `/api/agents` | List AI agents |
| `GET` | `/startup/api/health` | `/api/health` | Health check |

## Output Includes

1. Startup Score (0-100)
2. Investment Score
3. SWOT Analysis
4. TAM / SAM / SOM (in INR)
5. Revenue Opportunities
6. Key Risks with mitigations
7. MVP Definition + tech stack
8. Go-To-Market Plan (3 phases)
9. Investor Feedback
10. Legal Formalities Guide (India)
11. Government Support Schemes
12. Financial Projections
13. PDF Export Report
14. Full Agent Discussion Transcript
