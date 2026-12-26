// projectsData.js
// One list of projects used by both the Home page (featured) and the
// Projects page (full list). Only real work goes here. A project with a
// public repo gets a `repo` link; private school work is marked as such.

export const projects = [
  {
    id: 'job-tracker-api',
    title: 'Job Application Tracker API',
    image: '/project-jobtracker.png',
    summary:
      'A FastAPI backend that tracks job applications in a relational SQL database. Built with SQLAlchemy and Pydantic validation, with an AI assistant endpoint using Gemini, covered by 27 automated pytest tests that run through GitHub Actions.',
    tech: ['Python', 'FastAPI', 'SQLAlchemy', 'SQLite', 'pytest', 'GitHub Actions'],
    repo: 'https://github.com/salshafi/job-tracker-api',
    featured: true,
  },
  {
    id: 'mern-auth-portfolio',
    title: 'Full-Stack MERN App with JWT Auth',
    image: '/project-mern-auth.png',
    summary:
      'A React (Vite) front end and an Express and Mongoose REST API on MongoDB Atlas. Sign-in uses bcrypt-hashed passwords and JWTs, and middleware lets admins create, edit and delete records while regular users can only view them. Signup cannot set a role and secrets stay out of Git. The API runs on Render and the front end on Netlify.',
    tech: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB Atlas', 'Mongoose', 'JWT', 'bcrypt', 'Render', 'Netlify'],
    note: 'COMP229 course project. The API is on a free plan, so the first request after a pause can take about a minute.',
    repo: 'https://github.com/salshafi/comp229-assignment3-portfoli',
    demo: 'https://comp229-a3-portfoli.netlify.app',
    featured: true,
  },
  {
    id: 'weather-etl-pipeline',
    title: 'Weather ETL Pipeline',
    image: '/project-weather-etl.png',
    summary:
      'A Python pipeline that pulls hourly Ottawa temperature forecasts from the Open-Meteo API, transforms them and loads them into SQLite. A composite primary key keeps re-runs from creating duplicate rows.',
    tech: ['Python', 'Open-Meteo API', 'SQLite', 'ETL'],
    repo: 'https://github.com/salshafi/weather-etl-pipeline',
    featured: true,
  },
  {
    id: 'linux-cli-toolkit',
    title: 'Linux CLI Toolkit',
    image: '/project-linux-toolkit.png',
    summary:
      'Hands-on Linux command-line practice from my COMP301 course, with real terminal output from an Ubuntu VM: XAMPP (Apache and PHP) setup, grep, sed, find and awk on sample data, and a cron job.',
    tech: ['Bash', 'grep', 'sed', 'awk', 'cron', 'XAMPP'],
    repo: 'https://github.com/salshafi/linux-cli-toolkit',
  },
  {
    id: 'java-transaction-engine',
    title: 'Java Transaction Engine',
    image: "/project-java-engine.png",
    summary:
      'A transaction-processing engine in Java that stores transactions in SQLite through JDBC and processes them concurrently with an ExecutorService thread pool.',
    tech: ['Java', 'JDBC', 'SQLite', 'OOP'],
    repo: 'https://github.com/salshafi/java-transaction-engine',
  },
  {
    id: 'gradetracker',
    title: 'GradeTrackerApi',
    image: '/project-gradetracker.png',
    summary:
      'A C# ASP.NET Core Web API for tracking grades, using Entity Framework Core with SQLite, plus a JavaScript front end that lists and adds grades.',
    tech: ['C#', 'ASP.NET Core', 'Entity Framework Core', 'SQLite'],
    repo: 'https://github.com/salshafi/GradeTrackerApi',
  },
  {
    id: 'portfolio',
    title: 'This Portfolio Site',
    image: '/project-portfolio.png',
    summary:
      "The site you're viewing, built with React, Vite and React Router and deployed on Netlify. It has a contact form handled by Netlify Forms and an AI chat assistant that answers questions about my projects through a serverless function.",
    tech: ['React', 'Vite', 'React Router', 'Netlify'],
    repo: 'https://github.com/salshafi/react-portfolio-site',
  },
];