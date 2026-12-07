export interface ProjectItem {
  flip: boolean;
  meta: string;
  icon?: string;
  title: string;
  sub: string;
  desc: string;
  tags: string[];
  note?: string;
  href?: string;
  linkLabel?: string;
  image?: string;
  scrollPage?: boolean;
  aspectRatio?: string;
}

export interface GraphicPrint {
  ar: number;
  src: string;
  w: number;
  h: number;
  title?: string;
  dark?: boolean;
  badge?: string;
  slides?: string[];
}

export interface GraphicWorld {
  key: string;
  index: number;
  style: string;
  label: string;
  num: string;
  category: string;
  nameText: string;
  nameItalic?: string;
  desc: string;
  tags: string[];
  prints: GraphicPrint[];
}

export interface PhotoItem {
  id: number;
  src: string;
  w: number;
  h: number;
  category: string;
  alt: string;
}

export const WEB_PROJECTS: ProjectItem[] = [
  {
    "flip": false,
    "meta": "Website build",
    "title": "Sundown Studio",
    "sub": "Studio website",
    "desc": "An editorial website for a multi-disciplinary studio that creates spaces and experiences: oversized type, a soft red glow that follows the story and a project list that reveals imagery on hover.",
    "tags": [
      "Design & build",
      "Motion",
      "Hover interactions"
    ],
    "note": "Screen recording of the build",
    "image": "/work/web/project-2.webp",
    "aspectRatio": "1100 / 630"
  },
  {
    "flip": true,
    "meta": "Website build",
    "title": "Personal portfolio",
    "sub": "Product designer portfolio",
    "desc": "A dark, type-led portfolio with a large display headline, a project list with hover previews and an about section.",
    "tags": [
      "Design & build",
      "Typography",
      "Hover previews"
    ],
    "note": "Screen recording of the build",
    "image": "/work/web/project-4.webp",
    "aspectRatio": "1100 / 628"
  },
  {
    "flip": false,
    "meta": "Quicko · Live",
    "title": "P&L Page for Zerodha",
    "sub": "Broker landing page · pnl.page",
    "desc": "Landing page that helps Zerodha users connect their demat account, track profit & loss, download tax-ready reports and share verified P&L with their tax advisor.",
    "tags": [
      "Landing page",
      "Responsive build",
      "SEO"
    ],
    "href": "https://pnl.page/brokers/zerodha",
    "linkLabel": "Visit live site",
    "image": "/work/web/1-zerodha.webp",
    "scrollPage": true
  },
  {
    "flip": true,
    "meta": "Quicko · Live",
    "title": "Capital Gains Tax Calculator",
    "sub": "Interactive tool · quicko.com",
    "desc": "Calculates LTCG and STCG on shares, property, mutual funds and crypto: enter the buy price and sell date to get capital gains tax and indexed cost instantly.",
    "tags": [
      "Calculator",
      "Interactive UI",
      "SEO"
    ],
    "href": "https://quicko.com/tools/capital-gains-tax-calculator",
    "linkLabel": "Visit live site",
    "image": "/work/web/4-quicko-cg.webp",
    "scrollPage": true
  },
  {
    "flip": false,
    "meta": "Sandbox · Live",
    "title": "Tax API Cost Calculator",
    "sub": "Pricing tool · sandbox.co.in",
    "desc": "Estimates the cost of tax APIs for KYC, Income Tax, TDS and GST: choose a plan, add monthly usage and download a pricing estimate.",
    "tags": [
      "Pricing calculator",
      "Interactive UI",
      "Embedded tool"
    ],
    "href": "https://sandbox.co.in/tools/cost-calculator",
    "linkLabel": "Visit live site",
    "image": "/work/web/5-sandbox-cost.webp",
    "scrollPage": true
  },
  {
    "flip": true,
    "meta": "Quicko · Live",
    "title": "Tax P&L Report, explained",
    "sub": "Long-form guide · pnl.page",
    "desc": "A guide to every sheet of the Tax P&L report: capital gains on shares, mutual funds and real estate, intraday and F&O income, dividends and loss adjustment, with tables and FAQs.",
    "tags": [
      "Content page",
      "Data tables",
      "SEO"
    ],
    "href": "https://pnl.page/guides/understand-tax-pnl-report",
    "linkLabel": "Visit live site",
    "image": "/work/web/2-tax-pnl.webp",
    "scrollPage": true
  },
  {
    "flip": false,
    "meta": "Quicko · Live",
    "title": "Capital Gains Statement, explained",
    "sub": "Long-form guide · pnl.page",
    "desc": "Walks Indian investors through each section of the Capital Gains Statement: STCG and LTCG on equity shares, mutual funds and real estate.",
    "tags": [
      "Content page",
      "Data tables",
      "SEO"
    ],
    "href": "https://pnl.page/guides/understand-capital-gains-statement",
    "linkLabel": "Visit live site",
    "image": "/work/web/3-capital-gains.webp",
    "scrollPage": true
  }
];

