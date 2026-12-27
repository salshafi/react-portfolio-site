// systemsData.js
// The deployed apps listed on the Systems page. One list, used by the page
// and by the server-side status check (which only ever contacts these URLs).

export const systems = [
  { name: 'FindIt (web)', kind: 'React on Netlify', url: 'https://findit-group10.netlify.app' },
  { name: 'FindIt (API)', kind: 'Express on Render', url: 'https://findit-api-group10.onrender.com/api/health' },
  { name: 'Welcome Compass', kind: 'React + Express on Render', url: 'https://welcome-compass.onrender.com' },
  { name: 'Portfolio App (web)', kind: 'React on Netlify', url: 'https://comp229-a3-portfoli.netlify.app' },
  { name: 'Portfolio App (API)', kind: 'Express on Render', url: 'https://comp229-assignment3-portfoli.onrender.com' },
  { name: 'GradeTracker (web)', kind: 'JavaScript on Netlify', url: 'https://salshafi-gradetracker.netlify.app' },
  { name: 'GradeTracker (API)', kind: 'ASP.NET Core in Docker on Render', url: 'https://gradetrackerapi.onrender.com/api/grades' },
];
