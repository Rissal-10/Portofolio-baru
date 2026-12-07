export type RouteView =
  | 'home'
  | 'web-developer'
  | 'app-developer'
  | 'ui-ux-designer'
  | 'graphic-designer'
  | 'photographer'
  | 'legal';

export type CurrencyCode = 'USD' | 'GBP' | 'INR';

export interface DoorSpec {
  id: number;
  slug: Exclude<RouteView, 'home' | 'legal'>;
  label: string;
  title: string;
  subtitle: string;
  bullets: string[];
  doorColor: string;
  doorDarkColor: string;
  secret?: boolean;
}

export interface StoryChapter {
  year: number;
  when: string;
  title: string;
  org: string;
  bullets: string[];
  isNow?: boolean;
}

export interface ContactFormState {
  service: string;
  currency: CurrencyCode;
  budget: string;
  timeline: string;
  client_type: string;
  name: string;
  email: string;
  phone: string;
  website: string;
  project: string;
}

export const SKILLS = [
  'Web Developer',
  'App Developer',
  'UI/UX Designer',
  'Graphic Designer',
  'Photographer',
] as const;

export const DOORS: DoorSpec[] = [
  {
    id: 0,
    slug: 'web-developer',
    label: 'Web Developer',
    title: 'Web Development',
    subtitle: 'End to end, from sketch to live site',
    bullets: [
      'Discovery & planning',
      'UX & visual design',
      'Front-end & back-end development',
      'Technical SEO & performance',
      'Analytics, launch & ongoing support',
    ],
    doorColor: '#22304a',
    doorDarkColor: '#1c2840',
  },
  {
    id: 1,
    slug: 'app-developer',
    label: 'App Developer',
    title: 'App Development',
    subtitle: 'From the first idea to the app store',
    bullets: [
      'Product scoping & user flows',
      'Interface design',
      'Cross-platform development',
      'Device testing & store launch',
      'Analytics, monitoring & updates',
    ],
    doorColor: '#4a3540',
    doorDarkColor: '#3f2d37',
  },
  {
    id: 2,
    slug: 'ui-ux-designer',
    label: 'UI/UX Designer',
    title: 'UI/UX Design',
    subtitle: 'Research first, pixels second',
    bullets: [
      'Brand & business needs analysis',
      'User & competitor research',
      'Information architecture & flows',
      'Wireframes & high-fidelity UI',
      'Interactive prototypes & testing',
    ],
    doorColor: '#7a8670',
    doorDarkColor: '#66705d',
  },
  {
    id: 3,
    slug: 'graphic-designer',
    label: 'Graphic Designer',
    title: 'Graphic Design',
    subtitle: 'Visual content true to the brand',
    bullets: [
      'Brand, audience & tone analysis',
      'Built around brand guidelines',
      'Posters & social media creatives',
      'Strong type & clear hierarchy',
      'Every format each platform needs',
    ],
    doorColor: '#a4552c',
    doorDarkColor: '#8c4826',
  },
  {
    id: 4,
    slug: 'photographer',
    label: 'Photographer',
    title: 'Photography',
    subtitle: 'The eye behind every layout',
    bullets: ['Architecture, concerts & sport', 'Nature & product', 'Light & composition first'],
    doorColor: '#262523',
    doorDarkColor: '#201f1d',
    secret: true,
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    year: 2026,
    when: 'Oct 2026 — Now',
    title: 'Independent freelancer',
    org: 'Working for myself, remote-first',
    bullets: [
      'Websites, iOS apps, interfaces and brand creatives, carried from the first sketch to launch.',
      'Working directly with clients, wherever they are.',
    ],
    isNow: true,
  },
  {
    year: 2026,
    when: 'Jul 2026 — Sep 2026',
    title: 'Graphic designer',
    org: 'Himspring LLC',
    bullets: [
      'Managed visual content across social media handles for real estate, luxury water bottle and clothing brands.',
      'Designed social media creatives, stories and carousels in Adobe Illustrator, keeping every brand consistent across platforms.',
    ],
  },
  {
    year: 2026,
    when: 'Jan 2026 — Jun 2026',
    title: 'UI/UX designer',
    org: 'Quicko Pvt Ltd, Ahmedabad',
    bullets: [
      'Designed website interfaces and user experiences in Figma, focused on usability, visual clarity and function.',
      'Built no-code web pages and interactive financial tools in Framer, turning designs into working products.',
    ],
  },
  {
    year: 2025,
    when: 'Jan 2025 — May 2025',
    title: 'Graphic designer intern',
    org: 'WBT, Delhi · Remote',
    bullets: [
      'Designed pitch decks and presentations that communicate ideas and business concepts clearly.',
      'Created social media creatives and visual assets for branding, marketing and digital communication.',
    ],
  },
  {
    year: 2022,
    when: 'Jul 2022 — May 2026',
    title: 'B.Tech, Computer Science',
    org: 'Pandit Deendayal Energy University (PDEU)',
    bullets: [
      'Four years of computer science: where it all started, with code in the classroom and design on the side.',
      'Graduated in May 2026, with internships and real projects already under way.',
    ],
  },
];

