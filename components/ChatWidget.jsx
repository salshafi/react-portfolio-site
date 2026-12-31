// ChatWidget.jsx
// Floating chat box. It talks to a Netlify serverless function, which holds
// the API key, so no secret is ever in the browser code.

import { useEffect, useRef, useState } from 'react';
import { REASONS, localAnswer } from '../src/chatFallback';
import ChatText from './ChatText';

const ENDPOINT = '/.netlify/functions/chat';

const starters = [
  'What projects has Sal built?',
  'What is he looking for?',
  'What are his main skills?',
];

const greeting = {
  role: 'assistant',
  content:
    "Hi! I'm an AI assistant for this site. Ask me about Sal's projects, skills or availability.",
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([greeting]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  // Keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, open, busy]);

  async function send(text) {
    const question = text.trim();
    if (!question || busy) return;

    const next = [...messages, { role: 'user', content: question }];
    setMessages(next);
    setInput('');
    setBusy(true);

    try {
      // Skip the local greeting; the API expects the chat to start with the user
      const history = next.filter((m) => m !== greeting && !m.error);
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      let data = {};
      try {
        data = await res.json();
      } catch {
        // A non-JSON reply usually means the function is not deployed here
        // (for example when running only `npm run dev` on a laptop).
      }
      if (!res.ok || !data.reply) {
        const err = new Error(data.error || 'Request failed');
        err.code = data.code || 'upstream';
        throw err;
      }
      setMessages([...next, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      // Say what happened, then still answer from the site's own project data
      const reason = REASONS[err && err.code] || REASONS.upstream;
      setMessages([
        ...next,
        { role: 'assistant', content: `${reason}\n\n${localAnswer(question)}`, error: true },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chat">
      {open && (
        <section className="chat-panel" aria-label="Chat with the portfolio assistant">
          <header className="chat-head">
            <div>
              <strong>Ask about Sal</strong>
              <span className="chat-sub">AI assistant · may make mistakes</span>
            </div>
            <button type="button" className="chat-close" aria-label="Close chat" onClick={() => setOpen(false)}>
              ×
            </button>
          </header>

          <div className="chat-body" role="log" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.role}${m.error ? ' error' : ''}`}>
                {m.role === 'assistant' ? <ChatText text={m.content} /> : m.content}
              </div>
            ))}
            {busy && <p className="bubble assistant typing">Thinking…</p>}
            {messages.length === 1 && (
              <div className="chat-starters">
                {starters.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              type="text"
              value={input}
              maxLength={500}
              placeholder="Type your question…"
              aria-label="Your question"
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={busy || !input.trim()}>
              Send
            </button>
          </form>
        </section>
      )}

      <button type="button" className="chat-fab" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? 'Close' : 'Ask AI'}
      </button>
    </div>
  );
}
