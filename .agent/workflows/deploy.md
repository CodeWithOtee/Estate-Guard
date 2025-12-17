---
description: Deploy the Estate Visitor Control app to the web
---

# Deploy Estate Visitor Control to Vercel

This workflow will help you deploy your Estate Visitor Control application to the web using Vercel and Turso (cloud SQLite database).

## Prerequisites

1. A GitHub account (to push your code)
2. A Vercel account (free - sign up at https://vercel.com)
3. A Turso account (free - sign up at https://turso.tech)

## Step 1: Set up Turso Database

1. Install Turso CLI:
```bash
npm install -g @turso/cli
```

2. Sign up and authenticate:
```bash
turso auth signup
turso auth login
```

3. Create a new database:
```bash
turso db create estate-visitor-control
```

4. Get your database URL:
```bash
turso db show estate-visitor-control --url
```

5. Create an auth token:
```bash
turso db tokens create estate-visitor-control
```

**Save both the URL and token - you'll need them for Vercel environment variables.**

## Step 2: Update Prisma Schema for Turso

The schema needs to be updated to use libsql (Turso's driver). This has already been configured in your dependencies.

## Step 3: Initialize Git Repository (if not already done)

```bash
git init
git add .
git commit -m "Initial commit - Estate Visitor Control"
```

## Step 4: Push to GitHub

1. Create a new repository on GitHub (https://github.com/new)
2. Name it `estate-visitor-control`
3. Don't initialize with README (you already have code)
4. Run these commands:

```bash
git remote add origin https://github.com/YOUR_USERNAME/estate-visitor-control.git
git branch -M main
git push -u origin main
```

## Step 5: Deploy to Vercel

1. Go to https://vercel.com and sign in
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure the project:
   - **Framework Preset**: Next.js
   - **Root Directory**: ./
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)

5. **Add Environment Variables** (click "Environment Variables"):
   ```
   DATABASE_URL=libsql://[YOUR-TURSO-URL]
   TURSO_AUTH_TOKEN=[YOUR-TURSO-TOKEN]
   JWT_SECRET=[generate a strong random string]
   JWT_REFRESH_SECRET=[generate another strong random string]
   NEXT_PUBLIC_VAPID_PUBLIC_KEY=[your VAPID public key]
   VAPID_PRIVATE_KEY=[your VAPID private key]
   VAPID_SUBJECT=mailto:admin@yourestate.com
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=[your email]
   SMTP_PASS=[your email app password]
   SMTP_FROM="Estate Control <noreply@yourestate.com>"
   NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
   ```

6. Click "Deploy"

## Step 6: Run Database Migrations

After deployment, you need to push your schema to Turso:

```bash
npx prisma db push
```

## Step 7: Seed the Database (Optional)

If you want to seed with initial data:

```bash
npm run db:seed
```

## Step 8: Access Your App

Your app will be available at: `https://your-project-name.vercel.app`

Vercel will provide you with the URL after deployment completes.

## Updating Your App

Whenever you push changes to GitHub, Vercel will automatically redeploy:

```bash
git add .
git commit -m "Your changes"
git push
```

## Troubleshooting

- **Build fails**: Check the Vercel build logs for errors
- **Database connection issues**: Verify your DATABASE_URL and TURSO_AUTH_TOKEN
- **Environment variables**: Make sure all required env vars are set in Vercel dashboard
- **VAPID keys**: Generate new ones if needed using `npx web-push generate-vapid-keys`

## Alternative: Quick Deploy (Without Database Setup)

If you want to deploy quickly for testing without database:

1. Comment out database-dependent features temporarily
2. Deploy to Vercel
3. Set up Turso later and update environment variables