export const APP_PROJECTS: ProjectItem[] = [
  {
    "flip": false,
    "meta": "iOS app · Finance",
    "icon": "/work/app/icon-expense.webp",
    "title": "Expense Tracker",
    "sub": "Personal finance, organised into books",
    "desc": "Spending is grouped into expense books such as Personal, Travel and Business, each with its own budget. Add income or an expense in a couple of taps, see the balance, spend and budget used at a glance, and search across every entry.",
    "tags": [
      "Budgets",
      "Expense books",
      "Shortcuts & Back Tap"
    ],
    "note": "Screen recording on iPhone",
    "image": "/work/app/app-expense.webp"
  },
  {
    "flip": true,
    "meta": "iOS app · Privacy",
    "icon": "/work/app/icon-vault.webp",
    "title": "Secret Vault",
    "sub": "A photo vault disguised as a calculator",
    "desc": "It looks and works like an ordinary calculator. Type your secret equation and double-tap % to open a private vault: photos you import are hidden there and can be removed from your photo library.",
    "tags": [
      "Privacy",
      "Equation passcode",
      "Photos access"
    ],
    "note": "Recorded on iPhone with sample photos",
    "image": "/work/app/app-vault.webp"
  },
  {
    "flip": false,
    "meta": "iOS game · Arcade",
    "icon": "/work/app/icon-brick.webp",
    "title": "Brick Breaker",
    "sub": "Arcade game with pixel-art levels",
    "desc": "A fast arcade brick breaker: pixel-art levels, multi-ball power-ups that flood the screen, combos and a live score, with a pause menu and level-by-level progression.",
    "tags": [
      "Game design",
      "Power-ups",
      "Level design"
    ],
    "note": "Gameplay recorded on iPhone",
    "image": "/work/app/app-brick.webp"
  },
  {
    "flip": true,
    "meta": "iOS app · Utility",
    "icon": "/work/app/icon-dice.webp",
    "title": "Dice",
    "sub": "A colourful dice roller",
    "desc": "Roll several dice at once: each die fills its own block of colour and the total updates instantly, so a board-game night needs nothing but a phone.",
    "tags": [
      "Utility",
      "Minimal UI",
      "Tap to roll"
    ],
    "note": "Screen recording on iPhone",
    "image": "/work/app/app-dice.webp"
  }
];

