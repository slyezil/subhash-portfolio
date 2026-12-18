import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { IDENTITY, SITE } from '../data/siteConfig';
import ThemeToggle from '../components/ThemeToggle';

// Warm the journey chunk when the visitor shows intent, so "Enter" feels instant.
const prefetchJourney = () => import('./Home');

const CHOICES = [
  {
    to: '/minimal',
    kicker: 'For recruiters',
    title: 'Minimalist',
    cta: 'Open',
    key: '1',
    modifier: 'gw-choice--minimal'
  },
  {
    to: '/journey',
    kicker: 'Interactive',
    title: 'Full portfolio',
    cta: 'Enter',
    key: '2',
    modifier: 'gw-choice--journey',
    onIntent: prefetchJourney
  }
];

const RECRUITER = CHOICES[0];

export default function Gateway() {
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const hit = CHOICES.find((c) => c.key === e.key);
      if (hit) navigate(hit.to);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  return (
    <div className="gateway">
      <Helmet>
        <title>{`${IDENTITY.name} // Portfolio`}</title>
      </Helmet>

      <div className="gw-top">
        <Link to={RECRUITER.to} className="hud-card gw-recruiter" aria-label="For recruiters: open the minimalist résumé view">
          <span className="gw-kicker mono">FOR RECRUITERS</span>
          <span className="gw-recruiter-title">
            {RECRUITER.title} <span aria-hidden="true">→</span>
          </span>
          <kbd className="gw-kbd" aria-label={`Shortcut key ${RECRUITER.key}`}>{RECRUITER.key}</kbd>
        </Link>
        <ThemeToggle />
      </div>

      <div className="gw-inner animate-in">
        <h1 className="glitch gw-name" data-text={IDENTITY.name.toUpperCase()}>
          {IDENTITY.name.toUpperCase()}
        </h1>
        <p className="gw-role mono">
          {IDENTITY.role.toUpperCase()} <span className="gw-sep">·</span> {IDENTITY.focus.toUpperCase()}
        </p>

        <div className="gw-choices gw-choices--single">
          {CHOICES.filter((c) => c !== RECRUITER).map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className={`hud-card gw-choice ${c.modifier}`}
              onMouseEnter={c.onIntent}
              onFocus={c.onIntent}
            >
              <span className="gw-kicker mono">{c.kicker.toUpperCase()}</span>
              <span className="gw-title">{c.title}</span>
              <span className="gw-cta mono">
                {c.cta.toUpperCase()} <span aria-hidden="true">→</span>
                <kbd className="gw-kbd" aria-label={`Shortcut key ${c.key}`}>{c.key}</kbd>
              </span>
            </Link>
          ))}
        </div>

        <p className="gw-foot mono">
          <a href={SITE.socials.github} target="_blank" rel="noreferrer">GITHUB ↗</a>
        </p>
      </div>
    </div>
  );
}
