# Growth IT Solution – Website + Admin Panel

Dynamic company website for **Growth IT Solution** (premium IT agency design) with a complete, lightweight admin panel.
No external database setup required: all content is stored in `data/db.json` with instant updates across all public pages.

## How to Run (Quick Start)

```bash
npm install
copy .env.example .env    # Linux/macOS: cp .env.example .env
npm start
```

- **Website**: [http://localhost:3000](http://localhost:3000)
- **Admin Panel**: [http://localhost:3000/admin](http://localhost:3000/admin)
- **Default Login**: username `admin`, password `ChangeMe@12345` (configured in `.env`)

> **Security Note**: Change the admin password in the admin panel under **"Password & Login"** upon first login. `ADMIN_PASSWORD` in `.env` is only used on initial setup when `data/db.json` is first created.

---

## Key Features & Improvements

### 1. Dynamic Content Architecture
- **Everything is editable in `/admin`**: Settings, Home Hero, About Us, Celebrity Models, Team Members, Counters, Services, Features, Portfolio, Case Studies, Clients, Pricing, Testimonials, FAQ, Blog Posts, Media Center (Newsroom, Photos, Videos, Events), Careers, and Terms.
- **Dynamic Services & Navigation**: New services added via `/admin` automatically appear in the public Services dropdown (with sub-items) and generate their own dedicated detail page at `/services/:slug`.
- **Navbar Organization**:
  - `Home`
  - `Services ∨` (mega dropdown of all IT services and sub-items)
  - `Team Members` (dedicated page with professional cards at `/team`)
  - `Portfolio ∨` (dropdown including Portfolio, Case Studies, Our Clients, Media Center, and Blog)
  - `Pricing`
  - `About us ∨` (Who we are, Company Profile, Career)
  - `Video Boost` (clean, simple navigation button)
  - `Celebrity Model Ad` (dedicated showcase featuring celebrity roster, starting budgets, promo demo videos, and booking)
  - `Contact Us`
  - `Request a Quote` (primary CTA button)
- **Portfolio & Media Hub Page (`/portfolio`)**:
  - Direct quick-navigation tabs: `[Portfolio Projects]`, `[Case Studies]`, `[Our Clients]`, `[Media Center]`, and `[Our Blog]`.
  - Filterable portfolio project cards.
  - Dedicated showcase sections for Clients, Media Center updates, and Blog articles.

### 2. Celebrity Models Management (`/celebrity-model-ad`)
- **Dedicated Admin Section (`🌟 Celebrity Models`)**:
  - Add, Edit, Delete, Hide/Show, and Reorder celebrity profiles.
  - Fields for **Celebrity Name**, **Category / Title**, **Starting Budget / Price**, **Celebrity Photo** (file upload with sharp optimization), **Demo Video URL** (YouTube link), **Followers / Reach**, and **Bio / Experience**.
- **Interactive Celebrity Cards**:
  - High-resolution photoshoot portrait with hover zoom.
  - Verified Star and Reach/Followers badges.
  - Prominent **Starting Budget box** (e.g., `৳35,000`, `৳25,000`, `৳60,000`, `৳45,000`).
  - One-click **"Watch Demo Ad"** button that opens their promotional ad demo in an instant video popup.
  - **"Book Celebrity"** button pre-filling the quote dialog with the selected artist's details.

### 3. Team Members Management
- **Dedicated Admin Section (`👥 Team Members`)**:
  - Add, Edit, Delete, Hide/Show, and Reorder team members.
  - Fields for **Member Name**, **Role / Service they provide**, **Member Photo** (file upload with sharp optimization), **Bio / Experience**, **Services & Skills tags**, **LinkedIn**, **Facebook**, and **Email**.
- **Professional Agency Team Cards**:
  - Verified Expert badge (`✓ Verified Expert`).
  - Colored role badge highlighting the specific service provided.
  - Skills and service tags (e.g. `React`, `System Architecture`, `Node.js`, `UI/UX`, `Video Boosting`).
  - Direct social contact icons.
  - One-click **"Consult"** button opening the proposal modal with the member's name and role pre-filled.
  - Displays on dedicated `/team` page and within `/about`.

### 2. Admin Panel Enhancements
- **Add, Edit, Delete**: Full management across all 12 content collections and 4 singletons.
- **Instant Hide / Publish Toggle**: Click the Live / Hidden badge directly in any list view to immediately show or hide items on the public website.
- **Reordering (▲ / ▼)**: Order items up and down; public pages respect this order.
- **One-Click Database Backup**: Direct "⬇ Backup Database" button on the Admin Dashboard that downloads a timestamped backup of `data/db.json`.
- **Image Upload & Optimization**: Supports JPG, PNG, WEBP, GIF, and PDF (up to 8 MB). Automatically resizes large uploaded images to a maximum of 1600px using `sharp` for fast page loads without quality loss.
- **Lead Management**: Incoming quotes, consultations, and contact messages are captured in the Admin inbox with status tracking (New, Contacted, Closed) and CSV export.

### 3. Email Notifications (Optional)
If you configure SMTP variables in `.env`, the system automatically emails you when a new lead is submitted:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
NOTIFY_EMAIL=info@growthitsolution.com
```
If these variables are omitted, the form submits normally without error.

### 4. Visual Design & Responsiveness (Photo Grading & Logo)
- **Official GIS Logo Added**: Transparent cutouts generated for both light and dark backgrounds (`/uploads/gis-logo.png` and `/uploads/gis-logo-light.png`). Featured in header, showcase preview, and footer.
- **Photo 2 Color Grading Applied**:
  - Obsidian Dark Hero (`#050819`) with high-tech dot grid pattern and ambient crimson & indigo glow blobs.
  - Header Glassmorphism (`rgba(5, 8, 25, 0.88)` with `backdrop-filter: blur(16px)`).
  - Headline gradient: Warm sunset-to-red text gradient (`#ffb361` -> `#fe7263` -> `#ea1e24`) for *"Digital Products & Professional IT Services"*.
  - Vibrant Red CTA buttons (`#ea1e24`) with subtle ambient glow.
  - Hero right-side showcase box with pulsating red play button, top floating badge (*Project delivered*), bottom floating badge (*2000+ clients*), and 3 trust certification badges.
  - Red `+` stat suffixes (`3,100+`, `2,000+`, `55+`, `690+`) integrated seamlessly into the hero.
  - Fixed vertical red side tab (*FREE CONSULTATION*) on the right screen edge.
  - Circular floating action buttons for WhatsApp (green) and Call (red).
- **Strictly No Horizontal Overflow**: Fully tested and verified across 390px (mobile), 768px (tablet), and 1440px (desktop). Zero overflow on all screen sizes (`scrollWidth === clientWidth`).
- **Smooth Animations**: Scroll reveal, count-up counters, hover lifts, subtle 3D card tilt, marquee, and strict compliance with `prefers-reduced-motion`.
- **Accessibility & Zero Console Errors**: Keyboard navigation, ARIA attributes on modals and menu toggles, and dynamic SVG `/favicon.ico` route.

---

## Public Pages & Routes

- `/` – Home page
- `/services` – All Services overview
- `/video-boost` – Video Boosting service landing page
- `/celebrity-model-ad` – Celebrity Model Ad & Endorsement service landing page
- `/services/:slug` – Individual Service detail pages
- `/portfolio` – Filterable portfolio projects
- `/case-studies` – Case studies
- `/clients` – Client roster
- `/pricing` – Dual currency (USD $ / BDT ৳) pricing packages
- `/about` – Who we are, mission, and vision
- `/career` – Career openings & application links
- `/blog` – Blog listing
- `/blog/:slug` – Blog article pages
- `/media/newsroom` – Newsroom
- `/media/photo-gallery` – Photo gallery with lightbox
- `/media/video-gallery` – Video gallery with video popups
- `/media/events` – Events
- `/contact` – Contact form, office details, and interactive map
- `/terms` – Terms & Conditions
- `/sitemap.xml` – Dynamic XML sitemap
- `/robots.txt` – Robots file

---

## Folder Structure

```
growth-it-solution/
├─ server.js            Express server, public routes, admin API, uploads, backup
├─ lib/
│  ├─ db.js             JSON-file storage engine
│  ├─ seed.js           Starter content (placeholders - edit in admin)
│  └─ render.js         Server-side HTML rendering for public pages
├─ public/
│  ├─ css/site.css      Clean responsive agency styling
│  ├─ js/site.js        Animations, mobile menu, modals, forms
│  ├─ admin/            Admin panel SPA (index.html, admin.js, schema.js, admin.css)
│  └─ uploads/          Optimized uploaded files & images
└─ data/db.json         All website content (created on first run)
```
