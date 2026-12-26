// chatFallback.js
// If the AI service is down or out of free quota, the chat box still answers
// from the project list on this site, so a recruiter never sees a dead end.
// It only repeats facts that are already shown on the Projects page.

import { projects } from './projectsData.js';

const CONTACT = 'You can also email salshafi44@gmail.com or use the Contact page.';

export const REASONS = {
  not_configured: 'The AI service is not switched on for this site yet.',
  bad_key: 'The AI service is not set up correctly right now.',
  quota: 'The AI service has reached its free limit for now.',
  rate_limited: 'That was a lot of questions in a short time.',
  upstream: 'The AI service is not answering right now.',
};

export function localAnswer(question, list = projects) {
  const q = question.toLowerCase();

  const hits = list.filter((p) => {
    const words = [p.title, ...(p.tech || []), ...(p.fields || [])].join(' ').toLowerCase();
    return words.split(/[^a-z0-9+#.]+/).some((w) => w.length > 2 && q.includes(w));
  });

  if (hits.length > 0) {
    const lines = hits.slice(0, 3).map((p) => `• ${p.title}: ${p.summary.split('. ')[0]}.${p.live ? ` Live: ${p.live}` : ''}`);
    return `Here is what the Projects page says:\n${lines.join('\n')}\n\n${CONTACT}`;
  }
  if (/project|built|work|portfolio/.test(q)) {
    return `Salman's projects include ${list.slice(0, 5).map((p) => p.title).join(', ')}. See the Projects page for links and live demos.`;
  }
  if (/skill|stack|tech|language/.test(q)) {
    return 'Python, Java, C#, JavaScript and SQL; React, Node/Express, FastAPI and ASP.NET Core; Git, GitHub Actions, Linux and testing with pytest, Vitest and Cypress. The Skills page has the details.';
  }
  if (/co-?op|looking|available|hire|job|intern/.test(q)) {
    return `Salman is looking for a 4-month co-op placement in Winter 2027, remote or in Ottawa. ${CONTACT}`;
  }
  return `I can't answer that right now. ${CONTACT}`;
}
