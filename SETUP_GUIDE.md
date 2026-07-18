# NegoLinks Mining & Mineral Resources ERP — Setup Guide

Beginner-friendly, step-by-step deployment to **https://mining.negolinks.com** using the standard NegoLinks stack: Supabase → Git → Vercel → Cloudflare.

---

## 1. What's in this package

```
negolinks-mining-erp/
├── src/                  React 19 + TypeScript application
│   ├── modules/          Data-driven mining module registry (14 modules)
│   ├── pages/            Dashboard, modules, settings, demo data, reports…
│   ├── components/       Shadcn-style UI library + app layout
│   └── lib/              Store, demo data engine, Supabase client, types
├── supabase/schema.sql   Production database schema with RLS
├── .env.example          Environment variable template
├── index.html            App shell (fonts, PWA meta)
└── SETUP_GUIDE.md        This guide
```

**Try it immediately (no setup):**
```bash
npm install
npm run dev
```
Open the printed URL, sign in with `superadmin@negolinks.com` / `demo1234`, then go to **Demo Data Management** and load a scenario. Every dashboard, chart, module and AI insight populates instantly.

---

## 2. Supabase (database & authentication)

1. Go to https://supabase.com → **New project**. Name it `negolinks-mining`, choose a strong database password, pick the region closest to your users.
2. When the project is ready, open **SQL Editor**, paste the entire contents of `supabase/schema.sql`, and click **Run**. This creates the multi-company tables, audit log, AI settings and Row Level Security policies.
3. Open **Project Settings → API** and copy two values:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **anon public key**
4. In this project folder, copy `.env.example` to `.env` and paste those two values:
   ```
   VITE_SUPABASE_URL=https://abcd1234.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi…
   ```
5. In **Authentication → Providers**, keep Email enabled. Create your first real user in **Authentication → Users → Add user**, then insert a matching row in the `profiles` table with `role = 'super_admin'` and your organization's id from the `organizations` table.

> Demo accounts inside the app are for evaluation only. Production sign-in flows through Supabase Auth with the RLS policies in the schema.

## 3. Git (version control)

```bash
git init
git add .
git commit -m "NegoLinks Mining ERP v1.0"
```
Create an empty repository on GitHub (e.g. `negolinks/mining-erp`), then:
```bash
git remote add origin https://github.com/YOUR-ACCOUNT/mining-erp.git
git push -u origin main
```

## 4. Vercel (hosting)

1. Go to https://vercel.com → **Add New → Project** → import your GitHub repository.
2. Framework preset: **Vite** (auto-detected). Build command `npm run build`, output `dist` — both default correctly.
3. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**. In a minute you'll have a live `*.vercel.app` URL.
5. In the Vercel project → **Settings → Domains**, add `mining.negolinks.com`.

## 5. Cloudflare (DNS for negolinks.com)

1. In the Cloudflare dashboard for `negolinks.com`, open **DNS → Records → Add record**.
2. Add a **CNAME**:
   - **Name:** `mining`
   - **Target:** `cname.vercel-dns.com`
   - **Proxy status:** DNS only (grey cloud) — Vercel manages TLS.
3. Back in Vercel, the domain check turns green within a few minutes. Visit **https://mining.negolinks.com** — your login screen shows the NegoLinks brand with the *Mining & Mineral Resources ERP* subtitle, per the suite standard.

## 6. First-run configuration

Sign in as Super Admin, then:
1. **Organization Settings** — set your organization name, registration, currency, timezone, tax and AI assistant name. Nothing is hardcoded; documents and screens pick these up everywhere.
2. **AI Platform Management** — Groq Cloud is preselected as the suite default (get a key at https://console.groq.com — keys start with `gsk_`). Or switch to xAI (Grok), OpenAI, Gemini, Claude, DeepSeek, OpenRouter, Ollama, Azure OpenAI, AWS Bedrock or a custom OpenAI-compatible endpoint. End users never see which provider is active.
3. **Demo Data Management** (Super Admin only) — pick a scenario from the Demo Scenario Library and click **Load demo data** for sales demonstrations and training. **Delete demo data** returns a clean production state; real data is never touched. All demo actions are audit-logged.

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| Blank page after deploy | Confirm both `VITE_…` environment variables are set in Vercel, then redeploy. |
| Domain not connecting | Ensure the Cloudflare record is a CNAME to `cname.vercel-dns.com` with the grey cloud (DNS only). |
| Sign-in fails in production | Create the user in Supabase Auth **and** add their `profiles` row with a role. |
| Charts empty | Load a demo scenario, or start entering records in the modules. |

---

© Nego Links Systems Ltd. · NegoLinks Enterprise Suite · mining.negolinks.com
