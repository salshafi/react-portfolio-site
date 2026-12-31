# Sal Shafi – Portfolio Website

A multi-page personal portfolio built with React. It started as a COMP229 (Centennial College) assignment and now includes role-based sign-in, an admin-managed project list, visitor feedback, a live-systems page and an AI chat assistant, all on Netlify serverless functions.

**Live site:** [https://salmanshafi-portfolio.netlify.app](https://salmanshafi-portfolio.netlify.app)

## Pages

- **Home**: introduction and featured projects
- **About / Education / Services**: background, program and what I can build
- **Projects**: every project with live demo and GitHub links, filterable by field (AI/ML, Backend, Cloud, Data, Linux, Full-stack)
- **Skills**: how my courses and projects map to each field, including what I am still learning
- **Systems**: all deployed projects in one place, with a "check all systems" button
- **Contact**: validated form (Netlify Forms) and visitor feedback
- **Sign in / Admin**: accounts with roles (see below)
- **AI chat assistant**: answers questions about my work; falls back to the site's own project data if the AI service is unavailable

## Roles

| Role | Can do |
|---|---|
| Visitor | Read projects and approved feedback |
| User (self sign-up) | Leave feedback; delete their own feedback |
| Admin (site owner) | Add, edit and delete projects; approve or delete any feedback; list accounts |

The server checks the role on every request (401 = not signed in, 403 = not allowed). Passwords are hashed with bcrypt, sessions are JWTs that expire after one day (two hours for admins), five wrong passwords lock an account for 15 minutes, and project links must be https.

## Architecture

```
Browser (React + Vite)
   |-- /.netlify/functions/api   -> JWT auth, projects, feedback -> MongoDB Atlas
   |-- /.netlify/functions/chat  -> Gemini API (key only in Netlify env vars)
   `-- Netlify Forms             -> contact messages
```

If the API or database is unreachable, the Projects page shows the built-in list in `src/projectsData.js`, so the site never loads empty.

## Tech Stack

React 19 · Vite · React Router · Netlify Functions · MongoDB Atlas · JWT · bcrypt · Gemini API · node:test · deployed on Netlify

## Run Locally

```bash
git clone https://github.com/salshafi/react-portfolio-site.git
cd react-portfolio-site
npm install
npm run dev
```

The pages run with `npm run dev`. To also run the serverless functions (sign-in, chat) use the Netlify CLI (`npx netlify dev`) with the environment variables from `.env.example` set in a local `.env` file that is never committed.

## Environment variables (Netlify > Site configuration > Environment variables)

`MONGODB_URI`, `MONGODB_DB` (optional), `JWT_SECRET` (32+ random characters), `GEMINI_API_KEY`, `GEMINI_MODEL` (optional). See `.env.example`.

## Create the admin account (once, on your own computer)

```bash
# PowerShell: set the Atlas connection string for this window only
$env:MONGODB_URI = "your Atlas connection string"
node scripts/seed-admin.mjs you@example.com "a long private password" "Your Name"
```

## Tests

```bash
npm test      # API roles/validation, sign-in lockout and chat fallback
npm run lint
npm run build
```

## Project Structure

```
components/          Layout, Home, Chat widget, Feedback
src/                 Pages, API client, auth context, project data
netlify/functions/   api.mjs, chat.mjs and lib/ (router, store, security)
scripts/             seed-admin.mjs
test/                node:test suites
```

## Roadmap

- Add Docker and CI for the Node projects
- Resume page with versions by field

## Related project

A full-stack MERN app with JWT authentication and admin and user roles: [code](https://github.com/salshafi/comp229-assignment3-portfoli) · [live demo](https://comp229-a3-portfoli.netlify.app)

## Contact

salshafi44@gmail.com · [LinkedIn](https://www.linkedin.com/in/salmanshafi44) · [GitHub](https://github.com/salshafi)