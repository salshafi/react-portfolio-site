import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localAnswer } from '../src/chatFallback.js';
import { projects } from '../src/projectsData.js';

test('answers about a named project from the project list', () => {
  const a = localAnswer('Tell me about FindIt');
  assert.match(a, /FindIt/);
  assert.match(a, /findit-group10\.netlify\.app/);
});

test('answers about availability and skills without the AI service', () => {
  assert.match(localAnswer('is he available for a co-op?'), /Winter 2027/);
  assert.match(localAnswer('what languages does he use'), /Python/);
});

test('unknown questions point to the Contact page instead of guessing', () => {
  assert.match(localAnswer('what is the weather'), /Contact page/);
});

test('every built-in project has valid https links and a field', () => {
  for (const p of projects) {
    assert.ok(p.fields?.length, `${p.id} needs fields`);
    for (const url of [p.repo, p.live].filter(Boolean)) assert.match(url, /^https:\/\//, `${p.id} link`);
  }
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length, 'ids are unique');
});
