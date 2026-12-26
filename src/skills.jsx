// skills.jsx
// How coursework and projects connect to the fields I am aiming at. Each
// card says what I have actually done and, honestly, what I am still
// learning. Evidence links point to projects you can open.

import { Link } from 'react-router-dom';

const fields = [
  {
    name: 'AI / Machine Learning',
    course: 'COMP237 Introduction to AI, MATH210 Linear Algebra and Statistics',
    done: [
      'Search algorithms (BFS, DFS, uniform cost, A*), Naive Bayes, perceptrons and neural-network basics from COMP237',
      'pandas and scikit-learn models (logistic regression, confusion matrix) from coursework',
      'LLM integration: a Gemini-powered assistant endpoint and this site\'s chat assistant, with the API key kept server-side',
    ],
    learning: 'Building a larger ML project with tests and CI; deep learning beyond the basics.',
    evidence: [['Job Application Tracker API', '/project'], ['This portfolio\'s chat assistant', '/project']],
  },
  {
    name: 'Backend Engineering',
    course: 'COMP229 Web Application Development, COMP228 Java Programming, COMP123 C#',
    done: [
      'REST APIs in Node/Express, FastAPI, ASP.NET Core and Java (JDBC, thread pool)',
      'JWT authentication with user and admin roles; 401 vs 403 handled correctly; owner-or-admin rules',
      'SQL (SQLite) and MongoDB with Mongoose; validation and automated API tests',
    ],
    learning: 'Production databases such as PostgreSQL, caching and background jobs.',
    evidence: [['FindIt', '/project'], ['GradeTrackerApi', '/project'], ['Java Transaction Engine', '/project']],
  },
  {
    name: 'Cloud and DevOps basics',
    course: 'COMP229 (deployment and testing), COMP301 Linux',
    done: [
      'Deployed apps on Render and Netlify with environment variables and MongoDB Atlas',
      'GitHub Actions CI; pull request to merge to automatic redeploy (CI/CD)',
      'A Dockerfile for an ASP.NET Core API; CORS locked to one front-end site',
      'Serverless functions on Netlify',
    ],
    learning: 'Docker in more depth and deploying to a Linux server. I describe this as cloud deployment, not cloud architecture.',
    evidence: [['Portfolio App: Auth, Testing and CI/CD', '/project'], ['GradeTrackerApi', '/project'], ['Live systems', '/systems']],
  },
  {
    name: 'Data',
    course: 'MATH210, self-study in SQL, NumPy and pandas',
    done: [
      'An ETL pipeline: extract from a public API, transform, load into SQLite with a composite key so re-runs do not duplicate rows',
      'Data modelling in relational tables and MongoDB documents',
      'Statistics and linear algebra used in analysis code',
    ],
    learning: 'Database design coursework (COMP122, Winter 2027) and larger analytics projects.',
    evidence: [['Weather ETL Pipeline', '/project'], ['Job Application Tracker API', '/project']],
  },
  {
    name: 'Linux',
    course: 'COMP301 Linux',
    done: [
      'Bash scripts, cron scheduling, and grep, sed, awk and find on an Ubuntu VM',
      'Apache and PHP (XAMPP) setup',
    ],
    learning: 'Deploying a service on a Linux server with a reverse proxy.',
    evidence: [['Linux CLI Toolkit', '/project']],
  },
  {
    name: 'Communication',
    course: 'COMM170 College Communications 2, tutoring, project documentation',
    done: [
      'READMEs with setup steps and live links; test reports; recorded demo walkthroughs',
      'Team work with Git pull requests, a Jira board and an External Design Document',
      'Online math tutoring (2023 to 2025)',
    ],
    learning: 'Presenting technical work to non-technical audiences.',
    evidence: [['FindIt', '/project'], ['Contact me', '/contact']],
  },
];

export default function Skills() {
  return (
    <>
      <h2 className="page-title">Skills by field</h2>
      <p className="page-lead">
        What my courses and projects show for each field I am aiming at, with evidence you can open.
        “Still learning” is listed on purpose.
      </p>
      <div className="grid grid-2">
        {fields.map((f) => (
          <article key={f.name} className="card">
            <h4>{f.name}</h4>
            <p className="muted small">Courses: {f.course}</p>
            <ul className="check-list">
              {f.done.map((d) => <li key={d}>{d}</li>)}
            </ul>
            <p className="small"><strong>Still learning:</strong> {f.learning}</p>
            <div className="link-row">
              {f.evidence.map(([label, to]) => (
                <Link key={label} to={to} className="text-link">{label} →</Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
