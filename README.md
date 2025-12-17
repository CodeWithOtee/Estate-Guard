# Estate Visitor Control by Toyosi

A secure, production-ready visitor approval & logging web application for estates where guards manually open/close gates. The system handles approvals, QR/PIN passes, plate lookup, and auditable logs.

## 🎨 Brand & Design

- **Primary Color**: Green `#1BAA59` (alt: `#2E7D32`)
- **Base**: White `#FFFFFF`
- **Neutrals**: `#F5F7F6` (bg), `#E8ECEA` (borders), `#2B2F2D` (titles), `#6C7A73` (muted)
- **Semantic**: Success `#22C55E`, Warning `#F59E0B`, Danger `#EF4444`, Info `#0EA5E9`
- **Typography**: Inter font family
- **Border Radius**: 8px
- **WCAG AA** contrast compliance

## 🚀 Features

### Roles
- **Resident**: Approve visitors, create passes, manage vehicle whitelist
- **Guard**: Scan QR/PIN, manual lookup, plate check, log incidents
- **Admin**: Manage residents, guards, homes, view reports, audit logs

### Core Functionality
1. **Visitor Passes**: QR code + 6-digit PIN, shareable via WhatsApp/SMS
2. **Vehicle Whitelist**: Plate-based access control
3. **Manual Gate Operation**: No automation - guards control gates manually
4. **Offline Support**: PWA with offline event queuing and sync
5. **Audit Trail**: Immutable logs of all actions
6. **Reports**: CSV/PDF exports with date range filtering

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 14+
- **Docker** (optional, for containerized setup)

## 🛠️ Installation

### 1. Clone and Install Dependencies

```bash
cd estate-visitor-control
npm install
```

### 2. Environment Setup

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET` and `JWT_REFRESH_SECRET`: Strong random secrets
- Email, SMS, Storage, and Push notification credentials (optional for MVP)

### 3. Database Setup

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (for development)
npm run db:push

# OR run migrations (for production)
npm run db:migrate

# Seed database with sample data
npm run db:seed
```

The seed script creates:
- 1 Estate (Lagos Estate)
- 12 Homes (H01-H12)
- 1 Admin, 3 Guards, 10 Residents
- 10 Vehicles
- 15 Passes (mix of active/expired/revoked)
- 14 days of event history
- 5 Incidents

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🔐 Default Login Credentials

After seeding, you can log in with:

- **Admin**: `admin@lagosestate.com`
- **Guard**: `emeka.guard@lagosestate.com`
- **Resident**: `adebayo.williams@example.com`

Authentication uses **passwordless OTP** (email/phone). In development, OTP codes are logged to the console.

## 📁 Project Structure

```
estate-visitor-control/
├── app/                      # Next.js App Router
│   ├── (resident)/          # Resident pages
│   ├── (guard)/             # Guard pages
│   ├── (admin)/             # Admin pages
│   ├── api/                 # API routes
│   ├── globals.css          # Global styles
│   └── layout.tsx           # Root layout
├── components/              # React components
│   └── ui/                  # Reusable UI components
├── lib/                     # Utilities
│   ├── auth.ts             # JWT & OTP utilities
│   ├── prisma.ts           # Prisma client singleton
│   ├── qr.ts               # QR code generation
│   ├── utils.ts            # Helper functions
│   └── middleware.ts       # Auth middleware
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Seed script
├── public/                  # Static assets
├── .env.example            # Environment template
└── package.json
```

## 🗄️ Database Schema

### Key Models

- **Estate**: Estate configuration
- **Home**: Individual houses (H01-H12)
- **User**: Residents, Guards, Admins
- **Vehicle**: Whitelisted vehicles
- **Pass**: Visitor/vehicle passes with QR + PIN
- **Event**: Entry/exit/deny events
- **Incident**: Security incidents
- **AuditLog**: Immutable action logs

## 🔧 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

