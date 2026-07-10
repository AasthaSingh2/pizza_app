# Pizza App (Frontend + Backend)

A full-stack Pizza ordering web application with:
- **React (Vite)** frontend
- **Node/Express** backend (MongoDB models)
- Admin/inventory/order/payment flows

## Repository structure
- `frontend/` — React application
- `backend/` — Express API + business logic

## Local development

### Prerequisites
- Node.js (LTS recommended)
- MongoDB (local or Atlas)

### Environment variables
Create the necessary `.env` variables for the backend (see `backend/src/config/` and `backend/src/utils/sendEmail.js`).

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Scripts
See `backend/scripts/` for inventory utilities like seeding/sync.

