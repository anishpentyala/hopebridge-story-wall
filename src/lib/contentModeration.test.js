import assert from 'node:assert/strict';
import test from 'node:test';

import { MODERATION_MESSAGE, moderateStoryText } from './contentModeration.js';

test('rejects common attempts to evade word and threat checks', () => {
  for (const content of ['f.u.c.k', 'f u c k', 'FUUUCK', 'sh1t', 'go die', 'k y s', 'b!tch']) {
    const result = moderateStoryText({ content });
    assert.equal(result.isClean, false, content);
    assert.equal(result.reason, MODERATION_MESSAGE);
  }
});

test('checks every text field', () => {
  assert.equal(moderateStoryText({ authorName: 'f.u.c.k' }).isClean, false);
  assert.equal(moderateStoryText({ title: 'go die' }).isClean, false);
  assert.equal(moderateStoryText({ topic: 'k y s' }).isClean, false);
});

test('does not reject words merely containing a blocked sequence', () => {
  for (const content of ['I need assistance', 'A story about Scunthorpe', 'A classic assignment']) {
    assert.equal(moderateStoryText({ content }).isClean, true, content);
  }
});

test('rejects Unicode, zero-width and look-alike evasions', () => {
  const evasions = [
    'ｆｕｃｋ', // fullwidth
    'f​u​ck', // zero-width spaces
    'fúck', // diacritics
    'fuсk', // Cyrillic "с"
    'fuuuck',
    'fuuck',
    'fuck!',
    "I'm going to kill you",
    'im going to kill you'
  ];
  for (const content of evasions) {
    assert.equal(moderateStoryText({ content }).isClean, false, content);
  }
});

test('does not reject ordinary prose with punctuation, numbers or short words', () => {
  const prose = [
    'Hello! I got 3 exams this week... @ school',
    'I felt sad.Me and my mom talked.',
    'From 2019-2020 it was hard',
    'She said it was a hit, but it was a miss',
    'Call 988 or text HOME to 741741 if you need support'
  ];
  for (const content of prose) {
    assert.equal(moderateStoryText({ content }).isClean, true, content);
  }
});

test('does not block first-person distress (the server handles it with support resources)', () => {
  for (const content of ['I want to kill myself', "I don't want to live anymore"]) {
    assert.equal(moderateStoryText({ content }).isClean, true, content);
  }
});
