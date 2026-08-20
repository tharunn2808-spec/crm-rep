# OmniLead — Full-Stack Multi-Channel CRM & Lead Management System

OmniLead centralizes leads coming from fragmented marketing channels (LinkedIn, Meta/Facebook/Instagram, Google Ads) into one unified CRM dashboard, tracking lead progression, strategic objective budgets, order fulfillment, and multi-tenant analytics.

## Tech Stack
- **Frontend:** React.js (Vite), React Router, Tailwind CSS, Recharts, `@hello-pangea/dnd`, Lucide Icons, Axios.
- **Backend:** Node.js + Express.js, REST API, JWT authentication, `multer`, `pdfkit` (PDF Export), `json2csv` (CSV Export).
- **Database:** PostgreSQL / SQLite via Prisma ORM.

## Quick Start (Local Setup)

1. **Install Dependencies**:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Initialize Database & Seed Data**:
   ```bash
   cd backend
   npx prisma db push
   node prisma/seed.js
   ```

3. **Run Development Servers**:
   - Backend: `npm run dev` inside `backend/` (runs on http://localhost:5000)
   - Frontend: `npm run dev` inside `frontend/` (runs on http://localhost:5173)

4. **Default Credentials**:
   - Admin: `admin@omnilead.com` / `password123`
   - Sales Rep: `sarah@omnilead.com` / `password123`

## Deployment Guidelines
- **Deploy to Render / Railway**: Build command `npm run build`, Start command `npm start`. Set `DATABASE_URL`, `JWT_SECRET`, and `CLIENT_URL` environment variables.