export const BUDGETS: Record<CurrencyCode, [string, string, string, string, string]> = {
  USD: ['$500', 'Under $500', '$500 – $1,500', '$1,500 – $5,000', '$5,000 or more'],
  GBP: ['£400', 'Under £400', '£400 – £1,200', '£1,200 – £4,000', '£4,000 or more'],
  INR: ['₹45,000', 'Under ₹45,000', '₹45,000 – ₹1.25 lakh', '₹1.25 – ₹4 lakh', '₹4 lakh or more'],
};

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatCalendarCounter(index: number, total: number): string {
  return `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
}

export function formatClockTime(date: Date): string {
  const h = date.getHours();
  return `${h % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
}

export function formatClockDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
}

export function resolveRoute(pathname: string): RouteView {
  const clean = pathname.replace(/\/+$/, '').replace(/^\/+/, '').toLowerCase();
  if (!clean || clean === 'home' || clean === 'work') return 'home';
  if (clean === 'web-developer') return 'web-developer';
  if (clean === 'app-developer') return 'app-developer';
  if (clean === 'ui-ux-designer') return 'ui-ux-designer';
  if (clean === 'graphic-designer') return 'graphic-designer';
  if (clean === 'photographer') return 'photographer';
  if (clean === 'legal') return 'legal';
  return 'home';
}

export function shouldJumpToWorks(pathname: string, hash: string): boolean {
  const clean = pathname.replace(/\/+$/, '').replace(/^\/+/, '').toLowerCase();
  return clean === 'work' || hash.toLowerCase() === '#works';
}

export function getRoutePath(view: RouteView): string {
  return view === 'home' ? '/home' : `/${view}/`;
}

export function detectCurrencyFromTimezone(tz: string): CurrencyCode {
  if (/Calcutta|Kolkata/i.test(tz)) return 'INR';
  if (/^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)/i.test(tz)) return 'GBP';
  return 'USD';
}

export type StepValidationResult =
  | { status: 'ok' }
  | { status: 'error'; message: string; field?: keyof ContactFormState }
  | { status: 'stop'; title: string; message: string; backStep: number };

