import { useEffect, useRef, useState } from 'react';
import {
  BUDGETS,
  buildMailtoHref,
  computeLeadFit,
  detectCurrencyFromTimezone,
  validateContactStep,
  type ContactFormState,
  type CurrencyCode,
} from '../utils/portfolioLogic';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

const CONTACT_EMAIL = ['muhrizaldhanidarmawan', 'gmail.com'].join('@');

function makeInitialState(): ContactFormState {
  let currency: CurrencyCode = 'USD';
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    currency = detectCurrencyFromTimezone(tz);
  } catch {
    currency = 'USD';
  }
  return {
    service: '',
    currency,
    budget: '',
    timeline: '',
    client_type: '',
    name: '',
    email: '',
    phone: '',
    website: '',
    project: '',
  };
}

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<ContactFormState>(makeInitialState);
  const [error, setError] = useState('');
  const [screen, setScreen] = useState<'form' | 'stop' | 'success'>('form');
  const [stopInfo, setStopInfo] = useState({ title: '', message: '', backStep: 1 });
  const [mailtoUrl, setMailtoUrl] = useState('');

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setForm(makeInitialState());
    setError('');
    setScreen('form');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const budgetLabels = BUDGETS[form.currency];

  const handleRadioSelect = (field: 'service' | 'budget' | 'timeline' | 'client_type', value: string) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    setError('');

    setTimeout(() => {
      const check = validateContactStep(step, nextForm);
      if (check.status === 'stop') {
        setStopInfo({ title: check.title, message: check.message, backStep: check.backStep });
        setScreen('stop');
      } else if (check.status === 'ok' && step < 5) {
        setStep((s) => Math.min(5, s + 1));
      }
    }, 160);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateContactStep(step, form);
    if (check.status === 'error') {
      setError(check.message);
      return;
    }
    if (check.status === 'stop') {
      setStopInfo({ title: check.title, message: check.message, backStep: check.backStep });
      setScreen('stop');
      return;
    }

    if (step < 5) {
      setStep((s) => s + 1);
      return;
    }

    // Final submit
    computeLeadFit(form.budget, form.client_type, form.timeline);
    const href = buildMailtoHref(CONTACT_EMAIL, form);
    setMailtoUrl(href);
    setScreen('success');
  };

  return (
    <div
      className="modal open"
      id="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mTitle"
      onClick={onClose}
    >
      <div className="modal__panel" id="mPanel" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="x-btn"
          id="mClose"
          ref={closeBtnRef}
          aria-label="Close"
          onClick={onClose}
        >
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 4l16 16M20 4 4 20" />
          </svg>
        </button>

        {screen === 'form' && (
          <div id="mForm">
            <div className="mhead">
              <p>Hire me</p>
              <h2 id="mTitle">Tell me what you need built.</h2>
              <small className="qz__min">
                Five quick questions. Projects start at <b id="qzMin">{budgetLabels[0]}</b>.
              </small>
            </div>

            <form className="mform" id="reqForm" noValidate onSubmit={handleSubmit}>
              <div className="qz__top" aria-hidden="true">
                <span id="qzStep">{step} of 5</span>
                <span className="qz__bar">
                  <i id="qzBar" style={{ width: `${(step / 5) * 100}%` }} />
                </span>
              </div>

              {step === 1 && (
                <fieldset className="qz" data-step="1">
                  <legend>What do you need?</legend>
                  {[
                    ['Website or web app', 'Website or web app'],
                    ['iOS or mobile app', 'iOS or mobile app'],
                    ['UI/UX design', 'UI/UX design for a product'],
                    ['Brand or graphic design', 'Brand or graphic design'],
                    ['Photography', 'Photography'],
                    ['question', 'I have a question about this website'],
                  ].map(([val, label]) => (
                    <label
                      key={val}
                      className={`qc${val === 'question' ? ' qc--q' : ''}`}
                    >
                      <input
                        type="radio"
                        name="service"
                        value={val}
                        checked={form.service === val}
                        onChange={() => handleRadioSelect('service', val)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="qz" data-step="2">
                  <legend>What&apos;s your budget for this project?</legend>
                  <div className="cur" role="radiogroup" aria-label="Currency">
                    {(['USD', 'GBP', 'INR'] as CurrencyCode[]).map((c) => (
                      <label key={c}>
                        <input
                          type="radio"
                          name="currency"
                          value={c}
                          checked={form.currency === c}
                          onChange={() => setForm((f) => ({ ...f, currency: c }))}
                        />
                        <span>{c === 'USD' ? 'USD $' : c === 'GBP' ? 'GBP £' : 'INR ₹'}</span>
                      </label>
                    ))}
                  </div>
                  {[
                    ['under', budgetLabels[1]],
                    ['1', budgetLabels[2]],
                    ['2', budgetLabels[3]],
                    ['3', budgetLabels[4]],
                  ].map(([val, label]) => (
                    <label key={val} className="qc">
                      <input
                        type="radio"
                        name="budget"
                        value={val}
                        checked={form.budget === val}
                        onChange={() => handleRadioSelect('budget', val)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </fieldset>
              )}

              {step === 3 && (
                <fieldset className="qz" data-step="3">
                  <legend>When do you want to start?</legend>
                  {[
                    ['Within a month', 'Within a month'],
                    ['In 1 to 3 months', 'In 1 to 3 months'],
                    ['Flexible', "I'm flexible"],
                    ['Just exploring', 'Just exploring for now'],
                  ].map(([val, label]) => (
                    <label key={val} className="qc">
                      <input
                        type="radio"
                        name="timeline"
                        value={val}
                        checked={form.timeline === val}
                        onChange={() => handleRadioSelect('timeline', val)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </fieldset>
              )}

              {step === 4 && (
                <fieldset className="qz" data-step="4">
                  <legend>Who is this for?</legend>
                  {[
                    ['Established business', 'An established business'],
                    ['Startup', 'A startup'],
                    ['Agency', 'An agency, for one of its clients'],
                    ['Personal project', 'A personal project'],
                  ].map(([val, label]) => (
                    <label key={val} className="qc">
                      <input
                        type="radio"
                        name="client_type"
                        value={val}
                        checked={form.client_type === val}
                        onChange={() => handleRadioSelect('client_type', val)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </fieldset>
              )}

              {step === 5 && (
                <fieldset className="qz" data-step="5">
                  <legend>Last step: how do I reach you?</legend>
                  <label htmlFor="f-name">
                    <span>Name</span>
                    <input
                      id="f-name"
                      name="name"
                      type="text"
                      required
                      maxLength={80}
                      placeholder="Your name"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, name: e.target.value }));
                        setError('');
                      }}
                    />
                  </label>
                  <label htmlFor="f-email">
                    <span>Work email</span>
                    <input
                      id="f-email"
                      name="email"
                      type="email"
                      required
                      maxLength={120}
                      placeholder="you@company.com"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, email: e.target.value }));
                        setError('');
                      }}
                    />
                  </label>
                  <label htmlFor="f-phone">
                    <span>Phone</span>
                    <input
                      id="f-phone"
                      name="phone"
                      type="tel"
                      required
                      maxLength={20}
                      placeholder="+1 555 123 4567"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, phone: e.target.value }));
                        setError('');
                      }}
                    />
                  </label>
                  <label htmlFor="f-site">
                    <span>
                      Company or website <em>(optional)</em>
                    </span>
                    <input
                      id="f-site"
                      name="website"
                      type="text"
                      maxLength={160}
                      placeholder="northwind.studio"
                      autoComplete="organization"
                      value={form.website}
                      onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                    />
                  </label>
                  <label htmlFor="f-project">
                    <span>About the project</span>
                    <textarea
                      id="f-project"
                      name="project"
                      rows={4}
                      required
                      maxLength={1500}
                      placeholder="What are you building, and what should it achieve? Links help."
                      value={form.project}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, project: e.target.value }));
                        setError('');
                      }}
                    />
                  </label>
                </fieldset>
              )}

              <p className="qz__err" id="qzErr" role="alert">
                {error}
              </p>

              <div className="mform__bot">
                {step > 1 && (
                  <button
                    type="button"
                    className="qz__back"
                    id="mBack"
                    onClick={() => {
                      setError('');
                      setStep((s) => Math.max(1, s - 1));
                    }}
                  >
                    Back
                  </button>
                )}
                <small id="mReply">I reply within one business day.</small>
                <button type="submit" className="pill pill--dark pill--arrow" id="mSend">
                  <span className="pill__in">
                    <span id="mSendLbl">{step === 5 ? 'Write the email' : 'Next'}</span>
                    <span className="pill__badge">
                      <svg
                        aria-hidden="true"
                        focusable="false"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M7 17 17 7M8 7h9v9" />
                      </svg>
                    </span>
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}

        {screen === 'success' && (
          <div className="msuccess" id="mSuccess" role="status" aria-live="polite">
            <div className="msuccess__badge">
              <svg aria-hidden="true" focusable="false" viewBox="0 0 48 48" fill="currentColor">
                <path d="M24 2c2.2 13.8 7.9 19.6 22 22-14.1 2.4-19.8 8.2-22 22-2.2-13.8-7.9-19.6-22-22 14.1-2.4 19.8-8.2 22-22Z" />
              </svg>
            </div>
            <h2 id="mOkT">Almost there</h2>
            <p id="mOkP">
              Your enquiry is ready to send. Open it in your email app below and I&apos;ll reply
              within one business day.
            </p>
            <p className="msuccess__alt">
              Write directly to <a href={mailtoUrl || `mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
            <button type="button" className="pill pill--dark" id="mDone" onClick={onClose}>
              <span className="pill__in">Close</span>
            </button>
          </div>
        )}

        {screen === 'stop' && (
          <div className="msuccess" id="mStop" role="status" aria-live="polite">
            <h2 id="mStopT">{stopInfo.title}</h2>
            <p id="mStopP">{stopInfo.message}</p>
            <div className="qz__stopbtns">
              <button
                type="button"
                className="qz__back"
                id="mStopBack"
                onClick={() => {
                  setScreen('form');
                  setStep(stopInfo.backStep);
                }}
              >
                Change my answer
              </button>
              <button type="button" className="pill pill--dark" id="mStopClose" onClick={onClose}>
                <span className="pill__in">Close</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
