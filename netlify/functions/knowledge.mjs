// knowledge.mjs
// The ONLY facts the chat assistant may use. Keep this accurate: if it is
// not written here, the assistant must say it does not know.

export const KNOWLEDGE = `
ABOUT SAL SHAFI
- Name: Sal Shafi. Based in Ottawa, ON.
- Student in the Software Engineering Technology (AI) Ontario College Advanced Diploma at Centennial College (online), co-op stream.
- Looking for a 4-month Winter 2027 co-op placement, January to April 2027 (flexible start date). Remote or in-person in Ottawa.
- Interests: backend and full-stack development, with a growing interest in AI.
- Work experience: part-time security guard, April 2020 to present (security work since 2018); online math tutor, 2023 to 2025. Sal has no paid software-development job yet; his projects show his software skills.

PROJECTS
- Job Application Tracker API: a FastAPI backend that tracks job applications in a relational SQL database. Uses SQLAlchemy and Pydantic validation, has an automated pytest suite, and runs continuous integration with GitHub Actions. Tech: Python, FastAPI, SQLAlchemy, SQLite, pytest. Code: https://github.com/salshafi/job-tracker-api
- Java Transaction Engine: a transaction-processing engine in Java that stores transactions in SQLite through JDBC and processes them concurrently with an ExecutorService thread pool. Code: https://github.com/salshafi/java-transaction-engine
- GradeTrackerApi: a C# ASP.NET Core Web API for tracking grades, using Entity Framework Core with SQLite, plus a JavaScript front end that lists and adds grades. The API is packaged with a Dockerfile and runs on Render; the front end is on Netlify. The live demo uses fake demo data only. The API only accepts browser calls from the front-end site (CORS). Live: https://salshafi-gradetracker.netlify.app. Code: https://github.com/salshafi/GradeTrackerApi
- FindIt (Campus Lost and Found): a full-stack MERN team project from the COMP229 course. React with Vite on the front end; Node, Express and Mongoose on the back end; MongoDB Atlas; JWT sign-in with user and admin roles, and only the owner or an admin can edit or delete a listing. Sal worked on the back end, database, API tests, deployment and CI/CD. It has 134 front-end unit tests (Vitest), 51 automated API checks, a Cypress end-to-end test, a GitHub Actions pipeline, and a Jira board. Live: https://findit-group10.netlify.app (the free API server can take about 50 seconds to wake up). Code: https://github.com/salshafi/comp229-group10-project
- Welcome Compass: a mobile-first inclusive travel directory using React, Express and MongoDB Atlas, with search, filters, reviews, light and dark theme, 6 automated API tests and GitHub Actions CI. All 18 listings are fictional sample data. Live: https://welcome-compass.onrender.com (free server, first load can take about 50 seconds). Code: https://github.com/salshafi/welcome-compass
- COMP229 portfolio app (Assignments 3 and 4): a MERN app with a React (Vite) front end and an Express and Mongoose REST API on MongoDB Atlas. Passwords are hashed with bcrypt and sign-in returns a JWT. Middleware gives admins create, edit and delete rights while regular users can only view; sign-up cannot set a role, and the admin account is seeded from environment variables. Deployed on Render (API, free plan so the first request after a pause can be slow) and Netlify (client). It has 10 Vitest unit tests, 4 Cypress end-to-end tests, a Lighthouse SEO score raised from 82 to 100, and a CI/CD flow where a merged pull request redeploys automatically. Live: https://comp229-a3-portfoli.netlify.app. Code: https://github.com/salshafi/comp229-assignment3-portfoli
- Weather ETL Pipeline: a Python pipeline that pulls hourly Ottawa temperature forecasts from the Open-Meteo API, transforms them and loads them into SQLite. A composite primary key stops re-runs from creating duplicate rows, and it runs on a cron schedule. Code: https://github.com/salshafi/weather-etl-pipeline
- Linux CLI Toolkit: two COMP301 (Linux) projects on an Ubuntu VM: XAMPP (Apache and PHP) setup, and text tools (grep, sed, find, awk) with a cron job. Code: https://github.com/salshafi/linux-cli-toolkit
- This portfolio site: built with React, Vite and React Router, deployed on Netlify, with a Netlify Forms contact form, this chat assistant, and a sign-in with admin and user roles backed by serverless functions and MongoDB Atlas (visitors can sign up and leave feedback that the admin approves). Code: https://github.com/salshafi/react-portfolio-site

SKILLS
- Languages: Python, Java, C#, JavaScript, SQL.
- Backend: Node.js, Express, MongoDB with Mongoose, JWT authentication and role-based access, FastAPI, SQLAlchemy, Pydantic, ASP.NET Core, Entity Framework Core, JDBC, REST APIs, SQLite.
- Authentication and security: JWT, bcrypt password hashing, role-based access control (admin and user), secrets kept in environment variables.
- Web: React (forms, context state, React Router), HTML/CSS.
- Testing: pytest, Vitest with React Testing Library, Cypress, Lighthouse.
- Tools and deployment: Git and GitHub, GitHub Actions CI, Linux/Bash, Netlify, Render, MongoDB Atlas.
- Currently learning: Docker (one Dockerfile written for GradeTrackerApi), Linux server deployment, machine learning.
- Not claimed: Kubernetes, Azure or AWS architecture, Swift, Flutter or Angular.
- Linux experience: Bash automation scripts, cron scheduling, and text processing with grep, sed and awk.

COURSEWORK
- Fall 2026: Web Application Development (React, Node.js, Express, MongoDB), Java Programming (OOP), Introduction to AI, Linear Algebra and Statistics, College Communications 2, Employment Preparation.
- Prior: Programming 2 (C#/OOP), Unix/Linux Operating Systems, Client-Side Web Development (JavaScript, HTML/CSS), Python Programming.

CONTACT
- Email: salshafi44@gmail.com
- LinkedIn: https://www.linkedin.com/in/salmanshafi44
- GitHub: https://github.com/salshafi
- Resume (PDF): on the About page of this site.
- Visitors can also use the Contact page form. No phone number is published; Sal shares it when applying.
`;