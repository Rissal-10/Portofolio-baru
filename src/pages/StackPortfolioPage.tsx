import { APP_PROJECTS, UIUX_PROJECTS, WEB_PROJECTS, type ProjectItem } from '../data/portfolioData';

interface StackPortfolioPageProps {
  kind: 'web-developer' | 'app-developer' | 'ui-ux-designer';
  onBackToDoors: () => void;
}

const PAGE_META: Record<
  StackPortfolioPageProps['kind'],
  { title: string; lead: string; projects: ProjectItem[]; device: 'monitor' | 'phone' }
> = {
  'web-developer': {
    title: 'Web Development',
    lead: 'Websites, landing pages and interactive tools, built end to end: from layout and interaction to responsive front-end, SEO and launch.',
    projects: WEB_PROJECTS,
    device: 'monitor',
  },
  'app-developer': {
    title: 'App Development',
    lead: 'Native iOS apps, designed and built end to end: from the first screen and the small interactions to the details that make an app feel at home on iPhone.',
    projects: APP_PROJECTS,
    device: 'phone',
  },
  'ui-ux-designer': {
    title: 'UI/UX Design',
    lead: 'Interfaces researched, structured and prototyped: from user flows and wireframes to polished, interactive designs ready to build.',
    projects: UIUX_PROJECTS,
    device: 'monitor',
  },
};

export function StackPortfolioPage({ kind, onBackToDoors }: StackPortfolioPageProps) {
  const { title, lead, projects, device } = PAGE_META[kind];

  return (
    <main className="subpage-shell sub-stack" style={{ paddingTop: 'var(--bar-h, 56px)' }}>
      <div className="wrap">
        <button type="button" className="backd show" onClick={onBackToDoors}>
          ← <span>Back to the doors</span>
        </button>

        <section className="intro">
          <h1>{title}</h1>
          <div>
            <p>{lead}</p>
            <span className="count">{String(projects.length).padStart(2, '0')} Selected Works</span>
          </div>
        </section>

        <section className="stack" id="stack" aria-label="Projects">
          {projects.map((p, idx) => (
            <article
              key={p.title}
              className={`card seen${p.flip ? ' flip' : ''}`}
              style={{ '--i': idx } as React.CSSProperties}
              aria-labelledby={`proj-${idx}`}
            >
              <div className="card__in">
                <div className="card__info">
                  {p.icon ? (
                    <div className="app">
                      <img
                        src={p.icon}
                        alt=""
                        width={58}
                        height={58}
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                      <p className="card__meta">
                        <span>{p.meta}</span>
                      </p>
                    </div>
                  ) : (
                    <p className="card__meta">
                      <span>{p.meta}</span>
                    </p>
                  )}

                  <h2 id={`proj-${idx}`}>{p.title}</h2>
                  <p className="sub">{p.sub}</p>
                  <p className="desc">{p.desc}</p>

                  <ul className="tags">
                    {p.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>

                  {p.href ? (
                    <a className="visit" href={p.href} target="_blank" rel="noopener noreferrer">
                      {p.linkLabel || 'Visit live site'}
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M7 17 17 7M8 7h9v9" />
                      </svg>
                    </a>
                  ) : p.note ? (
                    <span className="note">{p.note}</span>
                  ) : null}
                </div>

                <div className="stage" aria-hidden="true">
                  {device === 'phone' ? (
                    <div className="phone">
                      <div className="phone__body">
                        <i className="phone__btn l" style={{ top: '19%', height: '4%' }} />
                        <i className="phone__btn l" style={{ top: '26%', height: '7.5%' }} />
                        <i className="phone__btn l" style={{ top: '35%', height: '7.5%' }} />
                        <i className="phone__btn r" style={{ top: '28%', height: '11%' }} />
                        <div className="phone__screen">
                          {p.image && (
                            <img
                              src={p.image}
                              alt={p.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              referrerPolicy="no-referrer"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mon">
                      <div className="mon__body">
                        <div className="mon__screen" style={{ '--ar': '16 / 10' } as React.CSSProperties}>
                          {p.image && (
                            <img
                              src={p.image}
                              alt={p.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              referrerPolicy="no-referrer"
                            />
                          )}
                        </div>
                      </div>
                      <div className="mon__neck" />
                      <div className="mon__foot" />
                    </div>
                  )}
                </div>
              </div>
              <div className="card__dim" />
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
