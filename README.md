# AgroTrack — Smart Farmer Management Platform

A full-stack MERN application that helps farmers digitally record yearly crop
investments and revenue, visualize profit/loss trends, and get data-driven
crop recommendations — with an admin approval workflow for account verification.

---


**Verification note:** MongoDB isn't installable in the sandbox this was
built in, so a full live run wasn't possible here. What *was* verified:
the whole backend module tree loads without error (`node --check` +
`require()` on every file), and `npm run build` for the frontend completes
cleanly with zero errors. Please still do a quick local smoke test after
unzipping, per the setup steps below.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router, Recharts, react-i18next |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT (JSON Web Tokens), bcrypt password hashing |
| File uploads | Multer (local disk by default, Cloudinary-ready) |
| PDF export | PDFKit |
| Validation | express-validator |

---

## 2. Architecture

The backend follows the **MVC pattern** with a modular, RESTful structure:

```
backend/
├── config/            # DB & Cloudinary connection setup
│   ├── db.js
│   └── cloudinary.js
├── models/            # Mongoose schemas (M)
│   ├── User.js        # Farmers + Admins (role field)
│   └── Crop.js        # Yearly crop financial records
├── controllers/        # Business logic (C)
│   ├── authController.js
│   ├── farmerController.js
│   ├── cropController.js
│   ├── reportController.js
│   ├── adminController.js
│   └── weatherController.js
├── routes/             # RESTful route definitions
│   ├── authRoutes.js
│   ├── farmerRoutes.js
│   ├── cropRoutes.js
│   ├── reportRoutes.js
│   ├── adminRoutes.js
│   └── weatherRoutes.js
├── middleware/
│   ├── authMiddleware.js     # JWT verification + approval check
│   ├── roleMiddleware.js     # role-based access control
│   ├── uploadMiddleware.js   # multer config for document uploads
│   ├── validateRequest.js    # express-validator error formatter
│   └── errorMiddleware.js    # centralized error handler
├── utils/
│   ├── generateToken.js      # JWT signing
│   ├── recommendCrop.js      # rule-based recommendation engine
│   ├── generatePDF.js        # PDFKit report generator
│   └── seedData.js           # dummy data seeder
├── uploads/            # locally stored verification documents
├── server.js
├── package.json
└── .env.example
```

There is no explicit "View" layer on the backend since the frontend (React)
is fully decoupled and consumes the API over REST/JSON — this is the standard
adaptation of MVC for a MERN stack (Model–Controller, with React as the View).

```
frontend/
├── src/
│   ├── api/axios.js              # axios instance + JWT interceptor
│   ├── context/AuthContext.jsx   # global auth state (login/register/logout)
│   ├── i18n/                     # multi-language support (en, hi)
│   ├── components/
│   │   ├── Sidebar.jsx, Topbar.jsx, StatCard.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── CropForm.jsx          # reusable add/edit crop form
│   │   └── charts/                # Recharts components (Bar, Line, Pie)
│   ├── pages/
│   │   ├── Login.jsx, Register.jsx
│   │   ├── FarmerDashboard.jsx
│   │   ├── CropManagement.jsx
│   │   ├── Reports.jsx
│   │   ├── Recommendations.jsx
│   │   ├── Profile.jsx
│   │   └── AdminDashboard.jsx
│   ├── App.jsx                   # route definitions
│   └── main.jsx                  # app entry point
```

---

## 3. MongoDB Schema Design

### `User` collection (Farmers + Admins)
| Field | Type | Notes |
|---|---|---|
| name, email, phone | String | unique email & phone |
| password | String | bcrypt-hashed, `select: false` |
| role | enum `farmer` \| `admin` | |
| landSize | Number | acres |
| familyMembers | Number | |
| location | `{ village, district, state, pincode }` | |
| documents | `{ landProofUrl, idProofUrl }` | uploaded verification docs |
| isApproved | Boolean | admins auto-approved |
| approvalStatus | enum `pending` \| `approved` \| `rejected` | |
| isActive | Boolean | admin can deactivate accounts |
| preferredLanguage | enum `en`\|`hi`\|`mr`\|`ta`\|`te` | |

