// projectsData.js
// Built-in project list. It is always available (so the site works even if
// the database or a free-tier server is asleep). When the admin saves
// projects in the database, those replace this list on the site.
//
// Only real work goes here. `fields` drive the filter chips; `live` is a
// working public demo; `repo` is the public code; `status` is live,
// in-progress or archived.

export const FIELDS = ['AI/ML', 'Backend', 'Cloud', 'Data', 'Linux', 'Full-stack'];

export const projects = [
  {
    id: 'findit',
    title: 'FindIt: Campus Lost & Found',
    image: '/project-findit.png',
    summary:
      'A full-stack MERN team app (COMP229) where students post lost and found items. JWT sign-in with user and admin roles; only the owner or an admin can edit or delete a listing. 134 front-end tests, 51 automated API checks, a Cypress end-to-end test, and a GitHub Actions pipeline that redeploys on merge.',
    note: 'Team project. My part: back end, database, API tests, deployment and CI/CD.',
    tech: ['React', 'Express', 'MongoDB Atlas', 'JWT', 'Vitest', 'Cypress', 'GitHub Actions'],
    repo: 'https://github.com/salshafi/comp229-group10-project',
    live: 'https://findit-group10.netlify.app',
    fields: ['Full-stack', 'Backend', 'Cloud'],
    status: 'live',
    featured: true,
    order: 10,
  },
  {
    id: 'welcome-compass',
    title: 'Welcome Compass',
    image: '/project-welcome.png',
    summary:
      'A mobile-first inclusive travel directory with search, category and feature filters, reviews with validation, an add-place form and a light/dark theme. The Express API has 6 automated tests and a GitHub Actions workflow. All 18 listings are fictional sample data.',
    tech: ['React', 'Express', 'MongoDB Atlas', 'node:test', 'GitHub Actions', 'Render'],
    repo: 'https://github.com/salshafi/welcome-compass',
    live: 'https://welcome-compass.onrender.com',
    fields: ['Full-stack', 'Backend', 'Cloud'],
    status: 'live',
    featured: true,
    order: 20,
  },
  {
    id: 'job-tracker-api',
    title: 'Job Application Tracker API',
    image: '/project-jobtracker.png',
    summary:
      'A FastAPI backend that tracks job applications in a relational SQL database. Built with SQLAlchemy and Pydantic validation, with an AI assistant endpoint using Gemini, covered by 27 automated pytest tests that run through GitHub Actions.',
    tech: ['Python', 'FastAPI', 'SQLAlchemy', 'SQLite', 'pytest', 'GitHub Actions'],
    repo: 'https://github.com/salshafi/job-tracker-api',
    fields: ['Backend', 'AI/ML', 'Data'],
    status: 'live',
    featured: true,
    order: 30,
  },
  {
    id: 'comp229-portfolio-app',
    title: 'Full-Stack MERN App: JWT Auth, Testing and CI/CD',
    image: '/project-mern-auth.png',
    summary:
      'A React (Vite) front end and an Express and Mongoose REST API on MongoDB Atlas. Passwords are hashed with bcrypt, sign-in returns a JWT, and middleware lets admins create, edit and delete records while regular users can only view them. Sign-up cannot set a role and secrets stay out of Git. Deployed on Render and Netlify. 10 Vitest unit tests, 4 Cypress end-to-end tests against the live site, Lighthouse SEO raised from 82 to 100, and a pull request that redeploys automatically when merged.',
    tech: ['React', 'Express', 'MongoDB Atlas', 'JWT', 'Vitest', 'Cypress', 'Lighthouse', 'Render', 'Netlify'],
    repo: 'https://github.com/salshafi/comp229-assignment3-portfoli',
    live: 'https://comp229-a3-portfoli.netlify.app',
    note: 'COMP229 course project. The API is on a free plan, so the first request after a pause can take about a minute.',
    fields: ['Backend', 'Cloud', 'Full-stack'],
    status: 'live',
    featured: true,
    order: 40,
  },
  {
    id: 'gradetracker',
    title: 'GradeTrackerApi',
    image: '/project-gradetracker.png',
    summary:
      'A C# ASP.NET Core Web API for tracking grades, using Entity Framework Core with SQLite and a plain JavaScript front end. The API is packaged with a Dockerfile and runs on Render; the front end is on Netlify and the API only accepts browser calls from that site (CORS). The live demo uses fake data only.',
    tech: ['C#', 'ASP.NET Core', 'Entity Framework Core', 'SQLite', 'Docker', 'Render'],
    repo: 'https://github.com/salshafi/GradeTrackerApi',
    live: 'https://salshafi-gradetracker.netlify.app',
    fields: ['Backend', 'Cloud'],
    status: 'live',
    featured: true,
    order: 50,
  },
  {
    id: 'weather-etl-pipeline',
    title: 'Weather ETL Pipeline',
    image: '/project-weather-etl.png',
    summary:
      'A Python pipeline that pulls hourly Ottawa temperature forecasts from the Open-Meteo API, transforms them and loads them into SQLite. A composite primary key keeps re-runs from creating duplicate rows.',
    tech: ['Python', 'Open-Meteo API', 'SQLite', 'ETL'],
    repo: 'https://github.com/salshafi/weather-etl-pipeline',
    fields: ['Data'],
    status: 'live',
    featured: true,
    order: 60,
  },
  {
    id: 'linux-cli-toolkit',
    title: 'Linux CLI Toolkit',
    image: '/project-linux-toolkit.png',
    summary:
      'Hands-on Linux command-line practice from my COMP301 course, with real terminal output from an Ubuntu VM: XAMPP (Apache and PHP) setup, grep, sed, find and awk on sample data, and a cron job.',
    tech: ['Bash', 'grep', 'sed', 'awk', 'cron', 'XAMPP'],
    repo: 'https://github.com/salshafi/linux-cli-toolkit',
    fields: ['Linux'],
    status: 'live',
    order: 70,
  },
  {
    id: 'java-transaction-engine',
    title: 'Java Transaction Engine',
    image: '/project-java-engine.png',
    summary:
      'A transaction-processing engine in Java that stores transactions in SQLite through JDBC and processes them concurrently with an ExecutorService thread pool.',
    tech: ['Java', 'JDBC', 'SQLite', 'OOP'],
    repo: 'https://github.com/salshafi/java-transaction-engine',
    fields: ['Backend'],
    status: 'live',
    order: 80,
  },
  {
    id: 'portfolio',
    title: 'This Portfolio Site',
    image: '/project-portfolio.png',
    summary:
      'The site you are viewing: React, Vite and React Router on Netlify, with serverless functions. It has sign-in with admin and user roles backed by MongoDB Atlas (admins manage projects and approve visitor feedback), a live-systems status page, and an AI chat assistant that answers questions about my work. API logic has automated tests.',
    tech: ['React', 'Netlify Functions', 'MongoDB Atlas', 'JWT', 'Gemini API', 'node:test'],
    repo: 'https://github.com/salshafi/react-portfolio-site',
    fields: ['Full-stack', 'AI/ML', 'Cloud'],
    status: 'live',
    order: 90,
  },
];
