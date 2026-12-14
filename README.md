# KrushiRent

KrushiRent is an agricultural equipment rental marketplace for farmers and equipment owners across India. The codebase is structured as a frontend/backend monorepo so public pages, authenticated workflows, and API domains can evolve independently.

## Architecture

- `frontend/`: Next.js App Router, React, TypeScript, Tailwind CSS, and shared API client.
- `backend/`: Django REST Framework project, versioned API entry point, and modular domain apps.
- PostgreSQL is the development database; local configuration is in `docker-compose.yml`.
- Secrets and environment-specific values belong in the repository-root `.env` file, never in source control.

Backend domains are separated into `accounts`, `organizations`, `equipment`, `bookings`, `payments`, `reviews`, `notifications`, and `subscriptions`. Organization and subscription apps are structural foundations only; no tenant or subscription behavior is enabled in this phase.

## Prerequisites

- Node.js 20.9 or later and npm
- Python 3.12 or later
- Docker Desktop (or a local PostgreSQL 16+ instance)

## Local setup

1. Copy `.env.example` to `.env` and replace `DJANGO_SECRET_KEY` with a random value. Copy `frontend/.env.example` to `frontend/.env.local`.
2. Start PostgreSQL:

   ```powershell
   docker compose up -d db
   ```

3. Install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   The frontend is available at `http://localhost:3000`.

4. In a separate terminal, install and start the backend:

   ```powershell
   cd backend
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   python -m pip install -r requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```

   The API health endpoint is `http://localhost:8000/api/v1/health/`.

The API reads the root `.env` file. Frontend requests use `NEXT_PUBLIC_API_BASE_URL`. Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin before deployment so generated canonical URLs and the sitemap use the deployed domain.

## Local demo data

After migrations and PostgreSQL setup, create isolated preview accounts and marketplace activity:

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py seed_demo
```

The command is intended for local preview only and creates:

- Farmer: `farmer@krushirent.demo`
- Equipment owner: `owner@krushirent.demo`
- Administrator: `admin@krushirent.demo`
- Demo password for all accounts: `KrushiDemo@2026`
- Two active equipment listings
- Pending, confirmed and completed bookings
- Demo payment records
- In-app notifications
- A completed-rental review

The login page also provides one-click farmer, owner and admin preview buttons. Demo credentials must not be enabled or exposed in production.

## Public website

- Public information routes: `/about`, `/contact`, and `/how-it-works`.
- Equipment discovery: `/equipment` and static category pages under `/equipment/categories/`.
- Location routes remain `noindex` until verified inventory exists. Individual equipment details will be added when real listing data is available; sample listings are intentionally not used.
- `/sitemap.xml` includes public information and category pages. `/robots.txt` excludes login, dashboard, profile, admin, and API routes.

## Photography credits

The Phase 2 homepage uses locally stored, genuine farm photographs from Pexels under the Pexels License. The images are not AI-generated or placeholders:

- Hero image, farmer plowing in Ooty: [Pexels photo 26730197](https://www.pexels.com/photo/farmer-on-tractor-on-field-26730197/) by Binny Thomas.
- Indian women farmers with a tractor: [Pexels photo 20445171](https://www.pexels.com/photo/farmers-in-india-20445171/) by EqualStock.

Each photo links to its original Pexels page; the license is linked above. Future owner-uploaded equipment photos will come from actual listings rather than demo inventory.

## Project status

The project has the Phase 1 architecture, Phase 2 design system and homepage, and Phase 3 public information and category pages. Marketplace models, verified listings, listing details, bookings, account flows, admin features, and integrations remain for their corresponding phases. The configured integration environment variables are placeholders and do not imply that payment, email, maps, or media services are active.
