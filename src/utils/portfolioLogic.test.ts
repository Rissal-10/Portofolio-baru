import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUDGETS,
  DOORS,
  SKILLS,
  STORY_CHAPTERS,
  buildMailtoHref,
  computeLeadFit,
  computeStoryProgress,
  detectCurrencyFromTimezone,
  formatCalendarCounter,
  formatClockDate,
  formatClockTime,
  resolveRoute,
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

test('route resolution maps /home, / and all subpages accurately', () => {
  assert.equal(resolveRoute('/'), 'home');
  assert.equal(resolveRoute('/home'), 'home');
  assert.equal(resolveRoute('/web-developer/'), 'web-developer');
  assert.equal(resolveRoute('/app-developer'), 'app-developer');
  assert.equal(resolveRoute('/ui-ux-designer/'), 'ui-ux-designer');
  assert.equal(resolveRoute('/graphic-designer'), 'graphic-designer');
  assert.equal(resolveRoute('/photographer/'), 'photographer');
  assert.equal(resolveRoute('/legal/'), 'legal');
  assert.equal(resolveRoute('/unknown-page'), 'home');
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
  const mailto = buildMailtoHref('rishithakor218@gmail.com', baseForm());
  assert.ok(mailto.startsWith('mailto:rishithakor218@gmail.com?subject='));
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
