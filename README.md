# AgriFarm — Farmer-Worker-Buyer Marketplace

A full-stack agricultural marketplace connecting farmers, workers, and crop buyers with AI-powered intelligence.

## Features

- **Three-Sided Marketplace**: Farmers list crops, workers find employment, buyers purchase produce
- **KisanAI Copilot**: AI-powered chat assistant for market data, weather advisories, and price analysis
- **Real-Time Market Data**: Live APMC prices, commodity trends, and mandi analytics
- **Escrow Protection**: Secure transactions with escrow-protected payments
- **Field Telemetry**: Soil moisture, temperature, UV index monitoring
- **Fair Wage System**: KisanAI-verified fair wages for agricultural workers
- **Role-Based Accounts**: Farmers, workers, and buyers create accounts and sign in with phone and password
- **Dark Theme UI**: Material Design 3 inspired dark theme with emerald accent colors

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript 5, Tailwind CSS 4
- **Backend**: Next.js API routes plus an optional Express 5/Mongoose service in `backend/`
- **Data Layer**: JSON file-based persistence for Next.js routes; MongoDB for the Express service
- **Authentication**: Scrypt password hashes and signed, HTTP-only session cookies
- **Styling**: CSS Variables, Tailwind CSS, Custom animations

## Project Structure

```
agrifarm/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/route.ts      # Registration, login, session, logout
│   │   │   ├── crops/route.ts     # Crop management endpoints
│   │   │   ├── offers/route.ts    # Purchase offer endpoints
│   │   │   └── work/route.ts      # Work request endpoints
│   │   ├── auth/page.tsx          # Login/Signup page
│   │   ├── farmer/page.tsx        # Farmer dashboard
│   │   ├── worker/page.tsx        # Worker dashboard
│   │   ├── buyer/page.tsx         # Buyer marketplace
│   │   ├── buyer-trader/page.tsx  # Trader workspace
│   │   ├── kisanai/page.tsx       # KisanAI Copilot
│   │   ├── layout.tsx             # Root layout
│   │   └── page.tsx               # Home page
│   ├── components/
│   │   ├── Header.tsx             # Navigation header
│   │   ├── Footer.tsx             # Site footer
│   │   ├── Layout.tsx             # Main layout wrapper
│   │   ├── Toast.tsx              # Toast notification system
│   │   └── KisanAIPill.tsx        # Floating KisanAI chat button
│   ├── lib/
│   │   └── data.ts                # Data persistence layer
│   ├── hooks/
│   │   ├── useApi.ts              # API hook with loading/error states
│   │   └── useForm.ts             # Form state management
│   ├── types/
│   │   ├── index.ts               # Core type definitions
│   │   └── toast.ts               # Toast type definitions
│   └── globals.css                # Global styles & theme variables
├── data/                          # JSON data store
├── public/                        # Static assets
├── .env.example                   # Environment variables template
├── next.config.ts                 # Next.js configuration
├── tsconfig.json                  # TypeScript configuration
├── tailwind.config.ts             # Tailwind CSS configuration
└── package.json                   # Project dependencies
```

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

4. **Build for production**:
   ```bash
   npm run build
   npm start
   ```

### Optional Express/MongoDB backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Set `MONGODB_URI` and a `SESSION_SECRET` of at least 32 characters in `backend/.env`.
Keep `.env` files local; do not commit database credentials or session secrets.

## API Endpoints

### Authentication
- `POST /api/auth` — Register (`{ action: "register", name, phone, password, role }`), sign in (`{ action: "login", phone, password, role }`), or sign out (`{ action: "logout" }`)
- `GET /api/auth` — Read the signed-in account from its HTTP-only session cookie

### Crops
- `GET /api/crops?type=crops` — Get all crops
- `GET /api/crops?type=listings` — Get active crop listings
- `GET /api/crops?farmerId=` — Get crops by farmer
- `POST /api/crops` — Create crop listing (`{ name, grade, quantity, price }`)

### Offers
- `GET /api/offers?listingId=` — Get offers for a listing
- `POST /api/offers` — Create purchase offer (`{ buyer_id, listing_id, crop, quantity, price }`)
- `PATCH /api/offers` — Update offer status (`{ offerId, status }`)

### Work
- `GET /api/work?role=&lat=&lng=` — Find nearby work requests
- `GET /api/work?farmerId=` — Get work requests by farmer
- `POST /api/work` — Create work request (`{ farmer_id, title, location, lat, lng, pay, duration }`)

## Environment Variables

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
JWT_SECRET=your-super-secret-jwt-key-change-me-in-production
JWT_EXPIRY=7d
SESSION_SECRET=replace-with-a-long-random-secret-before-production
DATABASE_URL=./data/khetconnect.json
API_BASE_URL=http://localhost:3000/api
```

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Landing page with marketplace overview |
| Auth | `/auth` | Role selection, account registration, and password sign-in |
| Farmer | `/farmer` | Farmer dashboard with crop management, crew, telemetry |
| Worker | `/worker` | Worker dashboard with job alerts, schedule, fair wages |
| Buyer | `/buyer` | Buyer marketplace with commodities, direct sourcing, orders |
| Trader | `/buyer-trader` | Trading workspace with market activity, contracts |
| KisanAI | `/kisanai` | AI copilot chat with market intelligence |

## Key Features Implemented

- ✅ Role-based password authentication with signed sessions
- ✅ Real-time crop listing management
- ✅ Work request system with location-based filtering
- ✅ Purchase offers with status management
- ✅ AI-powered chat assistant (KisanAI Copilot)
- ✅ Toast notification system
- ✅ Responsive dark theme UI
- ✅ Form validation and error handling
- ✅ Loading states on all API calls
- ✅ Persistent JSON data storage
- ✅ Type-safe TypeScript throughout

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

## License

MIT
