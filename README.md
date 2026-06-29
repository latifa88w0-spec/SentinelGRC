# AI-Powered Governance, Risk & Compliance Platform

A professional SaaS-style cybersecurity governance, risk, and compliance platform.

The project is intentionally structured as a real product foundation, not a simple CRUD demo:

- Multi-tenant organizations and projects
- JWT authentication, password hashing, and RBAC
- Asset inventory and scanner jobs
- Automatic findings, compliance frameworks, controls, and evidence
- Risk scoring, dashboards, notifications, audit logs, and reports
- AI assistant endpoints for remediation and control explanations

## Stack

Backend: FastAPI, SQLAlchemy, Pydantic, JWT, SQLite for development, Alembic-ready.

Frontend: React, TypeScript, Tailwind CSS, React Query, React Router, Recharts.

## Quick Start

Backend:

```powershell
cd backend
python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Default demo user after seeding:

- Email: `admin@sentinelgrc.com`
- Password: `Sentinel@12345`

## Deployment

See [DEPLOY_NOW_AR.md](DEPLOY_NOW_AR.md) for Render/Vercel deployment steps and production environment variables.

## Product Map

- Dashboard: KPI cards, risk posture, compliance chart, recent scans, activity
- Organizations: tenant isolation and member roles
- Projects: scoped environments such as AWS Production or Saudi Office
- Assets: servers, firewalls, databases, cloud resources, APIs, applications
- Scanner: ports, HTTP/security headers, SSL, and DNS analysis
- Findings: severity, control mapping, assignment, lifecycle status
- Compliance: frameworks, controls, evidence, and coverage metrics
- Reports: PDF, Excel, and executive summaries
- AI Assistant: vulnerability explanations, remediation plans, report summaries, control guidance
- Settings: profile, password, API keys, system preferences