# Database
npm run db:generate  # Generate Prisma Client
npm run db:push      # Push schema to DB (dev)
npm run db:migrate   # Run migrations (prod)
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
```

## 🧪 Testing

```bash
# Unit tests (coming soon)
npm run test

# E2E tests with Playwright (coming soon)
npm run test:e2e
```

## 📱 PWA & Offline Support

The app is a **fully offline-capable** Progressive Web App (PWA) with:

### ✅ Offline Features
- **Service Worker**: Intelligent caching with network-first strategy
- **IndexedDB Queue**: Failed requests automatically queued and retried
- **Background Sync**: Syncs data when connection restored (even if app closed)
- **Cache Management**: Automatic versioning and cleanup
- **Offline Page**: Friendly fallback when content unavailable
- **Install Prompt**: Add to home screen on mobile devices

### 📊 What Works Offline
- View cached visitor passes and history
- Create new passes (synced when online)
- Scan QR codes
- Log entries/exits (queued for sync)
- Full UI navigation

See [OFFLINE_MODE.md](./OFFLINE_MODE.md) for detailed documentation.

## 🔒 Security Features

- **RBAC**: Role-based access control (Resident/Guard/Admin)
- **Estate Scoping**: All queries scoped to estate
- **JWT**: Short-lived access tokens + httpOnly refresh tokens
- **OTP**: Passwordless authentication
- **Rate Limiting**: Protection against abuse
- **Audit Logs**: Immutable action tracking
- **PII Minimization**: Data retention policies

## 📊 Reports & Analytics

Admins can export:
- Entry/exit logs (CSV/PDF)
- Visitor statistics
- Peak hours analysis
- Incident reports

## 🐳 Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# Run migrations
docker-compose exec app npm run db:migrate

# Seed database
docker-compose exec app npm run db:seed
```

## 🌐 Web Deployment

Deploy your app to the cloud in minutes! We support multiple platforms:

### Quick Deploy to Vercel (Recommended)

1. **Read the deployment guide**: See [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)
2. **Set up Turso database** (free cloud SQLite): https://turso.tech
3. **Deploy to Vercel**: https://vercel.com/new
4. **Configure environment variables** and deploy!

**Estimated time**: 15-20 minutes | **Cost**: $0 (free tier)

### Other Options
- **Netlify**: Similar to Vercel, great alternative
- **Railway**: Includes PostgreSQL database
- **Render**: Free tier with PostgreSQL

📚 **Detailed Instructions**: 
- [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) - Complete step-by-step guide
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - Quick reference
- `.agent/workflows/deploy.md` - Detailed workflow


## 🛣️ Roadmap

### Week 1 ✅
- [x] Auth, RBAC, DB schema
- [x] Resident Create Pass + QR/PIN

### Week 2 (In Progress)
- [ ] Guard Scan/Manual/Plate + Enter/Exit events
- [ ] Offline queue basics

### Week 3
- [ ] Admin area + reports export
- [ ] Audit log
- [ ] Retention job

### Week 4
- [ ] Polish UI (green/white)
- [ ] PWA install
- [ ] Tests
- [ ] Demo script

## 📝 API Documentation

### Authentication

```
POST /api/auth/otp/request
POST /api/auth/otp/verify
```

### Residents

```
GET    /api/passes
POST   /api/passes
PATCH  /api/passes/:id
GET    /api/history
POST   /api/vehicles
```

### Guards

```
POST /api/scan/qr
POST /api/scan/pin
POST /api/plate/check
POST /api/events/enter
POST /api/events/exit
POST /api/incidents
```

### Admin

```
GET  /api/admin/residents
POST /api/admin/residents
GET  /api/admin/reports
GET  /api/admin/audit
```

## 🤝 Contributing

This is a production project. For contributions:
1. Fork the repository
2. Create a feature branch
3. Write tests
4. Submit a pull request

## 📄 License

Proprietary - Estate Visitor Control by Toyosi

## 🆘 Support

For issues or questions, contact: admin@lagosestate.com

---

**Built with**: Next.js 16, TypeScript, Tailwind CSS, Prisma, PostgreSQL
