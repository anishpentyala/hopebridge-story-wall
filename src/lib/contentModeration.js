// Client-side pre-check. This is a UX convenience only: the server
// (functions/_contentModeration.ts) is authoritative and applies further checks
// (AI moderation, contact info, self-harm handling). Keep the blocklist and the
// normalisation below identical to the server so the browser never rejects text
// the server would accept. Self-harm and contact-info screening are deliberately
// NOT done here: those are handled by the server so people in distress are never
// blocked by a generic "unsafe words" message.
const BLOCKED_WORDS = [
  // Profanity and sexually explicit insults
  'fuck', 'fucks', 'fucked', 'fucking', 'fucker', 'fuk', 'fck', 'motherfucker',
  'shit', 'shits', 'shitty', 'bitch', 'bitches', 'biatch', 'bastard', 'bastards',
  'asshole', 'assholes', 'cunt', 'cunts', 'dickhead', 'pussy', 'pussies',
  'slut', 'sluts', 'whore', 'whores',
  // Slurs (kept here rather than shown back to the person submitting)
  'nigger', 'nigga', 'faggot', 'retard', 'spic', 'kike', 'chink', 'wetback',
  'kys'
];

const BLOCKED_PHRASES = [
  'kill yourself', 'kill urself', 'go kill yourself', 'go die', 'i will kill you',
  'im going to kill you', 'rape you', 'kill yourselves', 'hang yourself',
  'i hope you die', 'you should die'
];

const CHARACTER_MAP = {
  '0': 'o', '1': 'i', '2': 'z', '3': 'e', '4': 'a', '5': 's', '6': 'g',
  '7': 't', '8': 'b', '9': 'g', '@': 'a', '$': 's', '!': 'i', '+': 't'
};

// Common look-alikes (Cyrillic / Greek / a few Latin extensions) folded to Latin.
// Fullwidth and other compatibility forms are handled by NFKC.
const CONFUSABLES = {
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ї': 'i',
  'ј': 'j', 'ѕ': 's', 'к': 'k', 'м': 'm', 'н': 'h', 'т': 't', 'в': 'b', 'ԁ': 'd', 'ӏ': 'l',
  'ɡ': 'g', 'ı': 'i', 'ſ': 's',
  'α': 'a', 'β': 'b', 'γ': 'y', 'ε': 'e', 'η': 'n', 'ι': 'i', 'κ': 'k', 'μ': 'u', 'ν': 'v',
  'ο': 'o', 'π': 'n', 'ρ': 'p', 'ς': 's', 'σ': 'o', 'τ': 't', 'υ': 'u', 'χ': 'x', 'ω': 'w'
};

const ZERO_WIDTH = /[­᠎​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;
const COMBINING_MARKS = /[̀-ͯ᪰-᫿᷀-᷿⃐-⃿︠-︯]/g;

const foldBase = (input = '') => Array.from(
  String(input)
    .normalize('NFKC')
    .replace(ZERO_WIDTH, '')
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
).map((character) => CONFUSABLES[character] || character).join('');

// Letters-and-spaces form. With `leet`, digits/symbols map to the letters they imitate.
const toLetters = (base, leet) => {
  const stripped = base.replace(/['’`´]/g, '');
  const mapped = leet
    ? Array.from(stripped).map((character) => CHARACTER_MAP[character] || character).join('')
    : stripped;
  return mapped.replace(/[^a-z]+/g, ' ').trim();
};

// "fuuuck" -> "fuck". Applied to the blocklist too so both sides compare equal.
const collapseRepeats = (text) => text.replace(/(.)\1+/g, '$1');

const BLOCK_TERMS = new Set(BLOCKED_WORDS.map(collapseRepeats));
const BLOCK_PHRASES = BLOCKED_PHRASES.map(collapseRepeats);

const matchesBlocklist = (letters) => {
  const collapsed = collapseRepeats(letters);
  const words = collapsed.split(' ').filter(Boolean);

  if (words.some((word) => BLOCK_TERMS.has(word))) return true;

  const padded = ` ${collapsed} `;
  if (BLOCK_PHRASES.some((phrase) => padded.includes(` ${phrase} `))) return true;

  // Catch spacing/punctuation evasions such as "f u c k" or "f.u.c.k" by joining
  // short consecutive words. Only short words are joined so ordinary prose is
  // not collapsed into false matches.
  for (let start = 0; start < words.length; start += 1) {
    let candidate = '';
    for (let end = start; end < Math.min(words.length, start + 12); end += 1) {
      if (end > start && words[end - 1].length > 4) break;
      candidate += words[end];
      if (end > start && BLOCK_TERMS.has(candidate)) return true;
      if (candidate.length > 16) break;
    }
  }

  return false;
};

const containsBlockedContent = (text) => {
  const base = foldBase(text);
  return [toLetters(base, true), toLetters(base, false)].some(matchesBlocklist);
};

export const MODERATION_MESSAGE = 'It looks like your post may contain offensive or unsafe words. Please revise it and try again.';

export const moderateStoryText = ({ title = '', content = '', authorName = '', topic = '' } = {}) => {
  const combined = `${title} ${content} ${authorName} ${topic}`.trim();
  return containsBlockedContent(combined)
    ? { isClean: false, reason: MODERATION_MESSAGE }
    : { isClean: true, reason: null };
};

export const _moderationInternals = { foldBase, toLetters, collapseRepeats, containsBlockedContent };
