# ✅ Deployment Checklist - Estate Visitor Control

## 🎯 Your Application is Ready to Deploy!

I've prepared everything you need to deploy your Estate Visitor Control app to the web. Here's your step-by-step guide:

---

## 📦 What I've Set Up For You

✅ **Vercel configuration** (`vercel.json`) - Ensures Prisma builds correctly  
✅ **Deployment workflow** (`.agent/workflows/deploy.md`) - Detailed deployment steps  
✅ **Updated Prisma schema** - Now reads from environment variables  
✅ **Secrets generator** (`scripts/generate-secrets.js`) - Creates secure production keys  
✅ **Deployment guide** (`DEPLOYMENT_GUIDE.md`) - Quick reference  

---

## 🚀 Quick Start (Recommended: Vercel + Turso)

### Step 1: Create GitHub Repository

```bash
# Create a new repo on GitHub: https://github.com/new
# Name it: estate-visitor-control
# Then run:

git add .
git commit -m "Ready for deployment"
git remote add origin https://github.com/YOUR_USERNAME/estate-visitor-control.git
git push -u origin master
```

### Step 2: Set Up Turso Database (Free Cloud SQLite)

```bash
# Install Turso CLI
npm install -g @turso/cli

# Sign up and login
turso auth signup
turso auth login

# Create database
turso db create estate-visitor-control

# Get credentials (SAVE THESE!)
turso db show estate-visitor-control --url
turso db tokens create estate-visitor-control
```

### Step 3: Deploy to Vercel

1. **Go to**: https://vercel.com/new
2. **Sign in** with GitHub
3. **Import** your `estate-visitor-control` repository
4. **Add Environment Variables**:

```env
DATABASE_URL=libsql://[YOUR-TURSO-URL]
TURSO_AUTH_TOKEN=[YOUR-TURSO-TOKEN]
JWT_SECRET=[run: node scripts/generate-secrets.js]
JWT_REFRESH_SECRET=[run: node scripts/generate-secrets.js]
NEXT_PUBLIC_VAPID_PUBLIC_KEY=[from your .env or generate new]
VAPID_PRIVATE_KEY=[from your .env or generate new]
VAPID_SUBJECT=mailto:admin@yourestate.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=[your-gmail@gmail.com]
SMTP_PASS=[your-gmail-app-password]
SMTP_FROM="Estate Control <noreply@yourestate.com>"
NEXT_PUBLIC_APP_URL=https://[your-app].vercel.app
```

5. **Click Deploy** 🚀

### Step 4: Initialize Database

After deployment, run migrations:

```bash
# Set your DATABASE_URL to Turso in .env temporarily
DATABASE_URL="libsql://[your-db].turso.io"
TURSO_AUTH_TOKEN="[your-token]"

# Push schema
npx prisma db push

# Seed data (optional)
npm run db:seed
```

---

## 🔑 Generate Production Secrets

Run this to get secure secrets:

```bash
node scripts/generate-secrets.js
```

For VAPID keys (push notifications):

```bash
npx web-push generate-vapid-keys
```

---

## 📧 Email Setup (Gmail)

To send OTP emails, you need a Gmail App Password:

1. Go to: https://myaccount.google.com/apppasswords
2. Create a new app password for "Estate Control"
3. Use that password in `SMTP_PASS` environment variable

---

## 🌐 Alternative Deployment Options

### Option A: Netlify
- Similar to Vercel
- Sign up at: https://netlify.com
- Connect GitHub repo
- Add same environment variables

### Option B: Railway (with PostgreSQL)
- Sign up at: https://railway.app
- Includes PostgreSQL database
- Need to migrate from SQLite to PostgreSQL

### Option C: Render
- Sign up at: https://render.com
- Free tier available
- Includes PostgreSQL

---

## 🔍 Verify Deployment

After deployment, test these features:

- [ ] Homepage loads correctly
- [ ] Login with OTP works
- [ ] Database connections work
- [ ] Push notifications work (if configured)
- [ ] QR code generation works
- [ ] All API routes respond correctly

---

## 🆘 Troubleshooting

### Build Fails
- Check Vercel build logs
- Ensure all dependencies are in `package.json`
- Verify Prisma generates correctly

### Database Errors
- Verify `DATABASE_URL` format: `libsql://[db-name].turso.io`
- Check `TURSO_AUTH_TOKEN` is correct
- Run `npx prisma db push` to sync schema

### Email Not Sending
- Verify Gmail App Password is correct
- Check SMTP settings
- Ensure Gmail allows "Less secure apps" or use App Password

### Environment Variables
- All `NEXT_PUBLIC_*` vars must be set at build time
- Restart deployment after changing env vars
- Check for typos in variable names

---

## 📚 Documentation Links

- **Vercel Docs**: https://vercel.com/docs
- **Turso Docs**: https://docs.turso.tech/
- **Prisma Docs**: https://www.prisma.io/docs
- **Next.js Deployment**: https://nextjs.org/docs/deployment

---

## 🎉 You're Ready!

Your app is production-ready. Choose your preferred deployment method and follow the steps above.

**Need help?** Check the detailed workflow in `.agent/workflows/deploy.md`

---

**Estimated Time to Deploy**: 15-20 minutes  
**Cost**: $0 (using free tiers)
