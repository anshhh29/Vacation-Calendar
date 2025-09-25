## Vacation Calendar (Vite + Express)

An interactive vacation/holiday calendar with monthly and quarterly views. Frontend is built with Vite + React (functional components only) and Tailwind CSS; backend is an Express proxy that fetches public holidays (with caching, retries, and graceful fallbacks).

### Features
- Monthly and Quarterly calendar views
- Country selector and year selector
- Holiday highlights for exact days; weekly intensity shading based on count
- Robust backend: input validation, caching, retries, stale-cache fallback, and static fallback for India

### Tech Stack
- Frontend: React (Vite), Tailwind CSS, date-fns
- Backend: Node.js, Express, node-fetch

### Project Structure
```
Backend/
  server.js
  routes/holidayRoutes.js (unused when using proxy server.js only)
  models/Holidays.js       (unused unless you wire Mongo)
Frontend/
  src/
    components/
      Calendar.jsx
      MonthView.jsx
      QuarterView.jsx
      CountrySelector.jsx
    App.jsx
```

### Prerequisites
- Node.js 18+

### Environment
Backend supports `PORT` and will default to 5000.
Frontend reads the API base from `VITE_API_BASE` and defaults to `http://localhost:5000`.

Example `.env` files:
```
# Backend/.env
PORT=5000

# Frontend/.env
VITE_API_BASE=http://localhost:5000
```

### Setup & Run (Development)
Open two terminals from the repo root.

1) Backend
```
cd Backend
npm install
npm run dev
```

2) Frontend
```
cd Frontend
npm install
npm run dev
```

Then open the Vite URL (typically shown as `http://localhost:5173`).

### Production Build
```
cd Frontend
npm run build
```
Serve the built static files with your preferred web server or integrate with the backend.

### API
- GET `/api/holidays?year=YYYY&country=CC`
  - Returns an array of `{ date: 'YYYY-MM-DD', localName, name }`.
  - On upstream failures:
    - If cache exists: `{ stale: true, data: [...] }`
    - If no cache for IN: static fallback array is returned
    - If no cache and no fallback: `{ stale: false, data: [] }`

### Troubleshooting
- Blank calendar when selecting a country:
  - Check the network tab for `/api/holidays` and verify status 200.
  - Ensure `VITE_API_BASE` points to your backend (default `http://localhost:5000`).
- Wrong highlighted day:
  - We match holidays using local dates to avoid UTC shifts; verify your system time zone.
- India holidays not showing:
  - Backend includes a static fallback for core fixed-date holidays when upstream fails.

### Snapshots

1) Monthly View
![alt text](image.png)
2) Quarterly View
![alt text](image-1.png)

3) Country & Year Selection
![alt text](image-2.png)