export const UIUX_PROJECTS: ProjectItem[] = [
  {
    "flip": false,
    "meta": "Product design",
    "title": "Cliq",
    "sub": "Affiliate management · self-hosted SaaS",
    "desc": "A full affiliate platform a company runs on its own servers. Admins see revenue, commission, signups and purchases, top-promoter leaderboards and a daily chart; promoters get their own dashboard to create and track referral links. Fully white-label, so each company runs it under its own brand.",
    "tags": [
      "SaaS dashboard",
      "Data visualisation",
      "White-label"
    ],
    "note": "Admin and promoter screens, shown under three client brands",
    "image": "/work/uiux/ux-cliq.webp"
  },
  {
    "flip": true,
    "meta": "Figma prototype",
    "title": "Prime Hostel",
    "sub": "Hotel booking · web app design",
    "desc": "A booking flow from search to reservation: location and date pickers, hotel listings with filters, a property page with gallery, facilities, reviews and a price breakdown, plus login and sign-up.",
    "tags": [
      "User flow",
      "Interactive prototype",
      "Booking UX"
    ],
    "note": "Prototype walkthrough recorded in Figma",
    "image": "/work/uiux/ux-1.webp"
  },
  {
    "flip": false,
    "meta": "Figma prototype",
    "title": "WeBuildTech",
    "sub": "AI agency · website design",
    "desc": "A bold, dark landing page for an AI product studio: a 3D mascot hero, service cards, cloud partners, a technology wall, case studies and a project enquiry call to action.",
    "tags": [
      "Landing page",
      "Visual design",
      "Brand look"
    ],
    "note": "Prototype walkthrough recorded in Figma",
    "image": "/work/uiux/ux-2.webp"
  },
  {
    "flip": true,
    "meta": "Figma prototype",
    "title": "Jordan One Take 4",
    "sub": "Product page · e-commerce concept",
    "desc": "A product page concept where each colourway flies in with smart-animate transitions, with oversized type, colour swatches, size select and add to cart.",
    "tags": [
      "E-commerce",
      "Smart animate",
      "Product showcase"
    ],
    "note": "Prototype walkthrough recorded in Figma",
    "image": "/work/uiux/ux-3.webp"
  },
  {
    "flip": false,
    "meta": "Quicko · Live",
    "title": "P&L Page for Zerodha",
    "sub": "Designed and shipped · pnl.page",
    "desc": "Designed end to end: the dark trading-terminal look, a clear hero with the product shown in context, and the sections that explain P&L, tax reports and accrual summaries.",
    "tags": [
      "UI design",
      "Design to build",
      "Live product"
    ],
    "href": "https://pnl.page/brokers/zerodha",
    "linkLabel": "Visit live site",
    "image": "/work/uiux/ux-pnl.webp",
    "scrollPage": true
  }
];

