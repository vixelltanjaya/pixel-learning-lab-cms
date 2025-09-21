# Pixel Learning Lab — Lightweight CMS

A tiny, self-hosted CMS for the Pixel Learning Lab site. Edit content through a protected admin area that writes to a flat-file JSON database.

## Quick Start
1. Install Node.js 18+
2. In this folder, run:
   ```bash
   npm install
   ADMIN_PASSWORD=change-me SESSION_SECRET=dev npm start
   ```
3. Open http://localhost:3000
4. Admin at http://localhost:3000/admin (password is the `ADMIN_PASSWORD` you set)

> Windows PowerShell:
> ```powershell
> $env:ADMIN_PASSWORD="change-me"; $env:SESSION_SECRET="dev"; npm start
> ```

## Editing Content
- **Quick Edit**: Homepage hero/bullets/testimonials and FAQ have simple forms.
- **Advanced**: Full JSON editor at **Admin → Advanced: JSON Editor**.
- Changes save to `content/content.json`.

## Structure
```
pixel-learning-lab-cms/
├─ server.js                # Express app (EJS views + admin)
├─ content/content.json     # Your "database"
├─ views/                   # EJS templates (public + admin)
│  ├─ partials/header.ejs
│  ├─ partials/footer.ejs
│  ├─ index.ejs, about.ejs, programs.ejs, how.ejs, tutors.ejs, blog.ejs, faq.ejs
│  ├─ admin-*.ejs
├─ public/assets/css/styles.css
├─ public/assets/js/main.js
└─ public/assets/img/favicon.svg
```

## Deploying
- Deploy anywhere Node runs (Render/Railway/Fly.io/VPS). Set env vars:
  - `ADMIN_PASSWORD` (required) — strong password
  - `SESSION_SECRET` (required) — random string
  - `PORT` (optional) — defaults to 3000
- Use HTTPS and consider reverse-proxy auth/IP allowlists if public.

## Optional API
- `GET /api/content` returns the full content JSON for headless usage.
