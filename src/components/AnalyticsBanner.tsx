import { useState } from 'react';

interface AnalyticsBannerProps {
  onOpenLegal: () => void;
}

const STORAGE_KEY = 'rishi-analytics';

export function AnalyticsBanner({ onOpenLegal }: AnalyticsBannerProps) {
  const [visible, setVisible] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved !== 'yes' && saved !== 'no';
    } catch {
      return false;
    }
  });

  if (!visible) return null;

  const choose = (val: 'yes' | 'no') => {
    try {
      localStorage.setItem(STORAGE_KEY, val);
    } catch {
      // ignore storage failure
    }
    setVisible(false);
  };

  return (
    <div className="ck" id="ck" role="region" aria-label="Analytics choice">
      <p>
        May I count your visit with Google Analytics? It sets cookies.{' '}
        <a
          href="/legal/"
          onClick={(e) => {
            e.preventDefault();
            onOpenLegal();
          }}
        >
          Details
        </a>
      </p>
      <div>
        <button type="button" data-ck="no" onClick={() => choose('no')}>
          No thanks
        </button>
        <button type="button" data-ck="yes" onClick={() => choose('yes')}>
          Allow
        </button>
      </div>
    </div>
  );
}