export const GRAPHIC_WORLDS: GraphicWorld[] = [
  {
    "key": "qodoro",
    "index": 0,
    "style": "--wbg:#1A1818;--wfg:#E8E4E0;--wacc:#C4B0B0",
    "label": "Qodoro Realty",
    "num": "01",
    "category": "Social campaign · Real estate",
    "nameText": "Qodoro Realty",
    "nameItalic": "Realty",
    "desc": "Posts for a real-estate brand built on warm tones, editorial type and calm architecture and interiors, selling a feeling of home rather than square feet.",
    "tags": [
      "Editorial layouts",
      "Instagram posts",
      "Brand guidelines"
    ],
    "prints": [
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-1.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-16.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-17.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-26.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-27.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-31.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-32.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-center.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/qod-left.webp",
        "w": 800,
        "h": 1000
      }
    ]
  },
  {
    "key": "himspring",
    "index": 1,
    "style": "--wbg:#E8E4E0;--wfg:#1A1818;--wacc:#6B4F4F",
    "label": "Himspring",
    "num": "02",
    "category": "Social campaign · Premium water",
    "nameText": "Himspring",
    "nameItalic": "Himspring",
    "desc": "A social campaign for a premium Himalayan water brand: cool light, clean headlines and quiet details that make a bottle of water feel like luxury.",
    "tags": [
      "Art direction",
      "Instagram posts",
      "Brand voice"
    ],
    "prints": [
      {
        "ar": 0.8,
        "src": "/work/graphic/him-27.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-28.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-31.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-32.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-33.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-37.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-43.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-44.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-45.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-47.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/him-49.webp",
        "w": 800,
        "h": 1000
      }
    ]
  },
  {
    "key": "kallisto",
    "index": 2,
    "style": "--wbg:#C4B0B0;--wfg:#1A1818;--wacc:#4A3C3C",
    "label": "Kallisto Miorah",
    "num": "03",
    "category": "Posts & stories · Fashion",
    "nameText": "Kallisto Miorah",
    "nameItalic": "Miorah",
    "desc": "Posts and stories for a contemporary womenswear label: fashion-editorial layouts, product callouts and shop-the-look stories in soft, editorial tones.",
    "tags": [
      "Fashion editorial",
      "Posts & stories",
      "Product callouts"
    ],
    "prints": [
      {
        "ar": 0.8,
        "src": "/work/graphic/kal-post-1.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/kal-2.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/kal-post-2.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 1,
        "src": "/work/graphic/kal-post-3.webp",
        "w": 1000,
        "h": 1000
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/kal-post-4.webp",
        "w": 800,
        "h": 1000
      },
      {
        "ar": 0.562,
        "src": "/work/graphic/kal-story-2.webp",
        "w": 562,
        "h": 1000
      },
      {
        "ar": 0.562,
        "src": "/work/graphic/kal-story-4.webp",
        "w": 562,
        "h": 1000
      },
      {
        "ar": 0.562,
        "src": "/work/graphic/kal-story-7.webp",
        "w": 562,
        "h": 1000
      },
      {
        "ar": 0.562,
        "src": "/work/graphic/kal-story-8.webp",
        "w": 562,
        "h": 1000
      },
      {
        "ar": 0.562,
        "src": "/work/graphic/kal-story-9.webp",
        "w": 562,
        "h": 1000
      }
    ]
  },
  {
    "key": "wbt",
    "index": 3,
    "style": "--wbg:#6B5C5C;--wfg:#F3EEEC;--wacc:#E8D6D6",
    "label": "WeBuildTech",
    "num": "04",
    "category": "Carousels · AI company",
    "nameText": "WeBuildTech",
    "desc": "Swipe-through explainers for an AI company on crowd safety at railways, smarter stadiums, AI in EdTech and the Mahakumbh. Click a stack to swipe through it.",
    "tags": [
      "Carousels",
      "Information design",
      "Storytelling"
    ],
    "prints": [
      {
        "ar": 0.8,
        "src": "/work/graphic/wbt-railway-1.webp",
        "w": 800,
        "h": 1000,
        "title": "AI in Railway",
        "badge": "Carousel · 6 slides",
        "slides": [
          "/work/graphic/wbt-railway-1.webp",
          "/work/graphic/wbt-railway-2.webp",
          "/work/graphic/wbt-railway-3.webp",
          "/work/graphic/wbt-railway-4.webp",
          "/work/graphic/wbt-railway-5.webp",
          "/work/graphic/wbt-railway-6.webp"
        ]
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/wbt-stadium-1.webp",
        "w": 800,
        "h": 1000,
        "title": "AI in Stadium",
        "badge": "Carousel · 7 slides",
        "slides": [
          "/work/graphic/wbt-stadium-1.webp",
          "/work/graphic/wbt-stadium-2.webp",
          "/work/graphic/wbt-stadium-3.webp",
          "/work/graphic/wbt-stadium-4.webp",
          "/work/graphic/wbt-stadium-5.webp",
          "/work/graphic/wbt-stadium-6.webp",
          "/work/graphic/wbt-stadium-7.webp"
        ]
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/wbt-edtech-1.webp",
        "w": 800,
        "h": 1000,
        "title": "AI in EdTech",
        "badge": "Carousel · 7 slides",
        "slides": [
          "/work/graphic/wbt-edtech-1.webp",
          "/work/graphic/wbt-edtech-2.webp",
          "/work/graphic/wbt-edtech-3.webp",
          "/work/graphic/wbt-edtech-4.webp",
          "/work/graphic/wbt-edtech-5.webp",
          "/work/graphic/wbt-edtech-6.webp",
          "/work/graphic/wbt-edtech-7.webp"
        ]
      },
      {
        "ar": 0.8,
        "src": "/work/graphic/wbt-kumbh-1.webp",
        "w": 800,
        "h": 1000,
        "title": "Mahakumbh",
        "badge": "Carousel · 7 slides",
        "slides": [
          "/work/graphic/wbt-kumbh-1.webp",
          "/work/graphic/wbt-kumbh-2.webp",
          "/work/graphic/wbt-kumbh-3.webp",
          "/work/graphic/wbt-kumbh-4.webp",
          "/work/graphic/wbt-kumbh-5.webp",
          "/work/graphic/wbt-kumbh-6.webp",
          "/work/graphic/wbt-kumbh-7.webp"
        ]
      }
    ]
  },
  {
    "key": "posters",
    "index": 4,
    "style": "--wbg:#1A1818;--wfg:#E8E4E0;--wacc:#C4B0B0",
    "label": "Posters & logos",
    "num": "05",
    "category": "Events · Identity",
    "nameText": "Posters & logos",
    "desc": "Posters for college fests and clubs, festive creatives and logo marks, from bold type-led launches to clean identities.",
    "tags": [
      "Event posters",
      "Logo design",
      "Typography"
    ],
    "prints": [
      {
        "ar": 1.7679558011049723,
        "src": "/work/graphic/pos-theme.webp",
        "w": 1600,
        "h": 905
      },
      {
        "ar": 0.562,
        "src": "/work/graphic/pos-club-showcase.webp",
        "w": 562,
        "h": 1000
      },
      {
        "ar": 0.707,
        "src": "/work/graphic/pos-recruitment-poster.webp",
        "w": 707,
        "h": 1000
      },
      {
        "ar": 1,
        "src": "/work/graphic/pos-wbt-26-jan.webp",
        "w": 1000,
        "h": 1000
      },
      {
        "ar": 1,
        "src": "/work/graphic/logo-foodicted.webp",
        "w": 500,
        "h": 500,
        "dark": true
      },
      {
        "ar": 1.5314285714285714,
        "src": "/work/graphic/logo-wbt-logo.webp",
        "w": 1072,
        "h": 700,
        "dark": true
      },
      {
        "ar": 1,
        "src": "/work/graphic/logo-rishi-photography.webp",
        "w": 500,
        "h": 500,
        "dark": true
      }
    ]
  }
];

