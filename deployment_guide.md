# Vivaan Boutiques - Admin & Deployment Guide

This document explains how to deploy your website, link your custom domain, configure Google Sign-In for the Admin Panel, and manage your products.

---

## 1. How to get your Google Client ID (100% Free)

To secure your Admin Panel so only your Google Account (e.g., `vivaanboutiques@gmail.com`) can access it, you need to generate a Client ID from Google:

### Step 1: Create a Google Cloud Project
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Log in with your Google account.
3. Click the project dropdown at the top left and select **New Project**.
4. Name your project (e.g., `vivaan-boutiques-admin`) and click **Create**.

### Step 2: Configure the OAuth Consent Screen
1. In the left navigation menu, search for or click on **APIs & Services** > **OAuth consent screen**.
2. Select **External** and click **Create**.
3. Fill in the required fields:
   - **App name**: `Vivaan Boutiques Admin`
   - **User support email**: select your email.
   - **Developer contact information**: enter your email.
4. Click **Save and Continue** through the remaining screens (you don't need to add Scopes or Test Users) and return to the dashboard.

### Step 3: Create credentials (Client ID)
1. In the left menu, click **Credentials**.
2. Click **+ Create Credentials** at the top and select **OAuth client ID**.
3. Under **Application type**, choose **Web application**.
4. Name it (e.g., `Vivaan Boutiques Web`).
5. Under **Authorized JavaScript origins**, click **+ ADD URI** and add these two URLs:
   - `http://localhost:8000` (for testing on your computer)
   - `https://vivaanboutiques.com` (your live custom domain)
   - *Note: If you have a temporary vercel link (e.g. `vivaan-boutiques.vercel.app`), add that too.*
6. Click **Create**.
7. Copy the **Client ID** displayed (it looks like `xxxxxxxx.apps.googleusercontent.com`).

### Step 4: Insert Client ID in your Code
1. Open the file [app.js](file:///Users/arasan/Desktop/vivaanboutiques/Code/app.js).
2. At the very top, locate the line:
   ```javascript
   const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";
   ```
3. Replace the placeholder string with your actual copied Client ID.
4. (Optional) In the list right below it (`AUTHORIZED_ADMINS`), add any additional Google email addresses you want to authorize to access the Admin Panel.

---

## 2. Deploying to Vercel (Recommended & Easiest)

Vercel is a free, fast hosting provider that automatically redeploys your website whenever you push updates to GitHub.

### Step 1: Upload your Code to GitHub
1. Create a repository on GitHub (e.g., name it `vivaan-boutiques`).
2. Upload the files inside this directory (`index.html`, `style.css`, `app.js`, `products.json`) to your repository.

### Step 2: Connect to Vercel
1. Go to [Vercel](https://vercel.com/) and sign in with your GitHub account.
2. Click **Add New** > **Project**.
3. Import your `vivaan-boutiques` repository.
4. Click **Deploy**. Vercel will deploy your website in less than a minute!

### Step 3: Link your Custom Domain
1. In your Vercel project dashboard, go to **Settings** > **Domains**.
2. Type in your domain name (e.g., `vivaanboutiques.com`) and click **Add**.
3. Vercel will show you the DNS settings (usually an `A` record pointing to Vercel's IP address, or a `CNAME` for the `www` version).
4. Log into your domain registrar (GoDaddy, Namecheap, etc.) and update your DNS records with those values.

---

## 3. Managing Products (Add & Delete)

The Admin panel lets you add/delete products in seconds. Since the frontend is static, here is how to make updates permanent on the live site:

1. Open your website and click the **Admin Panel** link in the top menu.
2. Click the **Google Sign-In** button and sign in with your authorized email.
3. **To Add a Product:**
   - Enter the name, price, description, tags, and select sizes.
   - Click the **Image box** to upload a photo from your computer, or paste a web URL.
   - Click **Add Product to Inventory**. It will immediately appear in your store catalog.
4. **To Delete a Product:**
   - Look at the "Current Store Inventory" table.
   - Click the **Trash Can icon** next to the item you wish to delete and confirm.
5. **Updating the Live Site:**
   - After adding or deleting products, click the **Export Catalog** button in the top right. This downloads an updated `products.json` file.
   - Simply upload this new `products.json` file to your GitHub repository.
   - Vercel will automatically update the live site for all visitors worldwide in 30 seconds!
