# KrushiRent 🌾

**KrushiRent** is an agricultural equipment rental marketplace designed to connect farmers and equipment owners across India. It aims to make agricultural machinery more accessible through a digital platform where farmers can discover equipment and owners can manage rental opportunities.

The project follows a **Frontend + Backend Monorepo Architecture**, with independently structured applications for the user interface and REST API.

## 🚀 Project Overview

KrushiRent is being developed to simplify agricultural equipment rentals by bringing farmers and equipment owners together on a single platform.

### Key Highlights

- Modern agricultural marketplace interface.
- Separate frontend and backend architecture.
- Modular Django REST Framework backend.
- PostgreSQL database integration.
- Public information and equipment category pages.
- Authentication-ready application structure.
- Local demo data for preview and testing.
- SEO-friendly public routes and sitemap configuration.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js, TypeScript |
| Styling | Tailwind CSS |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL 16+ |
| API Architecture | REST API, Versioned API |
| Package Management | npm, pip |
| Development Tools | VS Code, Docker Desktop, Git, GitHub |

## 📁 Project Structure

```text
KrushiRent/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── accounts/
│   ├── organizations/
│   ├── equipment/
│   ├── bookings/
│   ├── payments/
│   ├── reviews/
│   ├── notifications/
│   ├── subscriptions/
│   ├── manage.py
│   └── requirements.txt
│
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🧩 Backend Modules

The backend is divided into independent domain applications:

| Module | Responsibility |
|---|---|
| Accounts | User account foundation |
| Organizations | Organization structure |
| Equipment | Agricultural equipment domain |
| Bookings | Rental booking domain |
| Payments | Payment domain |
| Reviews | Rental review domain |
| Notifications | Notification domain |
| Subscriptions | Subscription structure |

**Note:** Organizations and subscriptions are currently structural foundations. Tenant and subscription behavior is not enabled in this phase.

## ⚙️ Prerequisites

Install the following before running the project:

- Node.js 20.9 or later
- npm
- Python 3.12 or later
- Docker Desktop or PostgreSQL 16+
- Git

## 💻 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sanket2407kadam/KrushiRent.git
cd KrushiRent
```

### 2. Configure Environment Variables

Copy the root environment example:

```powershell
Copy-Item .env.example .env
```

Copy the frontend environment example:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
```

Update the environment values before starting the applications.

Generate a secure random value for `DJANGO_SECRET_KEY`.

### 3. Start PostgreSQL

Using Docker Desktop:

```bash
docker compose up -d db
```

### 4. Start the Frontend

Open a terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

### 5. Start the Backend

Open another terminal from the project root:

```powershell
cd backend

py -m venv .venv

.\.venv\Scripts\Activate.ps1

python -m pip install -r requirements.txt

python manage.py migrate

python manage.py runserver
```

Backend URL:

```text
http://localhost:8000
```

API Health Check:

```text
http://localhost:8000/api/v1/health/
```

### 6. Frontend API Configuration

The frontend uses the following environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin before deployment.

The backend reads environment-specific configuration from the repository-root `.env` file.

## 🧪 Local Demo Data

KrushiRent provides a local demo seeding command for previewing the application.

Run:

```powershell
cd backend

.\.venv\Scripts\python.exe manage.py seed_demo
```

The command creates isolated preview accounts and sample marketplace activity.

### Demo Accounts

| Role | Email |
|---|---|
| Farmer | farmer@krushirent.demo |
| Equipment Owner | owner@krushirent.demo |
| Administrator | admin@krushirent.demo |

**Demo Password (all accounts):**

```text
KrushiDemo@2026
```

### Demo Data Includes

- Two active equipment listings.
- Pending, confirmed and completed bookings.
- Demo payment records.
- In-app notifications.
- A completed-rental review.

The login page also provides one-click Farmer, Owner and Admin preview buttons.

**Important:** Demo credentials and seed data are intended for local development only. Never enable or expose demo accounts in production.

## 🌐 Public Website Routes

| Route | Description |
|---|---|
| `/about` | About KrushiRent |
| `/contact` | Contact information |
| `/how-it-works` | Platform workflow |
| `/equipment` | Equipment discovery |
| `/equipment/categories/` | Equipment category pages |
| `/sitemap.xml` | Public website sitemap |
| `/robots.txt` | Search engine crawling rules |

Location routes remain `noindex` until verified inventory is available.

Individual equipment detail pages will be introduced when real listing data becomes available. Sample listings are intentionally not used.

## 🔍 SEO & Website Configuration

- Public information and category pages are included in the sitemap.
- Login, dashboard, profile, admin and API routes are excluded from search engine indexing.
- Canonical URLs are configured using `NEXT_PUBLIC_SITE_URL`.
- Location pages remain noindex until verified inventory exists.

## 📸 Photography Credits

The Phase 2 homepage uses genuine farm photographs hosted locally in the project. These images are sourced from Pexels under the Pexels License.

| Image | Photographer | Source |
|---|---|---|
| Farmer plowing in Ooty | Binny Thomas | [Pexels Photo 26730197](https://www.pexels.com/photo/farmer-on-tractor-on-field-26730197/) |
| Indian women farmers with a tractor | EqualStock | [Pexels Photo 20445171](https://www.pexels.com/photo/farmers-in-india-20445171/) |

Each photograph links to its original Pexels page.

Future equipment photographs will come from actual equipment listings rather than demo inventory.

## 📌 Development Progress

| Phase | Description | Status |
|---|---|---|
| Phase 1 | Project architecture and backend foundation | Completed |
| Phase 2 | Design system and homepage | Completed |
| Phase 3 | Public information and category pages | Completed |
| Phase 4 | Marketplace models and verified listings | Planned |
| Phase 5 | Equipment details and booking workflows | Planned |
| Phase 6 | Account flows and administration features | Planned |
| Phase 7 | External integrations | Planned |

### Upcoming Development

- Equipment listing management.
- Verified equipment inventory.
- Individual equipment detail pages.
- Farmer and equipment owner workflows.
- Rental booking management.
- Payment integration.
- Email and notification integrations.
- Maps and location-based discovery.
- Administrative management features.

**Project Status:** KrushiRent is under active development. Configured integration environment variables are placeholders and do not indicate that payment, email, maps or media services are active.

## 🔐 Security Notes

- Never commit `.env` or `.env.local` files.
- Keep database credentials and API secrets private.
- Use a secure Django secret key.
- Do not expose demo credentials in production.
- Configure production environment variables separately.

## 👨‍💻 Developer

**Sanket Kadam**

Java Full Stack Developer | Software Developer

- GitHub: [@sanket2407kadam](https://github.com/sanket2407kadam)
- LinkedIn: [Sanket Kadam](https://www.linkedin.com/in/sanket-kadam2004/)

---

⭐ If you find this project interesting, consider giving the repository a star!

**KrushiRent — Empowering Farmers Through Accessible Agricultural Equipment Rentals.**
