// Starter content. Everything here can be edited from the admin panel (/admin).
// NOTE: numbers, projects and contact details are PLACEHOLDERS - replace them with your real data.
module.exports = function seed() {
  let n = 0;
  const mk = (arr) => arr.map((x, i) => ({ id: 'seed' + (++n), order: i + 1, published: true, ...x }));

  return {
    settings: {
      siteName: 'Growth IT Solution',
      tagline: 'Websites, software and digital marketing that grow your business',
      logoImage: '/uploads/gis-logo-light.png',
      favicon: '/uploads/gis-logo.png',
      siteUrl: '',
      phone: '+8801999281162',
      whatsapp: '8801999281162',
      email: 'info@growthitsolution.com',
      address: 'Your office address, Dhaka, Bangladesh',
      mapUrl: '',
      mapEmbed: '',
      facebook: '',
      linkedin: '',
      youtube: '',
      twitter: '',
      companyProfileUrl: '',
      careerUrl: '',
      footerAbout: 'Growth IT Solution is a full-service IT company. We design, build and market digital products that help businesses grow.',
      primaryColor: '#ea1e24',
      accentColor: '#f97316',
      darkColor: '#050819',
      defaultCurrency: 'USD',
      autoFxConvert: true,
      bkashNumber: '+8801999281162',
      nagadNumber: '+8801999281162',
      showWhatsApp: true,
      metaTitle: 'Growth IT Solution | Web, Software & Digital Marketing Company',
      metaDescription: 'Growth IT Solution builds professional websites, e-commerce stores, custom software, mobile apps and digital marketing campaigns for growing businesses.',
      ogImage: ''
    },
    hero: {
      eyebrow: 'Digital Products & Professional IT Services',
      title: 'Helping Global Brands With Digital Products & Professional IT Services',
      subtitle: 'From a single landing page to enterprise software, one team handles design, development, launch and growth.',
      primaryBtn: 'Request a Quote →',
      secondaryBtn: 'Free Consultation'
    },
    about: {
      title: 'Welcome to Growth IT Solution',
      text: 'Growth IT Solution is a full-service technology company. We started with website design and development and grew into software, mobile apps, branding and digital marketing.\n\nOur team of strategists, designers and engineers turns ideas into fast, secure and beautiful products. We treat every client as a long-term partner and measure our success by the growth of your business.',
      bullets: 'Full-service: design, development, software, apps, marketing\nTransparent pricing and on-time delivery\nStrategists, designers and developers in one team\nOngoing support after launch',
      image: '',
      mission: 'To help businesses grow with reliable, modern and affordable technology.',
      vision: 'To become a trusted global technology partner for ambitious brands.',
      whoTitle: 'Who we are'
    },
    terms: {
      title: 'Terms & Conditions',
      content: 'These terms govern the use of our website and services.\n\n## 1. Services\nThe scope, timeline and price of every project are agreed in writing before work starts.\n\n## 2. Payments\nPayments are made according to the milestones in the proposal. Work may pause if a payment is overdue.\n\n## 3. Ownership\nAfter full payment, the client owns the final deliverables created specifically for them.\n\n## 4. Contact\nFor any question about these terms, please contact us using the details on the contact page.'
    },
    stats: mk([
      { label: 'Completed Projects', value: 3100, suffix: '+' },
      { label: 'Happy Clients', value: 2000, suffix: '+' },
      { label: 'Team Members', value: 55, suffix: '+' },
      { label: 'Corporate Companies', value: 690, suffix: '+' }
    ]),
    services: mk([
      {
        title: 'Web Development', slug: 'web-development',
        short: 'Premium websites that engage your audience and turn visitors into customers.',
        description: 'We design and build fast, secure and mobile-friendly websites that look great and convert.\n\nEvery site comes with an easy admin panel, SEO-ready structure and performance tuning, so you can manage content yourself and rank better on Google.',
        features: 'Custom UI/UX design\nMobile responsive on every device\nSEO-friendly structure\nSecure hosting and SSL\nEasy admin panel\nFree support after launch',
        items: 'E-Commerce Website\nCorporate Website\nNews Website\nTravel Agency Website\nEducational Website\nCustom Website'
      },
      {
        title: 'Software Development', slug: 'software-development',
        short: 'Custom software that fits your workflow and automates boring manual work.',
        description: 'We build business software around the way your team really works: from point of sale to full ERP.\n\nWe start with a short discovery phase, deliver in clear milestones and keep improving the product after launch.',
        features: 'Requirement analysis and planning\nRole-based access and dashboards\nReports and exports\nIntegrations with your existing tools\nCloud or on-premise deployment\nTraining and documentation',
        items: 'Point of Sales (POS)\nSchool Management Software\nERP Software\nCRM Software\nHR & Payroll Software\nCustom Software'
      },
      {
        title: 'App Development', slug: 'app-development',
        short: 'Smooth, fast mobile apps for Android and iOS that keep your customers engaged.',
        description: 'A dedicated mobile app puts your business in your customers\' pockets.\n\nWe build native-feeling Android and iOS apps with clean design, push notifications and a secure back end.',
        features: 'Android and iOS\nPush notifications\nPayment gateway integration\nAdmin dashboard\nApp store publishing help\nMaintenance and updates',
        items: 'Android App\niOS App\nCross-platform App\nApp UI/UX Design'
      },
      {
        title: 'Graphic Design', slug: 'graphic-design',
        short: 'Branding and creative graphics that make your business stand out.',
        description: 'Strong branding is one of the best ways to attract customers.\n\nOur designers create logos, social media creatives, brochures and complete brand identities that look consistent everywhere.',
        features: 'Logo and brand identity\nSocial media creatives\nBrochures and flyers\nBusiness cards and stationery\nPackaging design\nSource files included',
        items: 'Logo Design\nBrand Identity\nSocial Media Design\nPrint Design'
      },
      {
        title: 'Digital Marketing', slug: 'digital-marketing',
        short: 'SEO, social media and paid ads that bring the right customers to you.',
        description: 'Digital marketing uses search, social media, email and ads to build awareness and drive real actions from your customers.\n\nWe plan campaigns around your goals, track every result and report in plain language.',
        features: 'Search engine optimization (SEO)\nFacebook and Google ads\nSocial media management\nEmail marketing\nContent marketing\nMonthly performance reports',
        items: 'SEO\nSocial Media Marketing\nGoogle & Facebook Ads\nEmail Marketing'
      },
      {
        title: 'Corporate Solution', slug: 'corporate-solution',
        short: 'Business email, corporate websites and IT systems for growing companies.',
        description: 'Companies need more than a website. We set up the complete digital base: professional email, domain and hosting, a corporate website and the software that runs daily operations.',
        features: 'Business email setup\nDomain and hosting management\nCorporate website\nInternal software\nIT consultancy\nYearly maintenance plans',
        items: 'Business Email\nDomain & Hosting\nIT Consultancy\nMaintenance Plans'
      },
      {
        title: 'Video Boost', slug: 'video-boost',
        short: 'Targeted social media video boosting for Facebook, YouTube, TikTok and Instagram to maximize reach and sales.',
        description: 'Accelerate your business growth with targeted video boosting and performance ad campaigns.\n\nOur certified media buyers build custom audiences, demographic targeting, and A/B tested ad creatives to ensure your promotional videos reach high-intent, paying customers with the lowest Cost Per Result (CPR). We optimize every dollar of your ad spend with conversion tracking, funnel retargeting, and daily performance monitoring.',
        features: 'Laser-targeted audience demographic setup\nFacebook, YouTube, TikTok & Instagram boost\nLowest Cost Per Result (CPR) optimization\nMeta Pixel & Google conversion tracking\nA/B creative testing & thumbnail optimization\nDetailed performance & ROI analytics report',
        items: 'Facebook Video Boosting\nYouTube In-Stream & Shorts Ads\nTikTok Viral Video Boost\nInstagram Reels Ad Campaign\nE-Commerce Video Retargeting\nHigh-Conversion Lead Generation'
      },
      {
        title: 'Celebrity Model Ad', slug: 'celebrity-model-ad',
        short: 'Premium promotional video and photoshoot campaigns featuring top celebrities, influencers, and professional models.',
        description: 'Elevate your brand authority and skyrocket consumer trust with professional celebrity endorsements and high-end model ad campaigns.\n\nFrom celebrity casting, scriptwriting, professional 4K cinema studio and outdoor video production, to high-fashion commercial photoshoots—Growth IT Solution handles the complete production cycle to deliver commercial ads that convert viewers into loyal customers.',
        features: 'Top celebrity & popular influencer casting\nProfessional male & female commercial models\nFull scriptwriting & creative storyboard\nCinema-grade 4K video shoot & post-production\nHigh-fashion studio & outdoor photoshoots\nUsage rights & commercial licensing management',
        items: 'Celebrity Video Endorsement\nTop Influencer Review & Unboxing\nProfessional Model Photoshoot\nTVC & Digital Commercial Video\nFashion & Apparel Brand Shoots\nHero Social Media Commercials'
      }
    ]),
    features: mk([
      { title: 'Fair Pricing', text: 'We build a plan that matches your vision and your budget, with no hidden costs.' },
      { title: 'Seamless Updates', text: 'Updates are handled smoothly, with no downtime and no loss of data.' },
      { title: 'Fast & SEO-Ready', text: 'Sites load quickly, look great and are structured to rank on search engines.' },
      { title: 'Business Growth', text: 'A high-quality website brings more traffic, more leads and more revenue.' },
      { title: 'Secure Hosting', text: 'Reliable hosting with SSL, backups and secure coding practices.' },
      { title: 'Modern Technology', text: 'We use up-to-date tools and frameworks so your product stays future-proof.' },
      { title: 'Mobile Responsive', text: 'Every product adapts perfectly to phones, tablets and desktops.' },
      { title: 'Friendly Support', text: 'A real team that answers quickly and keeps your project running.' }
    ]),
    team: mk([
      {
        department: 'MANAGEMENT',
        name: 'A.S.M SHAHRIAR RAHMAN',
        role: 'FOUNDER & CHIEF EXECUTIVE OFFICER (CEO)',
        image: '/uploads/team-shahriar.jpg',
        bio: 'Founder & Chief Executive Officer driving organizational vision, high-level business strategy, and global technology expansion.',
        skills: 'Executive Leadership, Strategic Growth, Enterprise Architecture',
        linkedin: 'https://linkedin.com',
        facebook: '',
        email: 'info@growthitsolution.com'
      },
      {
        department: 'MANAGEMENT',
        name: 'MUSTAFIZUR RAHMAN',
        role: 'CO-FOUNDER & CHIEF OPERATING, TECHNOLOGY & GROWTH OFFICER (COTGO)',
        image: '/uploads/team-mustafizur.jpg',
        bio: 'Co-Founder and COTGO steering operational excellence, cutting-edge technology infrastructure, and hyper-scale business growth.',
        skills: 'Operational Strategy, Tech Leadership, Scalable Growth',
        linkedin: 'https://linkedin.com',
        facebook: '',
        email: 'info@growthitsolution.com'
      },
      {
        department: 'DEVELOPMENT',
        name: 'ALFI SHARIN RIZVI',
        role: 'HEAD OF ENGINEERING & SOFTWARE DEVELOPMENT',
        image: '/uploads/team-alfi.jpg',
        bio: 'Head of Engineering directing core software architectures, robust engineering teams, and enterprise digital solutions.',
        skills: 'Software Architecture, Full-Stack Engineering, Cloud Systems',
        linkedin: 'https://linkedin.com',
        facebook: '',
        email: 'info@growthitsolution.com'
      },
      {
        department: 'MANAGEMENT',
        name: 'MD SHANTO SHEIKH',
        role: 'CHIEF INFORMATION OFFICER (CIO)',
        image: '/uploads/team-shanto.jpg',
        bio: 'Chief Information Officer overseeing IT governance, mission-critical infrastructure, cybersecurity, and digital intelligence.',
        skills: 'Information Systems, Cloud Infrastructure, IT Leadership',
        linkedin: 'https://linkedin.com',
        facebook: '',
        email: 'info@growthitsolution.com'
      }
    ]),
    celebrities: mk([
      {
        name: 'Samiha Akter (Riana)',
        role: 'Top Fashion & Commercial Model',
        budget: '৳35,000',
        image: '/uploads/celebrity-1.jpg',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        followers: '850K+ Followers',
        bio: 'Specializes in high-fashion apparel, luxury cosmetic brand endorsements, and dynamic digital commercial shoots.'
      },
      {
        name: 'Tanvir Hossen',
        role: 'Viral Digital Influencer & Actor',
        budget: '৳25,000',
        image: '/uploads/celebrity-2.jpg',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        followers: '1.4M+ Followers',
        bio: 'Engaging youth icon with millions of views across Facebook and TikTok, perfect for tech gadgets, food, and e-commerce campaigns.'
      },
      {
        name: 'Kazi Asaduzzaman',
        role: 'Senior Drama Actor & Brand Ambassador',
        budget: '৳60,000',
        image: '/uploads/celebrity-3.jpg',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        followers: 'Trusted National Icon',
        bio: 'Over 20 years in television drama and cinema. Best suited for corporate trust, financial institutions, real estate, and healthcare brands.'
      },
      {
        name: 'Mehnaz Kabir',
        role: 'Prime TV Actress & Event Showstopper',
        budget: '৳45,000',
        image: '/uploads/celebrity-4.jpg',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        followers: '2.1M+ Reach',
        bio: 'Nationally renowned television actress and presenter. Delivers high credibility and mass appeal for brand launch TVCs and social commercials.'
      }
    ]),
    portfolio: mk([
      { title: 'Furniture E-commerce Store', category: 'E-commerce', image: '', url: '', description: 'Sample project - replace with your own work.' },
      { title: 'Corporate Company Website', category: 'Corporate', image: '', url: '', description: 'Sample project - replace with your own work.' },
      { title: 'Training Institute Portal', category: 'Education', image: '', url: '', description: 'Sample project - replace with your own work.' },
      { title: 'Hospital Information Website', category: 'Healthcare', image: '', url: '', description: 'Sample project - replace with your own work.' },
      { title: 'Restaurant POS System', category: 'Software', image: '', url: '', description: 'Sample project - replace with your own work.' },
      { title: 'Travel Agency Platform', category: 'Travel', image: '', url: '', description: 'Sample project - replace with your own work.' }
    ]),
    caseStudies: [
      {
        id: 'seed-cs1',
        order: 1,
        published: false,
        title: 'Sample Case Study: Online Retail Automation',
        client: 'Sample Retail Client (Example)',
        category: 'E-commerce',
        image: '',
        challenge: 'The client handled all customer inquiries manually with spreadsheets.',
        solution: 'We built a streamlined ordering catalog with an admin panel and automated notification.',
        result: 'Reduced manual order processing time by more than half.'
      }
    ],
    clients: [],
    pricing: mk([
      { name: 'Starter', tag: 'Landing page / small business', priceUSD: '$149', priceBDT: '৳14,999', period: 'one-time', popular: false,
        features: 'Up to 5 pages\nMobile responsive design\nContact form\nBasic SEO setup\n1 month free support', cta: 'Get Started' },
      { name: 'Business', tag: 'Corporate website', priceUSD: '$399', priceBDT: '৳39,999', period: 'one-time', popular: true,
        features: 'Up to 12 pages\nCustom design\nAdmin panel (edit everything)\nBlog and gallery\nSEO optimization\n3 months free support', cta: 'Get Started' },
      { name: 'E-Commerce', tag: 'Online store', priceUSD: '$799', priceBDT: '৳79,999', period: 'one-time', popular: false,
        features: 'Unlimited products\nPayment gateway integration\nOrders and customer management\nAdmin dashboard and reports\nSpeed and security tuning\n6 months free support', cta: 'Get Started' },
      { name: 'Custom Software', tag: 'Apps, ERP, CRM, POS', priceUSD: 'Custom', priceBDT: 'Custom', period: 'quote', popular: false,
        features: 'Free requirement analysis\nDedicated project manager\nMilestone-based delivery\nTraining and documentation\nLong-term maintenance', cta: 'Request a Quote' }
    ]),
    testimonials: [
      { id: 'seed-t1', order: 1, name: 'Sample Client', role: 'CEO, Sample Company', rating: 5, text: 'Replace this sample with a real testimonial from your client.', published: false }
    ],
    faqs: mk([
      { q: 'What services do you provide?', a: 'We provide web development, software development, mobile apps, graphic design, digital marketing and corporate IT solutions.' },
      { q: 'How long does a project take?', a: 'A typical business website takes 1-3 weeks. Larger software projects are planned in milestones and we give you a clear timeline before we start.' },
      { q: 'Can you help me with a domain and hosting?', a: 'Yes. We can buy and configure the domain and hosting for you, or connect your existing ones.' },
      { q: 'Will I be able to edit the website myself?', a: 'Yes. Every website comes with an easy admin panel where you can change text, images, prices, products and more without coding.' },
      { q: 'What if I do not like the design?', a: 'Tell us what you want changed and we will revise it until it matches your needs. Revisions are part of the process.' },
      { q: 'Do you offer support after launch?', a: 'Yes. Every package includes free support for a period, and we offer affordable maintenance plans after that.' },
      { q: 'How do I get a quote?', a: 'Click "Request a Quote" or use the contact page. Tell us about your idea and we will reply within 24 hours.' }
    ]),
    posts: mk([
      { title: '5 things every business website needs in 2026', slug: 'business-website-essentials', date: '2026-11-01', author: 'Growth IT Solution', tags: 'Web, Business', image: '',
        excerpt: 'A good website is more than a nice design. Here are the five essentials that turn visitors into customers.',
        content: 'A website is often the first impression a customer has of your business. These five things make the difference.\n\n## 1. Fast loading speed\nMost visitors leave if a page takes more than a few seconds to load. Optimise images and use good hosting.\n\n## 2. Mobile-first design\nMore than half of all visits come from phones, so your site must feel great on a small screen.\n\n## 3. Clear call to action\nTell visitors exactly what to do next: call, order or request a quote.\n\n## 4. Basic SEO\nGood titles, descriptions and clean structure help people find you on Google.\n\n## 5. An admin panel\nYou should be able to update content yourself, without waiting for a developer.' },
      { title: 'How to choose between a website and a mobile app', slug: 'website-or-mobile-app', date: '2026-10-20', author: 'Growth IT Solution', tags: 'Apps, Strategy', image: '',
        excerpt: 'Not sure whether you need a website, an app or both? This quick guide helps you decide.',
        content: 'Both are useful, but they solve different problems.\n\n## Start with a website\nA website works on every device, is easy to find on Google and is cheaper to build. Most businesses should start here.\n\n## Add an app when\nYou need push notifications, offline use or daily repeat usage, such as delivery, booking or learning platforms.\n\n## Not sure?\nTalk to us. We will look at your goals and suggest the most cost-effective path.' }
    ]),
    media: [
      { id: 'seed-m1', order: 1, type: 'newsroom', title: 'We launched our new website', date: '2026-11-01', image: '', url: '', description: 'Sample news item - edit or delete it from the admin panel.', published: false }
    ],
    jobs: [
      { id: 'seed-j1', order: 1, title: 'Full Stack Developer', jobType: 'Full-time', location: 'On-site / Remote', description: 'Sample job - edit or delete it from the admin panel.', applyEmail: '', published: false }
    ],
    subscriptions: mk([
      {
        name: 'ChatGPT Pro',
        category: 'AI Assistants',
        logo: '/uploads/subs/chatgpt.svg',
        badge: 'Official Plan',
        duration: '1 Month',
        durationOptions: '1 Month | 200 | \n3 Months | 590 | \n1 Year | 2350 | ',
        priceUSD: '200',
        priceBDT: '',
        availability: 'Available · Authorized Fulfillment',
        popular: true,
        description: 'Official OpenAI ChatGPT Pro subscription activated on your own personal or business OpenAI account via authorized billing or team workspace assignment.',
        terms: 'Activated strictly on customer-owned email via authorized OpenAI billing or legitimate workspace seat. No shared or cracked credentials. Renewal follows official billing cycles; regional terms and OpenAI usage limits apply.'
      },
      {
        name: 'Google Gemini AI Pro',
        category: 'AI Assistants',
        logo: '/uploads/subs/gemini.svg',
        badge: 'Google One AI',
        duration: '1 Month',
        durationOptions: '1 Month | 19.99 | \n3 Months | 59 | \n1 Year | 229 | ',
        priceUSD: '19.99',
        priceBDT: '',
        availability: 'Available · Authorized Fulfillment',
        popular: true,
        description: 'Google One AI Premium / Gemini Advanced subscription for Gmail, Docs, and Gemini Pro models provisioned legally on your personal Google account.',
        terms: 'Requires eligible Google account in supported region or authorized Google Workspace add-on seat. Activated only via official Google channels. Auto-renewal is disabled unless renewed manually; Google Workspace & AI terms apply.'
      },
      {
        name: 'Claude Pro',
        category: 'AI Assistants',
        logo: '/uploads/subs/claude.svg',
        badge: 'Anthropic Official',
        duration: '1 Month',
        durationOptions: '1 Month | 20 | \n3 Months | 58 | \n1 Year | 216 | ',
        priceUSD: '20',
        priceBDT: '',
        availability: 'Available · Authorized Fulfillment',
        popular: false,
        description: 'Official Anthropic Claude Pro access with extended context windows, coding workflows, and priority model throughput on your individual Anthropic account.',
        terms: 'Provisioned only through official Anthropic billing or authorized Team seat on your own email. Zero account sharing. Usage caps follow Anthropic fair-use rules; renewal requires timely confirmation before cycle end.'
      },
      {
        name: 'CapCut Pro',
        category: 'Video & Creative',
        logo: '/uploads/subs/capcut.svg',
        badge: 'Creator Favorite',
        duration: '1 Month',
        durationOptions: '1 Month | 9.99 | \n3 Months | 28 | \n1 Year | 89.99 | ',
        priceUSD: '9.99',
        priceBDT: '',
        availability: 'Available · Authorized Fulfillment',
        popular: false,
        description: 'Official CapCut Pro desktop and mobile creative suite with AI captions, background removal, 4K export, and commercial asset templates.',
        terms: 'Activated legitimately on customer-owned CapCut ID or official Team license invitation. Never sold as shared logins. Features depend on platform OS and regional CapCut availability.'
      },
      {
        name: 'Canva Pro',
        category: 'Video & Creative',
        logo: '/uploads/subs/canva.svg',
        badge: 'Authorized License',
        duration: '1 Month',
        durationOptions: '1 Month | 15 | \n3 Months | 42 | \n1 Year | 120 | ',
        priceUSD: '15',
        priceBDT: '',
        availability: 'Available · Authorized Fulfillment',
        popular: false,
        description: 'Full Canva Pro design workspace with Brand Kits, Magic Studio AI tools, background remover, and licensed stock assets on your own Canva email.',
        terms: 'Delivered via official Canva Pro / Canva Teams authorized seat invitation to your email address. Valid for single-user commercial and social media creative work under Canva licensing terms.'
      },
      {
        name: 'Perplexity Pro',
        category: 'AI Assistants',
        logo: '/uploads/subs/perplexity.svg',
        badge: 'Research Pro',
        duration: '1 Month',
        durationOptions: '1 Month | 20 | \n1 Year | 200 | ',
        priceUSD: '20',
        priceBDT: '',
        availability: 'Available · Authorized Fulfillment',
        popular: false,
        description: 'Official Perplexity Pro AI research engine with Pro Search citations, file analysis, and multi-model switching activated directly on your account.',
        terms: 'Activated via official Perplexity billing or authorized enterprise/voucher code for your personal email. Non-transferable and subject to Perplexity AI terms of service.'
      },
      {
        name: 'Cursor Pro',
        category: 'Productivity & Cloud',
        logo: '/uploads/subs/cursor.svg',
        badge: 'Developer Suite',
        duration: '1 Month',
        durationOptions: '1 Month | 20 | \n1 Year | 192 | ',
        priceUSD: '20',
        priceBDT: '',
        availability: 'Available · Authorized Fulfillment',
        popular: false,
        description: 'Official Cursor Pro AI code editor license for engineering teams and freelancers with fast agent completions and frontier model requests.',
        terms: 'Authorized individual Cursor Pro billing or official Team organization seat assigned to your developer email. Usage quotas follow Cursor official plan tiers.'
      },
      {
        name: 'Adobe Creative Cloud',
        category: 'Video & Creative',
        logo: '/uploads/subs/adobe-cc.svg',
        badge: 'All Apps Official',
        duration: '1 Month',
        durationOptions: '1 Month | 59.99 | \n1 Year | 599.88 | ',
        priceUSD: '59.99',
        priceBDT: '',
        availability: 'On Request · Authorized Fulfillment',
        popular: false,
        description: 'Official Adobe Creative Cloud All Apps license (Premiere Pro, After Effects, Photoshop, Illustrator) provisioned via authorized Adobe Teams assignment.',
        terms: 'Assigned strictly as a named-user license via authorized Adobe Teams console on your Adobe ID email. Includes official cloud storage and updates; subject to Adobe regional licensing and annual commitment terms.'
      }
    ]),
    subscriptionOrders: [],
    leads: []
  };
};