### `Crop` collection (one document per crop, per year, per farmer)
| Field | Type | Notes |
|---|---|---|
| farmer | ObjectId → User | indexed |
| cropName, season, year | String / enum / Number | |
| landUsed | Number | acres |
| investment | `{ seeds, fertilizers, pesticides, labor, irrigation, machinery, other }` | |
| totalInvestment | Number | **auto-calculated** in `pre('save')` |
| yieldProduced | `{ value, unit }` | |
| sellingPricePerUnit | Number | |
| totalRevenue | Number | **auto-calculated**: yield × price |
| netProfit | Number | **auto-calculated**: revenue − investment |
| status | enum `profit`\|`loss`\|`breakeven` | **auto-calculated** |

All totals are computed server-side in a Mongoose `pre('save')` hook, so the
frontend never has to duplicate financial math and the numbers are always
consistent, even if records are edited later.

---

## 4. API Endpoints

Base URL: `/api`. All protected routes require `Authorization: Bearer <token>`.

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Farmer registration (multipart form with `landProof`, `idProof` files) |
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/auth/me` | Private | Get current user |
| POST | `/auth/logout` | Private | Logout |

**POST /api/auth/login — Request**
```json
{ "email": "ramesh@example.com", "password": "farmer123" }
```
**Response**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "data": { "_id": "...", "name": "Ramesh Patil", "role": "farmer", "isApproved": true }
}
```

### Farmer Profile (`/api/farmers`) — role: farmer, approved only
| Method | Endpoint | Description |
|---|---|---|
| GET | `/farmers/profile` | Get own profile |
| PUT | `/farmers/profile` | Update name, landSize, familyMembers, location |

### Crops (`/api/crops`) — role: farmer, approved only
| Method | Endpoint | Description |
|---|---|---|
| POST | `/crops` | Add a yearly crop record |
| GET | `/crops?year=2024&cropName=wheat` | List own records (optional filters) |
| GET | `/crops/:id` | Get single record |
| PUT | `/crops/:id` | Update record (totals recalculated automatically) |
| DELETE | `/crops/:id` | Delete record |
| GET | `/crops/recommendations` | Rule-based best-crop suggestions |

**POST /api/crops — Request**
```json
{
  "cropName": "Wheat",
  "season": "Rabi",
  "year": 2024,
  "landUsed": 3,
  "investment": { "seeds": 6000, "fertilizers": 9000, "pesticides": 2500, "labor": 12000, "irrigation": 5000, "machinery": 3500, "other": 1300 },
  "yieldProduced": { "value": 55, "unit": "quintal" },
  "sellingPricePerUnit": 2250
}
```
**Response**
```json
{
  "success": true,
  "message": "Crop record added",
  "data": {
    "_id": "...", "cropName": "Wheat", "totalInvestment": 39300,
    "totalRevenue": 123750, "netProfit": 84450, "status": "profit"
  }
}
```

**GET /api/crops/recommendations — Response**
```json
{
  "success": true,
  "recommendations": [
    { "rank": 1, "cropName": "Wheat", "score": 187.4, "reason": "Historically profitable (avg margin 210%) with 100% of years in profit across 3 season(s)." }
  ],
  "topPick": "Wheat",
  "message": "Recommendations generated based on your own historical yield and profit data."
}
```

### Reports (`/api/reports`) — role: farmer, approved only
| Method | Endpoint | Description |
|---|---|---|
| GET | `/reports/summary` | Aggregated totals + year-wise & crop-wise breakdown (chart-ready) |
| GET | `/reports/export/pdf` | Streams a downloadable PDF report |

**GET /api/reports/summary — Response**
```json
{
  "success": true,
  "data": {
    "totalInvestment": 210000, "totalRevenue": 340000, "netProfit": 130000,
    "recordCount": 7,
    "yearWise": [{ "year": 2022, "investment": 60000, "revenue": 89400, "netProfit": 29400 }],
    "cropWise": [{ "cropName": "Wheat", "totalYield": 143, "totalInvestment": 78000, "totalRevenue": 305000 }]
  }
}
```

