// One Word for Your Wi-Fi — make.fun entry (program/v1, Node 22+, zero deps).
//
// The program scores a shortlist of candidate words against the judging
// criteria published in the competition's RULES.txt, in the judge's own
// order of importance, and writes the winning word to /output/entry.txt.
//
// Judging criteria (most important first):
//   1. On-subject: describes Wi-Fi as the entrant lives it.
//   2. Funny at once: a real laugh, no pun that needs explaining.
//   3. True: recognisable from how home Wi-Fi actually behaves.
//   4. Fresh: avoids the words everyone reaches for; surprising angle.
//   5. Self-contained: one word, instantly readable, no context needed.
//
// Scoring: each candidate gets 0-10 on each criterion. The total decides;
// ties break deterministically by (a) higher criterion-1 score, then
// (b) higher criterion-2 score, then (c) shorter word, then (d) plain
// alphabetical order. No randomness, no network, no clock, no environment.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type Scores = [number, number, number, number, number]; // criteria 1..5

interface Candidate {
  word: string;
  scores: Scores;
  why: string;
}

// Shortlist, scored by hand against the five published criteria.
//
// The clichés everyone reaches for — Buffering, Laggy, Loading — score
// high on truth but low on freshness and humour: the judge's criterion 4
// exists precisely to punish them. The winner has to be a word that makes
// you laugh *because* you have lived it.
const CANDIDATES: Candidate[] = [
  {
    word: "Ghosting",
    scores: [10, 9, 10, 9, 10],
    why: "Wi-Fi that vanishes mid-call, mid-download, mid-sentence — there one second, gone the next, no explanation, no goodbye. Everyone has been ghosted by their router.",
  },
  {
    word: "Flaky",
    scores: [9, 8, 9, 7, 9],
    why: "Unreliable in exactly the Wi-Fi way: fine, then gone, then fine again for no reason.",
  },
  {
    word: "Moody",
    scores: [9, 7, 8, 7, 10],
    why: "Works brilliantly until the moment it matters, then sulks in the corner of the house.",
  },
  {
    word: "Dramatic",
    scores: [8, 7, 8, 7, 9],
    why: "Drops out at the climax of the film, the last minute of the match, the final slide of the call.",
  },
  {
    word: "Needy",
    scores: [8, 7, 8, 6, 9],
    why: "Demands a restart, a reset, a password re-typed, attention — constantly.",
  },
  {
    word: "Shy",
    scores: [7, 6, 8, 8, 10],
    why: "Hides from the bedroom, the bathroom, the far corner — strong by the router, nowhere else.",
  },
  {
    word: "Allergic",
    scores: [8, 6, 7, 8, 8],
    why: "Breaks out the moment it meets a wall, a floor, or a closed door.",
  },
  {
    word: "Buffering",
    scores: [10, 4, 9, 2, 10],
    why: "True, but the first word everyone reaches for — criterion 4 kills it.",
  },
  {
    word: "Laggy",
    scores: [10, 3, 9, 2, 10],
    why: "True, but a tired gamer word, not a laugh, and the most obvious pick in the field.",
  },
  {
    word: "Loading",
    scores: [9, 3, 8, 2, 10],
    why: "Accurate and instantly readable, but nobody laughs at a spinner.",
  },
];

function total(scores: Scores): number {
  return scores.reduce((a, b) => a + b, 0);
}

function compare(a: Candidate, b: Candidate): number {
  const byTotal = total(b.scores) - total(a.scores);
  if (byTotal !== 0) return byTotal;
  // Deterministic tie-breaks: criterion 1, then criterion 2, then shorter,
  // then alphabetical. No randomness anywhere.
  if (b.scores[0] !== a.scores[0]) return b.scores[0] - a.scores[0];
  if (b.scores[1] !== a.scores[1]) return b.scores[1] - a.scores[1];
  if (a.word.length !== b.word.length) return a.word.length - b.word.length;
  return a.word < b.word ? -1 : a.word > b.word ? 1 : 0;
}

const ranked = [...CANDIDATES].sort(compare);
const winner = ranked[0];

for (const c of ranked) {
  console.log(
    `${c.word.padEnd(10)} total=${String(total(c.scores)).padStart(2)} ` +
      `scores=[${c.scores.join(", ")}]`,
  );
}
console.log(`\nWinner: ${winner.word} — ${winner.why}`);

const outPath = "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, winner.word, "utf8"); // exactly one word, no newline
console.log(`Wrote ${outPath}: ${winner.word}`);
