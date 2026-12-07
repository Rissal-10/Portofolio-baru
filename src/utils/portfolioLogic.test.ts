import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUDGETS,
  DOORS,
  SKILLS,
  STORY_CHAPTERS,
  buildMailtoHref,
  buildPhotoWallLayout,
  computeClotheslinePrintHeight,
  computeLeadFit,
  computeStoryProgress,
  detectCurrencyFromTimezone,
  formatCalendarCounter,
  formatClockDate,
  formatClockTime,
  resolveRoute,
  shouldJumpToWorks,
  validateContactStep,
  type ContactFormState,
} from './portfolioLogic';

const baseForm = (): ContactFormState => ({
  service: 'Website or web app',
  currency: 'USD',
  budget: '2',
  timeline: 'Within a month',
  client_type: 'Startup',
  name: 'Alex Morgan',
  email: 'alex@northwind.studio',
  phone: '+1 555 123 4567',
  website: 'northwind.studio',
  project: 'We need a fast, custom marketing site with interactive product previews and CMS integration.',
});

test('calendar counter formats 1-indexed padded pairs', () => {
  assert.equal(formatCalendarCounter(0, SKILLS.length), '01 / 05');
  assert.equal(formatCalendarCounter(4, SKILLS.length), '05 / 05');
});

test('route resolution maps /home, /work, / and all subpages accurately', () => {
  assert.equal(resolveRoute('/'), 'home');
  assert.equal(resolveRoute('/home'), 'home');
  assert.equal(resolveRoute('/work'), 'home');
  assert.equal(resolveRoute('/work/'), 'home');
  assert.equal(resolveRoute('/web-developer/'), 'web-developer');
  assert.equal(resolveRoute('/app-developer'), 'app-developer');
  assert.equal(resolveRoute('/ui-ux-designer/'), 'ui-ux-designer');
  assert.equal(resolveRoute('/graphic-designer'), 'graphic-designer');
  assert.equal(resolveRoute('/photographer/'), 'photographer');
  assert.equal(resolveRoute('/legal/'), 'legal');
  assert.equal(resolveRoute('/unknown-page'), 'home');
});

test('shouldJumpToWorks detects /work path and #works hash', () => {
  assert.equal(shouldJumpToWorks('/work', ''), true);
  assert.equal(shouldJumpToWorks('/work/', ''), true);
  assert.equal(shouldJumpToWorks('/', '#works'), true);
  assert.equal(shouldJumpToWorks('/home', '#works'), true);
  assert.equal(shouldJumpToWorks('/', ''), false);
  assert.equal(shouldJumpToWorks('/home', '#about'), false);
});

test('doors and story chapters preserve expected count and metadata', () => {
  assert.equal(DOORS.length, 5);
  assert.equal(DOORS.filter((d) => !d.secret).length, 4);
  assert.equal(STORY_CHAPTERS.length, 5);
  assert.equal(STORY_CHAPTERS[0].year, 2026);
  assert.equal(STORY_CHAPTERS[4].year, 2022);
});

test('currency detection maps Kolkata, London, and fallback timezones', () => {
  assert.equal(detectCurrencyFromTimezone('Asia/Kolkata'), 'INR');
  assert.equal(detectCurrencyFromTimezone('Asia/Calcutta'), 'INR');
  assert.equal(detectCurrencyFromTimezone('Europe/London'), 'GBP');
  assert.equal(detectCurrencyFromTimezone('America/New_York'), 'USD');
});

test('contact wizard disqualifies questions and under-minimum budgets', () => {
  const qRes = validateContactStep(1, { ...baseForm(), service: 'question' });
  assert.equal(qRes.status, 'stop');
  if (qRes.status === 'stop') {
    assert.equal(qRes.backStep, 1);
  }

  const uRes = validateContactStep(2, { ...baseForm(), currency: 'GBP', budget: 'under' });
  assert.equal(uRes.status, 'stop');
  if (uRes.status === 'stop') {
    assert.match(uRes.title, new RegExp(BUDGETS.GBP[0]));
    assert.equal(uRes.backStep, 2);
  }
});

