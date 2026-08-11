# NegoLinks Mining & Mineral Resources ERP — Setup Guide

Live at **https://mining.negolinks.com** · Stack: Supabase → Git → Vercel → Cloudflare

---

## PART A — Updating your existing live site (do this)

You already have this project on Git, Supabase, Vercel and Cloudflare. So you are **not** setting anything up again — you are just replacing the files in your repo and letting Vercel rebuild. Follow these steps exactly.

### Step 1 — Unzip the new version somewhere separate

Unzip `negolinks-mining-erp.zip` into a folder like `Downloads/mining-erp-new`. **Do not unzip it on top of your repo yet.**

### Step 2 — Open your existing project folder

Open a terminal (Command Prompt, PowerShell, or Terminal) and go into the folder where your repo already lives:

```bash
cd path/to/your/mining-erp
```

Make sure you are on the main branch and fully up to date:

```bash
git checkout main
git pull
```

### Step 3 — Make a safety branch (so nothing is ever lost)

```bash
git checkout -b branding-update
```

If anything goes wrong you can always run `git checkout main` and your live site is untouched.

### Step 4 — Copy the new files over the old ones

Copy these from the unzipped folder into your repo folder, replacing what's there:

```
src/            (whole folder — replace it)
public/         (whole folder — contains the real logo + favicon)
index.html
tailwind.config.js
package.json
README.md
SETUP_GUIDE.md
supabase/schema.sql
```

**Do NOT copy or delete:** your `.env` file, your `.git` folder, or `node_modules`. Your `.env` keeps your Supabase keys and must stay exactly as it is.

Windows tip: select the files in the new folder → Copy → paste into your repo folder → choose **Replace the files in the destination**.

Mac/Linux one-liner (run from inside your repo folder, adjust the path):

```bash
cp -r ~/Downloads/mining-erp-new/{src,public,index.html,tailwind.config.js,package.json,README.md,SETUP_GUIDE.md,supabase} .
```

### Step 5 — Test it on your own computer first

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). You should see the splash screen with the real gold NegoLinks logo, then the dark amber mining login page. Sign in with `superadmin@negolinks.com` / `demo1234` and load a demo scenario to check the dashboards.

Press `Ctrl + C` in the terminal to stop the preview when done.

### Step 6 — Check the build passes before pushing

```bash
npm run build
```

If it ends with `✓ built in ...`, you are good. If it shows errors, stop here — do not push.

### Step 7 — Commit the changes to Git

```bash
git add .
git commit -m "Apply official NegoLinks branding: real logo, dark base, Mineral Amber accent"
```

`git add .` stages everything you changed. The commit message is just a note to yourself.

### Step 8 — Push the branch to GitHub

```bash
git push -u origin branding-update
```

Vercel automatically builds this branch and gives you a **preview URL** (visible in your Vercel dashboard under Deployments). Open that preview link and confirm everything looks right on both desktop and phone.

### Step 9 — Merge into main to go live

Once the preview looks good:

```bash
git checkout main
git merge branding-update
git push
```

Vercel sees the push to `main` and redeploys **https://mining.negolinks.com** automatically. It usually takes 1–2 minutes.

### Step 10 — Hard-refresh so you see the new version

Your browser caches the old files. Force it to reload:
- Windows: `Ctrl + Shift + R`
- Mac: `Cmd + Shift + R`
- Phone: close the tab completely and reopen the site

### Step 11 — Clear the Cloudflare cache (if the old design still shows)

Cloudflare dashboard → select `negolinks.com` → **Caching** → **Configuration** → **Purge Everything** → confirm. Wait about 30 seconds, then reload the site.

### Step 12 — Tidy up

```bash
git branch -d branding-update
git push origin --delete branding-update
```

---

### If something goes wrong

| Problem | Fix |
|---|---|
| Site shows an error after deploy | In Vercel → Deployments → click the previous working deployment → **Promote to Production**. Your site is instantly back. |
| Local `npm run dev` fails | Delete the `node_modules` folder and `package-lock.json`, then run `npm install` again. |
| Logo not showing | Confirm `public/negolinks-logo.png` and `src/assets/negolinks-logo.png` both exist in your repo. |
| Login works locally but not live | Check Vercel → Settings → Environment Variables still has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. |
| Old design still showing | Repeat Step 10 and Step 11 — it's almost always cache. |

### Database note

`supabase/schema.sql` is unchanged in structure for this update except the AI default provider value. **You do not need to re-run it.** If you want the new default recorded, run this single line in the Supabase SQL Editor:

```sql
update ai_settings set active_provider = 'groq' where active_provider = 'grok';
```

---

## PART B — Fresh installation (only if deploying to a new environment)

<details>
<summary>Click to expand — for setting this ERP up somewhere new</summary>

### Supabase
1. https://supabase.com → **New project**. Name it `negolinks-mining`, set a strong database password, pick the closest region.
2. **SQL Editor** → paste all of `supabase/schema.sql` → **Run**. This creates the multi-company tables, audit log, AI settings and Row Level Security policies.
3. **Project Settings → API** → copy the **Project URL** and the **anon public key**.
4. Copy `.env.example` to `.env` and paste both values in.
5. **Authentication → Users → Add user** to create your first real account, then add a matching row in `profiles` with `role = 'super_admin'`.

### Git
```bash
git init
git add .
git commit -m "NegoLinks Mining ERP"
git remote add origin https://github.com/YOUR-ACCOUNT/mining-erp.git
git push -u origin main
```

### Vercel
1. https://vercel.com → **Add New → Project** → import the repository.
2. Framework preset **Vite** (auto-detected); build `npm run build`, output `dist`.
3. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. **Deploy**, then **Settings → Domains** → add `mining.negolinks.com`.

### Cloudflare
DNS → Add record → **CNAME**, name `mining`, target `cname.vercel-dns.com`, proxy status **DNS only** (grey cloud).

</details>

---

## First-run configuration

1. **Organization Settings** — set your organization name, registration, currency, timezone, tax and upload your logo. After sign-in the app shows *your* branding; NegoLinks stays in the footer.
2. **AI Assistance** — Groq Cloud is preselected as the suite default. Get a key at https://console.groq.com (keys start with `gsk_`). You can switch to xAI Grok, OpenAI, Gemini, Claude, DeepSeek, OpenRouter, Ollama, Azure OpenAI, AWS Bedrock or any OpenAI-compatible endpoint. Users never see which provider is active.
3. **Demo Data Management** (Super Admin only) — pick a scenario, load it for demos and training, delete it to return to a clean production state. Every action is audit-logged.

---

Powered by NegoLinks Enterprise Suite
© 2026 Nego Links Systems Ltd. All rights reserved.
