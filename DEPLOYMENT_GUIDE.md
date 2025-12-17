# 🚀 Quick Deployment Guide

## You have 3 deployment options:

### ⭐ Option 1: Vercel (Recommended - Easiest)
**Best for:** Quick deployment, automatic CI/CD, free tier
**Time:** ~10 minutes

1. **Sign up for Vercel**: https://vercel.com (use your GitHub account)
2. **Sign up for Turso** (free SQLite database): https://turso.tech
3. **Follow the deployment workflow**: See `.agent/workflows/deploy.md`

### 🔷 Option 2: Netlify
**Best for:** Alternative to Vercel, also has free tier
**Time:** ~15 minutes

Similar to Vercel, but you'll need to:
1. Sign up at https://netlify.com
2. Connect your GitHub repo
3. Set up Turso database (same as Vercel)
4. Configure environment variables

### 🟢 Option 3: Railway/Render
**Best for:** Apps that need PostgreSQL instead of SQLite
**Time:** ~20 minutes

1. Sign up at https://railway.app or https://render.com
2. They provide PostgreSQL database included
3. You'll need to migrate from SQLite to PostgreSQL

---

## 📋 Pre-Deployment Checklist

Before deploying, make sure you have:

- [ ] Git repository initialized ✅ (You have this!)
- [ ] All sensitive data in `.env` (not committed to git)
- [ ] `.gitignore` properly configured ✅ (You have this!)
- [ ] Production environment variables ready
- [ ] Database provider chosen (Turso recommended)
- [ ] Email SMTP credentials (for OTP sending)
- [ ] VAPID keys for push notifications

---

## 🎯 Recommended: Deploy to Vercel + Turso

This is the **fastest and easiest** option. Here's what you need to do:

### Step 1: Install Turso CLI
```bash
npm install -g @turso/cli
```

### Step 2: Create Turso Database
```bash
turso auth signup
turso auth login
turso db create estate-visitor-control
turso db show estate-visitor-control --url
turso db tokens create estate-visitor-control
```

Save the URL and token!

### Step 3: Update Prisma for Production
Your Prisma schema needs to use the Turso URL in production. Update your `.env`:
```
DATABASE_URL="libsql://[your-db-name].turso.io"
TURSO_AUTH_TOKEN="[your-token]"
```

### Step 4: Push to GitHub
```bash
git add .
git commit -m "Ready for deployment"
git push origin master
```

### Step 5: Deploy on Vercel
1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Add all environment variables from `.env.example`
4. Click Deploy!

---

## 🔧 Environment Variables for Production

When deploying, set these in your hosting platform:

```env
DATABASE_URL=libsql://[your-turso-db].turso.io
TURSO_AUTH_TOKEN=[your-turso-token]
JWT_SECRET=[generate-random-string-32-chars]
JWT_REFRESH_SECRET=[generate-random-string-32-chars]
NEXT_PUBLIC_VAPID_PUBLIC_KEY=[your-vapid-public-key]
VAPID_PRIVATE_KEY=[your-vapid-private-key]
VAPID_SUBJECT=mailto:admin@yourdomain.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=[your-gmail]
SMTP_PASS=[your-gmail-app-password]
SMTP_FROM="Estate Control <noreply@yourdomain.com>"
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

---

## 🆘 Need Help?

- **Turso Docs**: https://docs.turso.tech/
- **Vercel Docs**: https://vercel.com/docs
- **Detailed Workflow**: See `.agent/workflows/deploy.md`

---

**Ready to deploy? Let me know which option you prefer!**