test('contact wizard step 5 validates name, email, phone, and project length', () => {
  const shortProj = validateContactStep(5, { ...baseForm(), project: 'Too short' });
  assert.equal(shortProj.status, 'error');
  if (shortProj.status === 'error') {
    assert.equal(shortProj.field, 'project');
  }

  const badEmail = validateContactStep(5, { ...baseForm(), email: 'not-an-email' });
  assert.equal(badEmail.status, 'error');
  if (badEmail.status === 'error') {
    assert.equal(badEmail.field, 'email');
  }

  const ok = validateContactStep(5, baseForm());
  assert.equal(ok.status, 'ok');
});

test('lead fit grading and mailto formatting work deterministically', () => {
  assert.equal(computeLeadFit('2', 'Startup', 'Within a month'), 'A');
  assert.equal(computeLeadFit('1', 'Personal project', 'Just exploring'), 'C');
  const mailto = buildMailtoHref('muhrizaldhanidarmawan@gmail.com', baseForm());
  assert.ok(mailto.startsWith('mailto:muhrizaldhanidarmawan@gmail.com?subject='));
  assert.ok(mailto.includes('Hi%20Muhamad%20Rizaldhani'));
  assert.ok(mailto.includes('Alex%20Morgan'));
});

test('clock formatting and story scroll progress stay bounded', () => {
  const d = new Date(2026, 11, 7, 14, 19);
  assert.equal(formatClockTime(d), '2:19pm');
  assert.equal(formatClockDate(d), '7 December, 2026');
  assert.equal(computeStoryProgress(50, 100, 500), 0);
  assert.equal(computeStoryProgress(300, 100, 500), 0.5);
  assert.equal(computeStoryProgress(900, 100, 500), 1);
});

test('clothesline print height stays bounded across desktop and mobile viewports', () => {
  const desktop = computeClotheslinePrintHeight(900, 72, 160, 1440);
  assert.ok(desktop >= 150 && desktop <= 560);
  const compact = computeClotheslinePrintHeight(520, 64, 240, 390);
  assert.equal(compact, 150);
  const tallDesktop = computeClotheslinePrintHeight(1600, 72, 120, 1920);
  assert.equal(tallDesktop, 560);
});

test('photo wall layout places all photos without overlap and exceeds viewport for seamless tiling', () => {
  const sample = Array.from({ length: 28 }, (_, i) => ({
    id: i + 1,
    w: i % 3 === 0 ? 1200 : 800,
    h: i % 3 === 0 ? 800 : 1100,
  }));
  const layout = buildPhotoWallLayout(sample, 1440, 900);
  assert.equal(layout.cells.length, 28);
  assert.ok(layout.tileW >= 1440 + 520);
  assert.ok(layout.tileH >= 900 + 480);

  // Verify no pair of cells overlaps
  for (let i = 0; i < layout.cells.length; i++) {
    const a = layout.cells[i];
    for (let j = i + 1; j < layout.cells.length; j++) {
      const b = layout.cells[j];
      const overlaps =
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y;
      assert.equal(overlaps, false, `cells ${a.id} and ${b.id} should not overlap`);
    }
  }
});

test('door transition math helpers stay bounded, monotonic, and frame-safe', async () => {
  const {
    computeDoorScrollDuration,
    computeDoorZoomScale,
    easeInOutCubic,
    smoothstep,
  } = await import('./doorVeil');

  assert.equal(easeInOutCubic(-0.5), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.5), 1);
  assert.ok(easeInOutCubic(0.25) < easeInOutCubic(0.5));
  assert.ok(easeInOutCubic(0.75) > easeInOutCubic(0.5));

  assert.equal(smoothstep(0.62, 1, 0.5), 0);
  assert.equal(smoothstep(0.62, 1, 0.62), 0);
  assert.equal(smoothstep(0.62, 1, 1), 1);
  assert.ok(smoothstep(0.62, 1, 0.81) > 0.45 && smoothstep(0.62, 1, 0.81) < 0.55);

  assert.equal(computeDoorScrollDuration(0), 0);
  assert.equal(computeDoorScrollDuration(30), 0);
  assert.equal(computeDoorScrollDuration(200), 0.32);
  assert.equal(computeDoorScrollDuration(5000), 0.62);

  assert.ok(computeDoorZoomScale(1440, 900, 180, 460) <= 6.5);
  assert.ok(computeDoorZoomScale(1440, 900, 180, 460) >= 4);
  assert.equal(computeDoorZoomScale(1440, 900, 10, 10), 6.5);
  assert.equal(computeDoorZoomScale(100, 100, 400, 400), 2);
});


