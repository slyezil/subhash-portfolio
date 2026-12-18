import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { RESUME, SITE, SKILL_ICONS } from '../data/siteConfig';
import { PROJECTS } from '../data/projects';
import useCountUp from '../hooks/useCountUp';
import ProjectCard from '../components/ProjectCard';
import DigitalRain from '../components/DigitalRain';
import ChapterRail from '../components/ChapterRail';
import NeuralNet from '../components/NeuralNet';

const SpinningPyramids = lazy(() => import('../components/SpinningPyramids'));
const FloatingNodes = lazy(() => import('../components/FloatingNodes'));

const HOOK = 'I turn raw logic into living systems.';

function StageFallback({ height }) {
  return (
    <div className="stage-skeleton" style={{ '--stage-h': `${height}px` }} aria-hidden="true">
      <span className="mono">◢◤ LOADING RIG ◥◣</span>
    </div>
  );
}

export default function Home() {
  const [ratingRef, rating] = useCountUp(SITE.stats.rating);

  return (
    <div className="home container">
      <ChapterRail />
      <section className="section hero animate-in" aria-label="Introduction">
        <div className="hero-grid">
          <div className="hero-copy">
            <h1 className="glitch story-hook" data-text={HOOK.toUpperCase()}>
              {HOOK.toUpperCase()}
            </h1>
            <p className="hero-bio">{RESUME.summary}</p>
            <div className="hero-cta">
              <a className="btn btn-primary" href="#works">
                See projects
              </a>
              <a className="btn" href={SITE.socials.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            </div>
          </div>
          <div className="hero-stage">
            <Suspense fallback={<StageFallback height={360} />}>
              <SpinningPyramids height={360} quote={SITE.tagline} />
            </Suspense>
          </div>
        </div>
      </section>

      <div className="rain-divider" aria-hidden="true">
        <DigitalRain height={110} />
      </div>

      <section id="origin" className="section animate-in" aria-label="Competitive programming">
        <header className="section-head">
          <span className="mono">01</span>
          <h2 className="section-title">Competitive programming</h2>
        </header>
        <div className="stats-row">
          <div className="hud-card stat-tile" ref={ratingRef}>
            <div className="stat-label mono">CODEFORCES_RATING</div>
            <div className="stat-value cyan">{rating}</div>
            <a
              className="stat-sub mono"
              href={SITE.socials.codeforces}
              target="_blank"
              rel="noopener noreferrer"
            >
              SPECIALIST // PROFILE ↗
            </a>
          </div>
          <div className="hud-card stat-tile">
            <div className="stat-label mono">GLOBAL_RANK</div>
            <div className="stat-value magenta">{SITE.stats.rank.toUpperCase()}</div>
            <div className="stat-sub mono">ACROSS GLOBAL CONTESTS</div>
          </div>
        </div>
      </section>

      <section id="craft" className="section animate-in" aria-label="Skills">
        <header className="section-head">
          <span className="mono">02</span>
          <h2 className="section-title">Skills</h2>
        </header>
        <div className="skills-grid">
          {SITE.skillCategories.map((cat) => (
            <article key={cat.name} className="hud-card skill-card">
              <h3 className="skill-cat mono">[{cat.name.toUpperCase()}]</h3>
              <ul className="skill-list">
                {cat.skills.map((skill) => (
                  <li key={skill} className="skill-badge">
                    {SKILL_ICONS[skill] && (
                      <img src={SKILL_ICONS[skill]} alt="" width="18" height="18" loading="lazy" />
                    )}
                    {skill}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section id="frontier" className="section animate-in" aria-label="Applied ML">
        <header className="section-head">
          <span className="mono">03</span>
          <h2 className="section-title">Applied ML</h2>
        </header>
        <div className="frontier-grid">
          <div className="hud-card nodes-panel">
            <Suspense fallback={<StageFallback height={430} />}>
              <FloatingNodes height={430} />
            </Suspense>
          </div>
          <article className="hud-card ml-card">
            <h3 className="skill-cat mono">[Applied_ML]</h3>
            <NeuralNet height={240} />
            <p className="ml-copy">
              Beyond the interface: I train small language models and finetune them for specific
              business use cases — compact, private models shaped around real company workflows
              instead of generic chatbots.
            </p>
            <ul className="skill-list">
              <li className="skill-badge">SLM Training</li>
              <li className="skill-badge">Model Finetuning</li>
              <li className="skill-badge">Business-Specific Tuning</li>
              <li className="skill-badge">Local LLM Systems</li>
            </ul>
            <Link className="proj-link mono ml-link" to="/post/building-agentflow">
              See it applied <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>

      <section id="works" className="section animate-in" aria-label="Projects">
        <header className="section-head">
          <span className="mono">04</span>
          <h2 className="section-title">Projects</h2>
        </header>
        <div className="works-grid">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>

      <section id="epilogue" className="section epilogue animate-in" aria-label="Contact">
        <div className="hud-card epi-panel">
          <p className="epi-kicker mono">CONTACT</p>
          <h2 className="epi-title">Get in touch</h2>
          <p className="epi-copy">
            If you&apos;re building something ambitious and need an engineer who cares about both the algorithm and the
            experience — I&apos;d love to hear about it.
          </p>
          <div className="hero-cta center">
            <a className="btn btn-primary" href={`mailto:${SITE.socials.email}`}>
              Email me
            </a>
            <a className="btn" href={SITE.socials.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
