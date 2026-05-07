# FitNtransform — Railway Deployment Guide

## What You Need

- A **GitHub** account (free)
- A **Railway** account (free tier available)
- Your domain from GoDaddy (optional — Railway gives you a free URL)

---

## Step 1: Upload to GitHub (2 minutes)

1. Go to **github.com** and sign in
2. Click the **+** button (top right) → **New repository**
3. Name it `fitntransform-website`
4. Leave it as **Public**
5. Click **Create repository**
6. On the next page, look for **"uploading an existing file"** link and click it
7. Click **"choose your files"** and select ALL files from this folder (drag all files at once)
8. Click **Commit changes**

✅ Your code is now on GitHub.

---

## Step 2: Connect Railway to GitHub (2 minutes)

1. Go to **railway.app** and sign in with your **GitHub** account
2. Click **"New Project"**
3. Click **"Deploy from GitHub repo"**
4. Find and select `fitntransform-website`
5. Click **"Deploy"**

Railway will automatically build and deploy your website.

---

## Step 3: Add MySQL Database (1 minute)

1. In your Railway project, click **"New"** → **"Database"** → **"Add MySQL"**
2. Wait 10 seconds for the database to be created
3. Railway will automatically add the `DATABASE_URL` to your environment variables

✅ Database is connected automatically!

---

## Step 4: Seed the Database (30 seconds)

1. In Railway, click on your **app service** (the web service)
2. Click the **"Shell"** tab
3. Type this command and press Enter:

```
npx tsx db/seed.ts
```

You should see: "Seeded 6 packages."

✅ Your service packages are now in the database!

---

## Step 5: Add Your GoDaddy Domain (optional, 2 minutes)

1. In Railway → your project → **Settings** → **Domains**
2. Click **"Generate Domain"** to get a free Railway URL first (test that everything works)
3. Then click **"Custom Domain"** and enter your GoDaddy domain (e.g., `fitntransform.com`)
4. Railway will show you DNS records (A record + CNAME)
5. Log into **GoDaddy** → **My Products** → **DNS**
6. Add the A record and CNAME that Railway gave you
7. Wait 5-15 minutes for DNS to update

✅ Your website is live on your domain!

---

## Step 6: Verify Everything Works

Visit your Railway URL or custom domain and check:

| Page | What to Check |
|---|---|
| Home (`/`) | All sections load, services show prices |
| Login (`/login`) | You can sign in |
| Dashboard (`/dashboard`) | Shows after login — packages, session credits, booking form |
| Admin (`/admin`) | Only visible to you (first logged-in user = admin) |

---

## How to Update Later

When you want to make changes:

1. Edit the files on GitHub (or locally and push)
2. Railway automatically rebuilds and redeploys in ~1 minute
3. Your site updates automatically!

---

## Features You Get

| Feature | Description |
|---|---|
| **Client Dashboard** | Clients see session credits, book sessions, view history |
| **Admin Panel** | You see all clients, bookings, revenue, notifications |
| **Purchase System** | One-click purchase, session credits auto-added |
| **Booking System** | Date/time picker, sessions auto-deducted from credits |
| **Notifications** | Real-time alerts when clients buy or book |
| **Session Tracking** | Visual progress bars, cancel restores sessions |
| **Auth System** | OAuth login, automatic user creation |

---

## Troubleshooting

**"Server Error" on page load:**
→ Check the Railway **Logs** tab for errors. Most likely the database isn't connected yet. Make sure MySQL was added.

**"Seeded 0 packages":**
→ Run `npx tsx db/seed.ts` again in the Railway shell.

**404 on admin/dashboard pages:**
→ Make sure you are logged in. These pages require authentication.

**DNS not working:**
→ Wait longer (up to 24 hours for DNS propagation). Test with the Railway URL first.
