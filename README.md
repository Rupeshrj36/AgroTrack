# AgroTrack — Smart Farmer Management Platform

A full-stack MERN application that helps farmers digitally record yearly crop
investments and revenue, visualize profit/loss trends, and get data-driven
crop recommendations — with an admin approval workflow for account verification.

---

## 0. Changelog — Latest Update

### Round 5

1. **Location dataset massively expanded with real, sourced data** (not
   hand-typed samples anymore). Fetched directly from Wikipedia's
   administrative-division pages:
   - **418 real districts across all 11 states** (was ~40 samples before) -
     complete and current for every state.
   - **Maharashtra: all 358 official talukas** across all 36 districts,
     sourced from Wikipedia's "List of talukas of Maharashtra."
   - **Karnataka: all 239 official taluks** across all 31 districts, sourced
     from Wikipedia's "List of taluks of Karnataka."
   - Gujarat, Madhya Pradesh, Uttar Pradesh, Punjab, Rajasthan, Tamil Nadu,
     Telangana, Bihar, West Bengal: districts are complete; taluka-level
     data is intentionally NOT included for these 9 states - I tried
     sourcing it (Gujarat and Tamil Nadu both have Wikipedia taluka tables),
     but the source tables were too structurally broken on extraction to
     parse reliably, and hand-writing ~2,500+ taluka names without a
     verified source risks feeding farmers incorrect data, which is worse
     than an honest gap. The "Other (type manually)" option on every field
     in `<LocationSelect />` means this gap never blocks registration -
     see the extensive comment block at the top of `locationData.js` for
     the full reasoning and a path to true completeness (the LGD or India
     Post Pincode APIs) if that's ever worth the integration effort.
2. **PDF filename changed to the `<name>_report.pdf` format** (e.g.
   `ramesh_patil_report.pdf`) instead of `AgroTrack_Report_Ramesh_Patil.pdf`.
   Updated on both the backend's `Content-Disposition` header (for
   correctness/consistency) and the frontend's `download` attribute (which
   is what actually determines the saved filename in the browser, since the
   file is fetched as an authenticated blob rather than a plain link).

### Round 4

1. **Crop year can no longer be in the future.** Enforced in three layers:
   the `Crop` model (`validateSync` tested directly - a future year now
   fails with "Year cannot be later than {current year}"), the
   express-validator chain on both `POST /api/crops` and `PUT /api/crops/:id`
   (previously PUT had no validation at all), and the frontend form (`max`
   attribute on the year input + a client-side check before submit).
2. **Land used per crop can't exceed the farmer's total registered land.**
   New `checkLandAvailability()` in `cropController.js` sums up land already
   allocated to *other* crops in the same year+season (deliberately not
   summed across a farmer's whole history, since reusing the same plot
   across different seasons - e.g. wheat in Rabi, soybean in Kharif - is
   normal crop rotation, not double-booking) and rejects with a clear
   message showing exactly how much is left. Applied to both add and edit.
   The crop form also now shows "You own X acre(s) total" as a live hint.
3. **Media queries: found and fixed a genuine, different bug this time** -
   added `overflow-x: hidden` on `html`/`body`/`#root`. A single overflowing
   element anywhere on the page will force the whole viewport to allow
   horizontal scroll, which visually makes it look like "nothing is
   responsive" even when the underlying breakpoints are firing correctly.
   I also tried, again, to get a real browser into this sandbox to
   screenshot and confirm (system Chromium, Puppeteer, and Playwright, via
   three different download paths) - all three were blocked by the
   sandbox's network egress allowlist with an explicit "host not in
   allowlist" error, not a technical failure I can route around. I still
   have not visually seen this render. If it's still wrong after this fix,
   the fastest way to actually get it resolved is a screenshot or a precise
   "on page X, element Y does Z" description - three rounds of blind
   guessing is a bad way to fix a visual bug, and a real repro will get it
   right in one pass.
4. **Profile page now defaults to a read-only view**, showing all current
   information in a clean table, with an explicit "Edit Information" button
   that switches to the editable form (submission still goes through admin
   approval as before, unchanged). Previously the form was editable
   immediately on page load, which looked like there was no "default" view
   at all.
5. **Removed the demo credentials shown under the login form.**

### Round 3

1. **Removed the duplicate Reports page.** It showed the same summary/charts
   as the Dashboard. The one thing it had that Dashboard didn't - the PDF
   export button - has been moved directly onto the Dashboard's header, so
   no functionality was lost. `/reports` route, the page file, and its
   sidebar link are all gone; the underlying `/api/reports/summary` and
   `/api/reports/export/pdf` endpoints are unchanged (Dashboard still calls
   them).
2. **Crop recommendations are now genuinely dynamic against the live
   database**, not just the logged-in farmer's own (possibly empty)
   history. `GET /api/crops/recommendations` now returns two sections:
   - `personal` - scored from the farmer's own crop records (as before).
   - `community` - scored from every other approved farmer's crop records
     in the same district (falling back to state, then the whole platform,
     if too few farmers share a district) - computed fresh on every
     request from whatever is currently in the `Crop` collection. A
     brand-new farmer with zero history now gets a real, current
     suggestion instead of "not enough data," and the numbers shift
     automatically as more farmers add records - no restart, no cache to
     bust.
