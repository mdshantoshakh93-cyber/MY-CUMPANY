# PROMPT FOR ANTIGRAVITY (copy everything below into the agent chat)

You are a senior full-stack engineer. The folder I opened already contains a COMPLETE, working project for my company **Growth IT Solution** (Node.js + Express, server-rendered pages, JSON-file storage, full admin panel). Do NOT rewrite it from scratch. Your job: run it, verify it, and then improve it exactly as listed.

## 1. Run the project (do this first)

Run these commands in the terminal, one by one, and fix any error you see:

```bash
npm install
cp .env.example .env
npm start
```

Then open http://localhost:3000 (website) and http://localhost:3000/admin (admin panel).
Default login: username `admin`, password `ChangeMe@12345` (from `.env`).
Open the website in the browser tool and take screenshots of: home, services, a service detail page, pricing, contact, and the admin dashboard at desktop (1440px) and phone (390px) widths. Report anything broken.

## 2. Project rules (never break these)

- All website text must be in English.
- Design must stay clean, simple and professional: white background, dark-navy hero, one blue accent, rounded cards, lots of spacing. No clutter.
- Everything must be **dynamic**: any text, image, price, colour, menu item, service, portfolio item, blog post, FAQ, etc. must be editable from `/admin` and appear instantly on the website. No content may be hard-coded in `lib/render.js`, except labels like button captions.
- Keep the same pages and buttons: Home, Services (with dropdown of all services and their sub-items), Media Center (Newsroom, Photo Gallery, Video Gallery, All Events), Our Clients, Portfolio (Portfolio, Case Studies), Pricing, About us (Who we are, Company Profile, Career), Blog, Contact Us, "Request a Quote" button + popup, "Free Consultation" popup, floating WhatsApp / Call / back-to-top buttons, footer with services, links, map and socials.
- Animations must be smooth and professional (scroll reveal, count-up numbers, hover lift, 3D card tilt, marquee, animated hero, page fade-in) and must respect `prefers-reduced-motion`.
- Everything must work perfectly on phone, tablet and PC (test at 390px, 768px, 1440px). No horizontal scroll, no overlapping text, menu works on touch.
- Keep the stack simple: no build step, no database server. Do not add heavy frameworks.

## 3. Tasks to do after it runs

1. Fix every bug, console error, layout glitch or accessibility problem you find.
2. Polish the visual design so it looks like a premium IT agency website, but keep it clean and simple (spacing, typography, shadows, hover states).
3. In the admin panel, make sure every section can Add, Edit, Delete, Hide/Show and Reorder, and image upload works (JPG, PNG, WEBP, GIF, PDF; max 8 MB).
4. Add an admin "Menu / Navigation" is NOT needed; the menu is generated from Services. Just make sure new services appear in the dropdown and on `/services/:slug`.
5. Add email notification for new leads (optional): if `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL` exist in `.env`, send an email using `nodemailer` when a lead is saved. If they are missing, do nothing.
6. Add a simple "Backup" button in the admin Dashboard that downloads `data/db.json`.
7. Add image optimisation on upload only if it is simple (e.g. `sharp` resize to max 1600px). Otherwise skip.
8. Replace all placeholder numbers/contact details in the seed with obvious placeholders (they are already marked) and make sure nothing claims fake achievements.
9. Run a final test: create, edit, hide, reorder and delete an item in each admin section and confirm the public page updates.

## 4. Files you may edit

`server.js`, `lib/render.js`, `lib/seed.js`, `lib/db.js`, `public/css/site.css`, `public/js/site.js`, `public/admin/*`, `README.md`.
When finished, update `README.md` with anything you changed and give me a short summary (what you fixed, what you added, how to run).

## 5. Product details (use for wording only)

- Company: **Growth IT Solution**
- Services: Web Development (E-Commerce, Corporate, News, Travel Agency, Educational, Custom), Software Development (POS, School Management, ERP, CRM, HR & Payroll, Custom), App Development, Graphic Design, Digital Marketing, Corporate Solution.
- Pricing (editable in admin): Starter $149 / ৳14,999 · Business $399 / ৳39,999 · E-Commerce $799 / ৳79,999 · Custom Software = quote.
- Tone: professional, friendly, confident, international English.
