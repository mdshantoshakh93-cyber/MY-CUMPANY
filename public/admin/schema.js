// Describes every editable thing in the admin panel.
// To add a new field: add one line to the "fields" list of the section.
// types: text | textarea | lines | image | file | number | checkbox | select | color | date
var F = function (name, label, type, o) { return Object.assign({ name: name, label: label, type: type || 'text' }, o || {}); };
var PUB = F('published', 'Show on website', 'checkbox', { default: true });

window.SCHEMA = {
  settings: { label: 'Site Settings', icon: '⚙', singleton: true, help: 'Company name, contact details, colours, social links and SEO. Changes appear instantly.', fields: [
    F('siteName', 'Company name'), F('tagline', 'Tagline'), F('logoImage', 'Logo (image)', 'image', { hint: 'Leave empty to use the company name as the logo' }), F('favicon', 'Favicon (small icon)', 'image'),
    F('phone', 'Phone'), F('whatsapp', 'WhatsApp number (digits with country code)'), F('showWhatsApp', 'Show WhatsApp button', 'checkbox'), F('email', 'Email'), F('address', 'Address', 'textarea'),
    F('mapUrl', 'Google Maps link'), F('mapEmbed', 'Google Maps embed URL (optional)', 'text', { hint: 'Google Maps > Share > Embed a map > copy the src="..." link' }),
    F('facebook', 'Facebook URL'), F('linkedin', 'LinkedIn URL'), F('youtube', 'YouTube URL'), F('twitter', 'X / Twitter URL'),
    F('companyProfileUrl', 'Company profile PDF', 'file'), F('careerUrl', 'External career link (optional)'),
    F('footerAbout', 'Footer description', 'textarea'),
    F('primaryColor', 'Main colour', 'color'), F('accentColor', 'Accent colour', 'color'), F('darkColor', 'Dark background colour', 'color'),
    F('defaultCurrency', 'Default price currency', 'select', { options: ['USD', 'BDT'] }),
    F('autoFxConvert', 'Enable live USD -> BDT exchange-rate conversion (no invented fallback rates)', 'checkbox'),
    F('bkashNumber', 'bKash payment number (Bangladesh BDT orders)'),
    F('nagadNumber', 'Nagad payment number (Bangladesh BDT orders)'),
    F('siteUrl', 'Website address (e.g. https://growthitsolution.com)'),
    F('metaTitle', 'SEO title (home page)'), F('metaDescription', 'SEO description', 'textarea'), F('ogImage', 'Social share image', 'image')
  ] },
  hero: { label: 'Home Hero', icon: '★', singleton: true, help: 'The big banner at the top of the home page.', fields: [
    F('eyebrow', 'Small top text'), F('title', 'Main headline', 'textarea'), F('subtitle', 'Sub headline', 'textarea'),
    F('primaryBtn', 'Primary button text'), F('secondaryBtn', 'Second button text')
  ] },
  about: { label: 'About Page', icon: 'ℹ', singleton: true, help: 'Text used on the home page and the About page.', fields: [
    F('whoTitle', 'Page title'), F('title', 'Heading'), F('text', 'Description (blank line = new paragraph)', 'textarea', { rows: 8 }),
    F('bullets', 'Bullet points (one per line)', 'lines'), F('image', 'Image', 'image'), F('mission', 'Mission', 'textarea'), F('vision', 'Vision', 'textarea')
  ] },
  celebrities: { label: 'Celebrity Models', icon: '🌟', title: 'name', sub: 'budget', image: 'image', help: 'Celebrities, models and influencers available for promotional video ads and photoshoot campaigns.', fields: [
    F('name', 'Celebrity Name'),
    F('budget', 'Offer / Current Price', 'text', { hint: 'e.g. ৳30,000 — Price shown boldly on website (what client pays right now)' }),
    F('originalBudget', 'Regular Price Before Discount (Leave blank = No Offer)', 'text', { hint: 'e.g. ৳50,000 — Crossed out only when different from Current Price' }),
    F('discountBadge', 'Discount Badge / % (Leave blank = No Badge)', 'text', { hint: 'e.g. 10% OFF or SPECIAL OFFER — Clear this to hide the offer badge' }),
    F('image', 'Celebrity Photo', 'image'),
    F('videoUrl', 'Demo Video (Upload HD Video or Paste Link)', 'video', { hint: 'Upload an HD MP4/WebM/MOV video directly or paste a YouTube / MP4 link' }),
    PUB
  ] },
  team: { label: 'Team Members', icon: '👥', title: 'name', sub: 'role', image: 'image', help: 'Your company team members, their photos and the services they provide.', fields: [
    F('department', 'Department / Category', 'text', { hint: 'e.g. MANAGEMENT, DEVELOPMENT' }),
    F('name', 'Member Name'),
    F('role', 'Role / Service they provide', 'text', { hint: 'e.g. Lead Software Architect, UI/UX Designer, Digital Marketing Expert' }),
    F('image', 'Member Photo', 'image'),
    F('bio', 'Bio / Experience', 'textarea', { rows: 4 }),
    F('skills', 'Services & Skills (e.g. Web Dev, Node.js, React, SEO)'),
    F('linkedin', 'LinkedIn URL (optional)'),
    F('facebook', 'Facebook URL (optional)'),
    F('email', 'Email (optional)'),
    PUB
  ] },
  stats: { label: 'Counters', icon: '#', help: 'Animated numbers (projects, clients...). Enter your real numbers.', title: 'label', sub: 'value', fields: [
    F('label', 'Label'), F('value', 'Number', 'number'), F('suffix', 'After number (e.g. +)'), PUB
  ] },
  services: { label: 'Services', icon: '◧', title: 'title', sub: 'short', help: 'Each service gets its own page and appears in the menu.', fields: [
    F('title', 'Service name'), F('slug', 'URL slug (auto)', 'text', { hint: 'Leave empty to generate automatically' }), F('short', 'Short description', 'textarea'),
    F('description', 'Full description (blank line = new paragraph)', 'textarea', { rows: 7 }),
    F('items', 'Sub-services / types (one per line)', 'lines'), F('features', 'What the client gets (one per line)', 'lines'), PUB
  ] },
  features: { label: 'Why Choose Us', icon: '✓', title: 'title', sub: 'text', help: 'The cards that explain how you work.', fields: [F('title', 'Title'), F('text', 'Text', 'textarea'), PUB] },
  portfolio: { label: 'Portfolio', icon: '▣', title: 'title', sub: 'category', image: 'image', help: 'Websites and projects you have built.', fields: [
    F('title', 'Project name'), F('category', 'Category (used for filter buttons)'), F('image', 'Screenshot / cover', 'image'), F('url', 'Live website link'), F('description', 'Short description', 'textarea'), PUB
  ] },
  caseStudies: { label: 'Case Studies', icon: '❏', title: 'title', sub: 'client', image: 'image', fields: [
    F('title', 'Title'), F('client', 'Client name'), F('category', 'Category'), F('image', 'Image', 'image'),
    F('challenge', 'Challenge', 'textarea'), F('solution', 'Solution', 'textarea'), F('result', 'Result', 'textarea'), PUB
  ] },
  clients: { label: 'Clients', icon: '☺', title: 'name', image: 'image', help: 'Add a logo, or just the name.', fields: [F('name', 'Client name'), F('image', 'Logo', 'image'), PUB] },
  pricing: { label: 'Pricing', icon: '$', title: 'name', sub: 'priceUSD', help: 'Packages shown on the Pricing page. Both USD and BDT prices are supported.', fields: [
    F('name', 'Package name'), F('tag', 'Short tagline'), F('priceUSD', 'Price in USD (e.g. $149)'), F('priceBDT', 'Price in BDT (e.g. ৳14,999)'),
    F('period', 'Period (one-time / month / year / quote)'), F('features', 'Features (one per line)', 'lines'), F('cta', 'Button text'), F('popular', 'Highlight as most popular', 'checkbox'), PUB
  ] },
  subscriptions: {
    label: 'Subscriptions', icon: '💎', title: 'name', sub: 'priceUSD', image: 'logo',
    help: 'Authorized AI & Software subscriptions displayed on the Homepage and /premium-services store. Upload logos, set USD and optional BDT prices, durations, and transparent terms.',
    fields: [
      F('name', 'Product Name (e.g. ChatGPT Pro)'),
      F('category', 'Category', 'select', { options: ['AI Assistants', 'Video & Creative', 'Design & Publishing', 'Developer Tools', 'Other Software'] }),
      F('badge', 'Badge Text (e.g. Most Popular, AI Pro)'),
      F('logo', 'Product Logo (PNG / SVG / WebP)', 'image'),
      F('priceUSD', 'Default Price in USD (e.g. 20 or $20)'),
      F('priceBDT', 'Optional Explicit BDT Price (leave blank for live exchange-rate conversion)'),
      F('duration', 'Default Duration (e.g. 1 Month)'),
      F('durationOptions', 'Duration Tiers (one per line: Label | USD | Optional BDT)', 'lines'),
      F('availability', 'Availability Status (e.g. Available · Authorized Activation)'),
      F('description', 'Description', 'textarea'),
      F('terms', 'Authorized Fulfillment Terms & Renewal Disclosure', 'textarea'),
      F('popular', 'Highlight on Storefront', 'checkbox'),
      PUB
    ]
  },
  testimonials: { label: 'Testimonials', icon: '❝', title: 'name', sub: 'role', help: 'Shown only when at least one is published.', fields: [
    F('name', 'Client name'), F('role', 'Role / company'), F('rating', 'Rating (1-5)', 'number'), F('text', 'Testimonial', 'textarea'), PUB
  ] },
  faqs: { label: 'FAQ', icon: '?', title: 'q', fields: [F('q', 'Question'), F('a', 'Answer', 'textarea'), PUB] },
  posts: { label: 'Blog Posts', icon: '✎', title: 'title', sub: 'date', image: 'image', help: 'Use "## Heading" at the start of a paragraph to make a sub-heading.', fields: [
    F('title', 'Title'), F('slug', 'URL slug (auto)'), F('date', 'Date', 'date'), F('author', 'Author'), F('tags', 'Tags (comma separated)'), F('image', 'Cover image', 'image'),
    F('excerpt', 'Short summary', 'textarea'), F('content', 'Article', 'textarea', { rows: 14 }), PUB
  ] },
  media: { label: 'Media Center', icon: '▶', title: 'title', sub: 'type', image: 'image', help: 'News, photos, videos and events.', fields: [
    F('type', 'Section', 'select', { options: [['newsroom', 'Newsroom'], ['photo-gallery', 'Photo Gallery'], ['video-gallery', 'Video Gallery'], ['events', 'Events']] }),
    F('title', 'Title'), F('date', 'Date', 'date'), F('image', 'Photo / thumbnail', 'image'), F('url', 'Link (news link or YouTube link)'), F('description', 'Description', 'textarea'), PUB
  ] },
  jobs: { label: 'Career', icon: '☰', title: 'title', sub: 'location', fields: [
    F('title', 'Job title'), F('jobType', 'Type (Full-time, Part-time...)'), F('location', 'Location'), F('description', 'Description', 'textarea'), F('applyEmail', 'Apply email (optional)'), PUB
  ] },
  terms: { label: 'Terms Page', icon: '§', singleton: true, fields: [F('title', 'Title'), F('content', 'Content (use "## Heading" for sub-headings)', 'textarea', { rows: 14 })] }
};

window.MENU = [
  ['dashboard', 'Dashboard', '⌂'], ['leads', 'Leads / Messages', '✉'],
  ['_', 'Subscription Store'], ['subscriptions', 'Subscriptions', '💎'], ['orders', 'Subscription Orders', '🧾'],
  ['_', 'Website content'],
  ['settings'], ['hero'], ['about'], ['celebrities', 'Celebrity Models', '🌟'], ['team', 'Team Members', '👥'], ['stats'], ['services'], ['features'], ['portfolio'], ['caseStudies'], ['clients'], ['testimonials'], ['faqs'],
  ['_', 'Blog & Media'], ['posts'], ['media'], ['jobs'], ['terms'],
  ['_', 'Account'], ['account', 'Password & Login', '🔒']
];