export const PHOTO_ITEMS: PhotoItem[] = [
  {
    "id": 0,
    "src": "/work/photo/01.webp",
    "w": 1179,
    "h": 1606,
    "category": "Architecture",
    "alt": "Architecture photograph"
  },
  {
    "id": 1,
    "src": "/work/photo/02.webp",
    "w": 1179,
    "h": 730,
    "category": "Concert",
    "alt": "Concert photograph"
  },
  {
    "id": 2,
    "src": "/work/photo/03.webp",
    "w": 1280,
    "h": 1920,
    "category": "Nature",
    "alt": "Nature photograph"
  },
  {
    "id": 3,
    "src": "/work/photo/04.webp",
    "w": 1280,
    "h": 720,
    "category": "Product",
    "alt": "Product photograph"
  },
  {
    "id": 4,
    "src": "/work/photo/05.webp",
    "w": 7008,
    "h": 4672,
    "category": "Sports",
    "alt": "Sports photograph"
  },
  {
    "id": 5,
    "src": "/work/photo/06.webp",
    "w": 1179,
    "h": 2036,
    "category": "Architecture",
    "alt": "Architecture photograph"
  },
  {
    "id": 6,
    "src": "/work/photo/07.webp",
    "w": 1179,
    "h": 756,
    "category": "Concert",
    "alt": "Concert photograph"
  },
  {
    "id": 7,
    "src": "/work/photo/08.webp",
    "w": 1280,
    "h": 1920,
    "category": "Nature",
    "alt": "Nature photograph"
  },
  {
    "id": 8,
    "src": "/work/photo/09.webp",
    "w": 1280,
    "h": 720,
    "category": "Product",
    "alt": "Product photograph"
  },
  {
    "id": 9,
    "src": "/work/photo/10.webp",
    "w": 1179,
    "h": 765,
    "category": "Sports",
    "alt": "Sports photograph"
  },
  {
    "id": 10,
    "src": "/work/photo/11.webp",
    "w": 1094,
    "h": 1872,
    "category": "Architecture",
    "alt": "Architecture photograph"
  },
  {
    "id": 11,
    "src": "/work/photo/12.webp",
    "w": 1179,
    "h": 750,
    "category": "Concert",
    "alt": "Concert photograph"
  },
  {
    "id": 12,
    "src": "/work/photo/13.webp",
    "w": 1280,
    "h": 1920,
    "category": "Nature",
    "alt": "Nature photograph"
  },
  {
    "id": 13,
    "src": "/work/photo/14.webp",
    "w": 1280,
    "h": 831,
    "category": "Product",
    "alt": "Product photograph"
  },
  {
    "id": 14,
    "src": "/work/photo/15.webp",
    "w": 1179,
    "h": 758,
    "category": "Sports",
    "alt": "Sports photograph"
  },
  {
    "id": 15,
    "src": "/work/photo/16.webp",
    "w": 1145,
    "h": 2002,
    "category": "Architecture",
    "alt": "Architecture photograph"
  },
  {
    "id": 16,
    "src": "/work/photo/17.webp",
    "w": 1179,
    "h": 774,
    "category": "Concert",
    "alt": "Concert photograph"
  },
  {
    "id": 17,
    "src": "/work/photo/18.webp",
    "w": 1280,
    "h": 1920,
    "category": "Nature",
    "alt": "Nature photograph"
  },
  {
    "id": 18,
    "src": "/work/photo/19.webp",
    "w": 1179,
    "h": 769,
    "category": "Sports",
    "alt": "Sports photograph"
  },
  {
    "id": 19,
    "src": "/work/photo/20.webp",
    "w": 1179,
    "h": 1920,
    "category": "Architecture",
    "alt": "Architecture photograph"
  },
  {
    "id": 20,
    "src": "/work/photo/21.webp",
    "w": 1039,
    "h": 727,
    "category": "Concert",
    "alt": "Concert photograph"
  },
  {
    "id": 21,
    "src": "/work/photo/22.webp",
    "w": 1280,
    "h": 831,
    "category": "Nature",
    "alt": "Nature photograph"
  },
  {
    "id": 22,
    "src": "/work/photo/23.webp",
    "w": 1129,
    "h": 1453,
    "category": "Sports",
    "alt": "Sports photograph"
  },
  {
    "id": 23,
    "src": "/work/photo/24.webp",
    "w": 1179,
    "h": 2051,
    "category": "Architecture",
    "alt": "Architecture photograph"
  },
  {
    "id": 24,
    "src": "/work/photo/25.webp",
    "w": 1179,
    "h": 765,
    "category": "Concert",
    "alt": "Concert photograph"
  },
  {
    "id": 25,
    "src": "/work/photo/26.webp",
    "w": 1096,
    "h": 623,
    "category": "Concert",
    "alt": "Concert photograph"
  },
  {
    "id": 26,
    "src": "/work/photo/27.webp",
    "w": 1179,
    "h": 1998,
    "category": "Concert",
    "alt": "Concert photograph"
  },
  {
    "id": 27,
    "src": "/work/photo/28.webp",
    "w": 2160,
    "h": 3840,
    "category": "Concert",
    "alt": "Concert photograph"
  }
];