3. **Real fixes to mobile responsiveness**, going deeper than the previous
   pass: several components had inline `style={{ display: 'flex', ... }}`
   blocks with no `flexWrap`, which - because inline styles always beat
   CSS media queries - silently broke wrapping on narrow screens no matter
   what the stylesheet said. Every such spot (Topbar controls, CropForm
   rows, LocationSelect's manual-entry row, the crop year filter, the
   rejection-page buttons) now wraps correctly. Also removed an overly
   broad `.btn { width: 100% }` mobile rule that was fighting the KrishiGyan
   video-picker's wrapping pill buttons, and replaced it with an opt-in
   `.btn-stack-mobile` class applied only where a full-width stacked button
   actually makes sense (e.g. the crop form's Save/Cancel actions).

**Honesty note on verification:** I attempted to install a headless browser
in the sandbox this was built in (both a system Chromium package and
Puppeteer's bundled one) specifically to screenshot the responsive layout
and prove the fix - both downloads were blocked by the sandbox's network
allowlist. So, as before, what's verified here is code-level: clean
`node --check` and module loading across the backend, and a clean
`npm run build` with zero errors. I was not able to visually confirm the
mobile layout myself. Please test on an actual phone (or Chrome DevTools'
device toolbar) and point out anything specific that still looks wrong -
exact page + what's broken - so it can be fixed precisely rather than
guessed at again.

### Round 2

1. **Visibly stronger animations.** Dashboard charts now animate in on load
   (bars grow, lines draw, pie sweeps in via explicit Recharts
   `isAnimationActive`/`animationDuration` props) and reveal in a staggered
   sequence (`fade-in-up reveal-2/3/4` utility classes) after a short
   branded loading screen ("Bringing your farm data to life..." with a
   spinning tractor icon) so the farmer dashboard feels like it *arrives*
   rather than just appearing. New `.reveal-1`…`.reveal-5` and
   `.brand-loader`/`.skeleton` utility classes in `index.css` for reuse
   elsewhere.
2. **Admin can now see every farmer by default, not just pending ones.**
   The dashboard previously defaulted its farmer table to a "pending" status
   filter, which hid approved/active farmers unless you manually switched
   the dropdown. It now fetches the full farmer list unconditionally, shows
   a dedicated "All Farmers" table (defaulting to *All Statuses*) with a
   name/village/email search box, plus a separate "New Farmer Registrations
   Awaiting Verification" panel for the pending queue - so nothing is
   hidden behind a filter anymore, and "View Full Record" works from either
   list.
3. **Rejected/pending farmers now land on a dedicated status page after
   login**, instead of a generic inline error. The backend now returns a
   structured `code` (`ACCOUNT_REJECTED` / `ACCOUNT_PENDING`) plus the
   admin's rejection reason; `Login.jsx` reads that code and routes to
   `/registration-rejected` (shows the specific reason and lets them
   re-register) or `/registration-pending` (sets expectations while they
   wait) instead of just flashing an error banner.
4. **Deeper, more thorough responsive design.** Added a 1024px/800px/480px/
   360px breakpoint ladder (was 3 breakpoints, now 4, with real coverage for
   small phones), 44px minimum tap targets on all form controls, full-width
   buttons in card/form contexts on mobile (auto-width preserved inside
   tables/modals), and `prefers-reduced-motion` support.
5. **Full visual refresh.** New "Inter"/"Poppins" font pairing (Google
   Fonts), a richer, more saturated color system (forest green + teal +
   amber + coral + violet used across gradients instead of a flat green),
   a `.gradient-text` utility, three floating background blobs on auth
   screens (was two), deeper shadows, and refined badges/tables.

### Round 1

This revision adds five changes on top of the original build:

1. **Admin-gated profile edits.** Farmers can no longer change name, land
   size, family members, or location directly. `PUT /api/farmers/profile`
   now stages the request in `User.pendingProfileChanges` (status
   `pending`); nothing is applied until an admin approves it via
   `PUT /api/admin/profile-requests/:id/approve` (or rejects it with a
   reason). The Profile page shows a banner while a request is pending or
   was rejected, and the Admin Dashboard has a new "Pending Profile Change
   Requests" panel to review and act on them.
2. **Fixed the "opens login page" PDF/document bug.** The root cause: land
   proof / ID proof files were saved to the DB as an **absolute server disk
   path** (e.g. `/home/.../backend/uploads/xyz.png`), and the admin UI
   linked to it with a plain `<a href="/absolute/path">`. That has no
   Authorization header and doesn't match any React Router route, so it
   fell through to the SPA's catch-all `*` route, which redirects to
   `/login`. Fixed by (a) storing only the filename, (b) removing the
   public `/uploads` static route entirely (documents are sensitive), and
   (c) adding a protected `GET /api/admin/documents/:filename` endpoint
   that only an authenticated admin can call. The frontend now fetches the
   file as an authenticated blob and opens it in a new tab.
3. **Cascading location dropdowns on registration.** Free-text
   village/district/state inputs were replaced with a 4-level cascading
   `<select>` — State → District → Taluka → Village — backed by
   `frontend/src/data/locationData.js` (Maharashtra fully populated, plus a
   few neighbouring states as a starting point; extend the dataset as you
   onboard more regions). Much faster for a farmer typing on a phone, and
   it keeps location data clean and consistent for admins.
4. **Visual refresh.** New color palette (green/teal/amber gradient system
   instead of flat green), entrance animations (fade/slide/pop-in on cards,
   staggered stat cards, animated gradient blobs on the login/register
   screens), hover lift + glow effects on buttons and cards, and a glowing
   primary CTA button. All done in plain CSS (`index.css`) — no extra
   animation library, so it stays lightweight.
5. **"कृषी ज्ञान" (Krishi Gyan) learning page.** A new farmer-only page
   (`/krishi-gyan`) with an embedded video player (real, verified Marathi
   drip-irrigation tutorials), a switcher between them, short original
   farming tips in Marathi/Hindi (soil testing, crop rotation, drip
   irrigation, weather-based sowing), and a list of real, active Marathi/
   Hindi farming YouTube channels worth following.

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
