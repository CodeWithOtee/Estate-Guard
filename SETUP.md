# Estate Visitor Control - Setup Guide

## Prerequisites

1. **Node.js** (v18 or higher)
2. **PostgreSQL** (v14 or higher)
3. **npm** or **yarn**

## Database Setup

### 1. Install PostgreSQL

If you don't have PostgreSQL installed:
- **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- **macOS**: `brew install postgresql@14`
- **Linux**: `sudo apt-get install postgresql-14`

### 2. Create Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE estate_visitor_control;

# Exit
\q
```

### 3. Configure Environment Variables

The `.env` file has been created with default values. Update it with your actual database credentials:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/estate_visitor_control?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-this"
```

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Generate Prisma Client

```bash
npm run db:generate
```

### 3. Push Database Schema

```bash
npm run db:push
```

Or for production with migrations:

```bash
npm run db:migrate
```

### 4. Seed Database with Sample Data

```bash
npm run db:seed
```

This will create:
- 1 Estate (Lagos Estate)
- 12 Homes (H01-H12)
- 1 Admin user
- 3 Guard users
- 10 Resident users
- Sample passes, events, and incidents

## Default Login Credentials

After seeding, you can login with:

### Admin
- **Email**: `admin@estate.com`
- **OTP**: Check console output after requesting OTP

### Guard
- **Email**: `guard1@estate.com`, `guard2@estate.com`, or `guard3@estate.com`
- **OTP**: Check console output

### Resident
- **Email**: `resident1@estate.com` through `resident10@estate.com`
- **OTP**: Check console output

## Running the Application

### Development Mode

```bash
npm run dev
```

Visit `http://localhost:3000`

### Production Build

```bash
npm run build
npm start
```

## Testing the Application

### 1. Login as Resident
- Go to `http://localhost:3000`
- Enter email: `resident1@estate.com`
- Request OTP (check terminal for code)
- Enter OTP to login
- Create a visitor pass
- Note the 6-digit PIN

### 2. Login as Guard
- Logout and login with `guard1@estate.com`
- Go to Scan page
- Enter the 6-digit PIN from the pass
- Verify it shows "Access Granted"
- Click "Mark Enter" to log entry

### 3. Login as Admin
- Logout and login with `admin@estate.com`
- View reports and resident lists

## Troubleshooting

### Prisma Client Not Generated

If you see `Module '@prisma/client' has no exported member 'PrismaClient'`:

1. Ensure PostgreSQL is running
2. Verify DATABASE_URL in `.env` is correct
3. Run: `npx prisma generate`
4. If still failing, try: `rm -rf node_modules/.prisma && npm run db:generate`

### Database Connection Error

- Check PostgreSQL is running: `pg_isready`
- Verify credentials in `.env`
- Ensure database exists: `psql -U postgres -l`

### Build Errors

- Clear Next.js cache: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Regenerate Prisma: `npm run db:generate`

## Next Steps

1. **Setup Email/SMS**: Configure email server in `.env` for OTP delivery
2. **Add Push Notifications**: Implement Web Push or FCM
3. **Implement PWA**: Add service worker for offline support
4. **Add QR Scanner**: Integrate camera-based QR scanning
5. **Deploy**: Use Docker Compose or deploy to Vercel/Railway

## Project Structure

```
estate-visitor-control/
├── app/
│   ├── (resident)/          # Resident pages
│   ├── (guard)/             # Guard pages
│   ├── api/                 # API routes
│   └── page.tsx             # Login page
├── components/ui/           # Reusable UI components
├── lib/                     # Utilities and helpers
├── prisma/                  # Database schema and seed
└── public/                  # Static assets
```

## Support

For issues or questions, refer to:
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
