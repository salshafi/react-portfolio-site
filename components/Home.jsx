// Home.jsx
// Landing page: who I am, what I'm looking for, featured work, and
// clear next steps for a recruiter (projects, resume, contact).

import { Link } from 'react-router-dom';
import { safeHref } from '../src/api';
import { useProjects } from '../src/useProjects';

const strengths = [
  {
    title: 'Python & Backend',
    text: 'REST APIs in Python/FastAPI, C#/ASP.NET Core and Node/Express with SQL and MongoDB databases, JWT authentication with admin and user roles, validation and automated tests. Java with JDBC and thread pools.',
  },
  {
    title: 'Linux & Automation',
    text: 'Bash scripting, cron, grep, sed, awk and find on Ubuntu, plus a scheduled ETL pipeline.',
  },
  {
    title: 'AI & Data',
    text: 'A Gemini-powered assistant endpoint, pandas and scikit-learn regression models from COMP237, and pytest with GitHub Actions CI.',
  },
];

export default function Home() {
  const { projects } = useProjects();
  const featured = projects.filter((p) => p.featured);

  return (
    <>
      <section className="hero">
        <img className="hero-photo" src="/profile-photo.jpg" alt="Salman Shafi" />
        <div className="hero-text">
          <span className="pill">
            <span className="dot" /> Seeking a Winter 2027 co-op · Remote or Ottawa, ON
          </span>
          <h2 className="hero-title">
            Hi, I'm <span className="grad">Salman Shafi</span>
          </h2>
          <p className="hero-role">Software Engineering Technology (AI) student at Centennial College</p>
          <p className="hero-lead">
             Software engineering co-op student building Python and Linux tools, REST APIs, full-stack web apps with JWT authentication and data pipelines, with hands-on work in LLM integration and machine learning through my coursework. I write tests, use Git, and document my projects so others can run them.
          </p>
          <div className="btn-row">
            <Link to="/project" className="btn btn-primary">View projects</Link>
            <a href="/Salman_Shafi_Resume.pdf" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Resume (PDF)
            </a>
            <Link to="/contact" className="btn btn-ghost">Get in touch</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <h3 className="section-title">What I work on</h3>
        <div className="grid grid-3">
          {strengths.map((s) => (
            <article key={s.title} className="card">
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h3 className="section-title">Featured projects</h3>
          <Link to="/project" className="text-link">All projects →</Link>
        </div>
        <div className="grid grid-3">
          {featured.map((p) => (
            <article key={p.id} className="card">
              <h4>{p.title}</h4>
              <p>{p.summary}</p>
              <ul className="chips">
                {p.tech.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <div className="link-row">
                {safeHref(p.live) && (
                  <a href={p.live} target="_blank" rel="noopener noreferrer" className="text-link">
                    Live demo →
                  </a>
                )}
                {safeHref(p.repo) && (
                  <a href={p.repo} target="_blank" rel="noopener noreferrer" className="text-link">
                    GitHub →
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
