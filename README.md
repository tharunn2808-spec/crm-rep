# OmniLead — Full-Stack Multi-Channel CRM & Lead Management System

OmniLead centralizes leads coming from fragmented marketing channels (LinkedIn, Meta/Facebook/Instagram, Google Ads) into one unified CRM dashboard, tracking lead progression, strategic objective budgets, order fulfillment, and multi-tenant analytics.

## Tech Stack
- **Frontend:** React.js (Vite), React Router, Tailwind CSS, Recharts, `@hello-pangea/dnd`, Lucide Icons, Axios.
- **Backend:** Node.js + Express.js, REST API, JWT authentication, `multer`, `pdfkit` (PDF Export), `json2csv` (CSV Export).
- **Database:** PostgreSQL via Prisma ORM.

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
   Set `DATABASE_URL` in `backend/.env` first. Example:
   ```env
   DATABASE_URL="postgresql://postgres:your_password@localhost:5432/omnilead?schema=public"
   ```

3. **Run Development Servers**:
   - Backend: `npm run dev` inside `backend/` (runs on http://localhost:5000)
   - Frontend: `npm run dev` inside `frontend/` (runs on http://localhost:5173)

4. **Default Credentials**:
   - Admin: `admin@omnilead.com` / `password123`
   - Sales Rep: `sarah@omnilead.com` / `password123`

## Deployment Guidelines
## Production Deployment: Vercel + Railway + Neon

1. **GitHub**: Push the repository, excluding `.env` files. Keep the repository root as the project root.
2. **Neon PostgreSQL**: Create a project and copy the pooled or direct PostgreSQL connection string. Set it as Railway's `DATABASE_URL`; do not commit it.
3. **Railway Backend**: Create a service from the GitHub repository and set Root Directory to `backend`. Build command: `npm install && npx prisma generate`. Start command: `npm start`.
4. **Vercel Frontend**: Import the same repository, set Root Directory to `frontend`, Framework Preset to `Vite`, Build Command to `npm run build`, and Output Directory to `dist`.
5. **Connect Vercel URL to Railway CORS**: Set Railway `CLIENT_URL` to the Vercel production URL, for example `https://your-app.vercel.app`.
6. **Connect Vercel frontend to Railway API**: Set Vercel `VITE_API_BASE_URL` to `https://your-railway-app.up.railway.app/api`, then redeploy the frontend.
7. **Run production Prisma synchronization**: This repository has no migration history. For the first non-destructive deployment, run `npx prisma db push` from the Railway backend shell after reviewing its output. For future controlled releases, generate and commit Prisma migrations and use `npx prisma migrate deploy`.
8. **Test login**: Open the Vercel URL and sign in with an account that exists in Neon. Do not use local demo credentials unless they were intentionally created in Neon.
9. **Test dashboard**: Confirm the dashboard loads data through the Railway API and that browser requests return successful responses.
10. **Test CRUD/API functionality**: Create and update a test lead or campaign, verify it in the UI, and test `/api/health` on the Railway URL.

### Production Variables

Railway (`backend` root): `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`, and `PORT` (Railway supplies `PORT`; do not hardcode it).

Vercel (`frontend` root): `VITE_API_BASE_URL` set to the Railway API URL ending in `/api`.

Local development continues to use `CLIENT_URL=http://localhost:5173`, `PORT=5000`, and the Vite `/api` proxy.
