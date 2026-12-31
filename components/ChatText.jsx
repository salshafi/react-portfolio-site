// ChatText.jsx
// Shows an assistant reply with simple formatting: **bold** and "- " lists.
// It builds normal React elements (no HTML strings), so reply text can never
// inject markup into the page.

function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  );
}

export default function ChatText({ text }) {
  const blocks = [];
  let list = [];

  const flush = () => {
    if (list.length) {
      blocks.push({ type: 'ul', items: list });
      list = [];
    }
  };

  for (const raw of String(text).split('\n')) {
    const line = raw.trim();
    const item = line.match(/^(?:[-*•])\s+(.*)$/);
    if (item) {
      list.push(item[1]);
    } else {
      flush();
      if (line) blocks.push({ type: 'p', text: line });
    }
  }
  flush();

  return blocks.map((b, i) =>
    b.type === 'ul' ? (
      <ul key={i}>
        {b.items.map((t, j) => (
          <li key={j}>{inline(t)}</li>
        ))}
      </ul>
    ) : (
      <p key={i}>{inline(b.text)}</p>
    ),
  );
}