### Admin (`/api/admin`) — role: admin only
| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/stats` | Platform-wide counts |
| GET | `/admin/farmers?status=pending` | List farmers, filterable by approval status |
| GET | `/admin/farmers/:id` | Single farmer detail (for document review) |
| PUT | `/admin/farmers/:id/approve` | Approve registration |
| PUT | `/admin/farmers/:id/reject` | Reject registration (body: `{ reason }`) |
| PUT | `/admin/farmers/:id/toggle-active` | Activate/deactivate an approved account |

### Weather (optional advanced feature)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/weather?city=Pune` | Current weather (requires `OPENWEATHER_API_KEY`) |

---

## 5. Security & Validation

- Passwords hashed with **bcrypt** (10 salt rounds), never returned in API responses.
- **JWT** auth with configurable expiry; `helmet` for secure headers; `express-rate-limit` on auth routes.
- **express-validator** on registration/login/crop input; Mongoose schema-level validation as a second layer.
- Role-based middleware (`authorizeRoles`) + approval-gating middleware (`requireApproval`) enforce that unapproved farmers cannot access data routes.
- Centralized `errorHandler` normalizes Mongoose CastError/ValidationError/duplicate-key errors into clean JSON responses.
- All configuration (DB URI, JWT secret, Cloudinary/weather keys) is via environment variables (`.env`, see `.env.example`) — never hardcoded.

---

## 6. Advanced Features Implemented

1. **Crop recommendation engine** (`utils/recommendCrop.js`) — a transparent,
   rule-based (not black-box ML) scorer that ranks a farmer's own historical
   crops by weighted profit margin (recent years count more) and consistency
   (% of years profitable). Explainable results, no external ML service required.
2. **Weather API integration** — optional OpenWeather hook, gracefully
   degrades with a clear message if no API key is configured.
3. **PDF export** — server-generated financial report via PDFKit, streamed
   directly to the browser as a download.
4. **Multi-language support** — react-i18next with English + Hindi bundled
   (`frontend/src/i18n/en.json`, `hi.json`); add more locale files the same way.

---

## 7. Step-by-Step Implementation Guide

### Prerequisites
- Node.js ≥ 18, npm
- MongoDB running locally (`mongod`) or a MongoDB Atlas connection string

### Backend setup
```bash
cd backend
npm install
cp .env.example .env       # then edit MONGO_URI, JWT_SECRET, etc.
npm run seed                # loads sample admin + farmer + 7 crop records
npm run dev                 # starts on http://localhost:5000
```

### Frontend setup
```bash
cd frontend
npm install
npm run dev                 # starts on http://localhost:5173 (proxies /api to :5000)
```

### Try it out
1. Log in as farmer: `ramesh@example.com` / `farmer123` → view dashboard, crops, reports, recommendations.
2. Log in as admin: `admin@agrotrack.com` / `admin123` → approve/reject the pending farmer `sita@example.com`.
3. Register a brand-new farmer via `/register` (upload dummy files for land/ID proof) and watch it appear as "pending" in the admin panel.

### Production notes
- Set `NODE_ENV=production`, a strong random `JWT_SECRET`, and restrict `CLIENT_URL` (used for CORS) to your real frontend origin.
- Swap `uploadMiddleware.js` disk storage for `multer-storage-cloudinary` (config already scaffolded in `config/cloudinary.js`) if you want documents in the cloud instead of the local `/uploads` folder.
- Add HTTPS termination (reverse proxy / load balancer) in front of Express.
- Consider adding refresh tokens if you need longer-lived sessions with revocation.

---

## 8. Sample Dummy Data

See `sample-dummy-data.json` at the project root — it mirrors exactly what
`backend/utils/seedData.js` inserts (1 admin, 2 farmers, 7 multi-year crop
records for Wheat/Soybean/Cotton across 2022–2024) so you can inspect the
shape of the data without running the seed script.