export function validateContactStep(step: number, data: ContactFormState): StepValidationResult {
  if (step === 1) {
    if (!data.service) {
      return { status: 'error', message: 'Pick the option closest to what you need.' };
    }
    if (data.service === 'question') {
      return {
        status: 'stop',
        title: 'This form is for hiring me',
        message:
          'I keep it for paid client projects, so I can’t answer questions about how this site was made or general advice here. Thanks for stopping by, and for the interest in the work.',
        backStep: 1,
      };
    }
    return { status: 'ok' };
  }

  if (step === 2) {
    if (!data.budget) {
      return { status: 'error', message: 'Choose a budget range.' };
    }
    if (data.budget === 'under') {
      const min = BUDGETS[data.currency]?.[0] ?? '$500';
      return {
        status: 'stop',
        title: `My projects start at ${min}`,
        message:
          'That’s the smallest budget I can do good work for. If your budget changes, I’d be glad to hear from you then.',
        backStep: 2,
      };
    }
    return { status: 'ok' };
  }

  if (step === 3) {
    if (!data.timeline) {
      return { status: 'error', message: 'Choose when you’d like to start.' };
    }
    return { status: 'ok' };
  }

  if (step === 4) {
    if (!data.client_type) {
      return { status: 'error', message: 'Choose who the project is for.' };
    }
    return { status: 'ok' };
  }

  if (step === 5) {
    if (!data.name.trim()) {
      return { status: 'error', message: 'Fill in your name.', field: 'name' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      return { status: 'error', message: 'Check your email address.', field: 'email' };
    }
    if (!/^[\d\s\-+()]{7,20}$/.test(data.phone.trim())) {
      return { status: 'error', message: 'Add a phone number with its country code.', field: 'phone' };
    }
    if (data.project.trim().length < 40) {
      return {
        status: 'error',
        message: 'Tell me a little more about the project (at least a sentence or two).',
        field: 'project',
      };
    }
    return { status: 'ok' };
  }

  return { status: 'ok' };
}

export function computeLeadFit(
  budgetTier: string,
  clientType: string,
  timeline: string
): 'A' | 'B' | 'C' {
  const tier = Number(budgetTier) || 1;
  const fit =
    (tier >= 2 ? 2 : 1) +
    (clientType === 'Personal project' ? 0 : 1) +
    (timeline === 'Just exploring' ? 0 : 1);
  return fit >= 4 ? 'A' : fit === 3 ? 'B' : 'C';
}

export function computeStoryProgress(y: number, firstY: number, lastY: number): number {
  const clamped = Math.min(lastY, Math.max(firstY, y));
  return (clamped - firstY) / Math.max(1, lastY - firstY);
}

export function buildMailtoHref(contactEmail: string, data: ContactFormState): string {
  const tier = Number(data.budget) || 1;
  const budgetLabel = BUDGETS[data.currency][tier + 1] || data.budget;
  const subject = `Project enquiry — ${data.service} (${budgetLabel})`;
  const body = [
    `Hi Muhamad Rizaldhani,`,
    ``,
    `Service: ${data.service}`,
    `Budget: ${budgetLabel} (${data.currency})`,
    `Timeline: ${data.timeline}`,
    `Client type: ${data.client_type}`,
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    data.website ? `Company / Website: ${data.website}` : null,
    ``,
    `Project details:`,
    data.project,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function computeClotheslinePrintHeight(
  viewportHeight: number,
  navHeight: number,
  headHeight: number,
  viewportWidth: number
): number {
  const vh = Math.max(360, viewportHeight - navHeight);
  const mobile = viewportWidth < 768;
  const chromeReserve = mobile ? 110 : 150;
  const maxH = mobile ? 420 : 560;
  return Math.max(150, Math.min(vh - headHeight - chromeReserve, maxH));
}

export interface PhotoWallInput {
  id: number;
  w: number;
  h: number;
}

export interface PhotoWallCell {
  photoIndex: number;
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  fx: number;
  fy: number;
  fr: number;
  fd: number;
  fdl: number;
}

export interface PhotoWallLayout {
  tileW: number;
  tileH: number;
  cells: PhotoWallCell[];
}

export function buildPhotoWallLayout(
  photos: PhotoWallInput[],
  viewportWidth: number,
  viewportHeight: number
): PhotoWallLayout {
  if (photos.length === 0) {
    return { tileW: Math.max(viewportWidth, 1200), tileH: Math.max(viewportHeight, 900), cells: [] };
  }

  const mobile = viewportWidth < 640;
  const baseH = mobile ? 190 : 255;
  const gapX = mobile ? 36 : 60;
  const gapY = mobile ? 48 : 74;

  // Group by orientation so rows share balanced visual proportions
  const landscapes: number[] = [];
  const portraits: number[] = [];
  photos.forEach((p, idx) => {
    if (p.w > p.h * 1.05) landscapes.push(idx);
    else portraits.push(idx);
  });

  const targetPerRow = mobile ? 4 : 7;
  const rows: number[][] = [];
  const pullRow = (bucket: number[], count: number) => {
    if (bucket.length === 0) return;
    rows.push(bucket.splice(0, count));
  };

  let preferLandscape = true;
  while (landscapes.length > 0 || portraits.length > 0) {
    if (preferLandscape && landscapes.length > 0) {
      pullRow(landscapes, Math.max(3, targetPerRow - 1));
    } else if (portraits.length > 0) {
      pullRow(portraits, targetPerRow);
    } else {
      pullRow(landscapes, Math.max(3, targetPerRow - 1));
    }
    preferLandscape = !preferLandscape;
  }

  // Size each item inside its row
  const sizedRows = rows.map((indices, rIdx) => {
    const items = indices.map((photoIndex, cIdx) => {
      const p = photos[photoIndex];
      const ar = p.w / Math.max(1, p.h);
      const scaleVar = 0.92 + (((photoIndex * 7 + rIdx * 3 + cIdx) % 5) * 0.035);
      const isWide = ar > 1.1;
      const h = Math.round(baseH * (isWide ? 0.88 : 1.05) * scaleVar);
      const w = Math.round(h * ar);
      return { photoIndex, id: p.id, w, h };
    });
    const sumW = items.reduce((acc, it) => acc + it.w, 0);
    const maxH = Math.max(...items.map((it) => it.h));
    return { items, sumW, maxH };
  });

  const minRawTileW = Math.max(
    ...sizedRows.map((r) => r.sumW + r.items.length * gapX),
    viewportWidth + (mobile ? 320 : 520)
  );
  const tileW = Math.ceil(minRawTileW);

  const rawTileH = sizedRows.reduce((acc, r) => acc + r.maxH + gapY, 0);
  const tileH = Math.ceil(Math.max(rawTileH, viewportHeight + (mobile ? 320 : 480)));
  const extraYPerRow = (tileH - rawTileH) / Math.max(1, sizedRows.length);

  const cells: PhotoWallCell[] = [];
  let cursorY = Math.round((gapY + extraYPerRow) * 0.5);

  sizedRows.forEach((row, rIdx) => {
    const rowGap = (tileW - row.sumW) / Math.max(1, row.items.length);
    let cursorX = rIdx % 2 === 1 ? rowGap * 0.55 : rowGap * 0.15;

    row.items.forEach((item, cIdx) => {
      const seed = item.photoIndex * 13 + rIdx * 7 + cIdx * 5;
      const jitterY = (((seed % 7) - 3) / 3) * Math.min(18, gapY * 0.25);
      const y = Math.round(cursorY + (row.maxH - item.h) * 0.5 + jitterY);
      const x = Math.round(cursorX);

      cells.push({
        photoIndex: item.photoIndex,
        id: item.id,
        x,
        y,
        w: item.w,
        h: item.h,
        z: 0.96 + (seed % 5) * 0.02,
        fx: ((seed % 9) - 4) * 2.2,
        fy: (((seed * 3) % 9) - 4) * 2.2,
        fr: (((seed * 5) % 7) - 3) * 0.35,
        fd: 11 + (seed % 7),
        fdl: -((seed * 1.7) % 10),
      });

      cursorX += item.w + rowGap;
    });

    cursorY += row.maxH + gapY + extraYPerRow;
  });

  return { tileW, tileH, cells };
}

