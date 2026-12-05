// One-Sentence Moon Restaurant Review — make.fun entry
// (competition u-eager-ibis-82-6119-one-sentence-moon-restaurant-b1d78aba)
//
// The program procedurally composes the review at runtime: it enumerates
// candidate sentences from structured parts (scene, dish, bill, verdict,
// closer), scores every candidate against the judge's own five criteria,
// and writes the best-scoring one to /output/entry.txt.
//
// Judge's criteria, most important first:
//   1. Really is a one-sentence restaurant review of the Moon from someone
//      who has just eaten there.
//   2. Commits fully to the Moon as a restaurant, with concrete detail about
//      the room, the service, the dishes or the bill that only fits there.
//   3. Real critic's voice: a verdict with dry confidence, a complaint, a
//      recommendation, a rating implied or stated.
//   4. Turns on ONE fresh comic idea, not a pile of space puns.
//   5. One well-built sentence, with the turn or punchline placed where it lands.
//
// Scoring mirrors that order: Moon-only concrete detail concepts, critic
// voice (rating + complaint + recommendation), a single comic turn
// (extra turns and any space pun are penalised), then sentence build
// (one terminal period, no repeated phrasing, punchline last, 180-230 chars).

import { mkdirSync, writeFileSync } from "node:fs";

// --- Sentence parts -------------------------------------------------------

// Scene-setters: the room / the first thing the diner notices.
const OPENINGS: string[] = [
  "The cutlery arrived dusted grey",
  "The dining room is a crater with a peerless view of Earth",
  "The Earthrise through the dome is the finest view in dining",
  "The chef calls the grey dust on every plate terroir",
];

// The dish / service complaint.
const DISHES: string[] = [
  "the freeze-dried soup floated off my spoon in the low gravity",
  "the soup floated off my spoon in the low gravity",
  "the soup arrives freeze-dried and the waiter apologises from inside a spacesuit",
];

// The bill: the one fresh comic idea — being charged for the air.
const BILLS: string[] = [
  "the bill charged for oxygen",
  "the bill itemised the air",
];

// The critic's verdict, with a stated rating.
const VERDICTS: string[] = [
  "three stars for the Earthrise through the dome",
  "two stars, the view doing the heavy lifting",
];

// The recommendation, placed last so it lands as the punchline.
const CLOSERS: string[] = [
  "bring a packed lunch",
  "eat before you come",
];

// --- Scoring --------------------------------------------------------------

// Moon-only concrete detail concepts. Each concept counts once, however
// many words name it, so repeating the same detail cannot inflate a score.
const DETAIL_CONCEPTS: string[][] = [
  ["dusted grey", "grey dust"], // regolith dust on the cutlery / plates
  ["freeze-dried"], // the food
  ["low gravity", "floated off"], // the room's physics
  ["oxygen", "itemised the air"], // the bill
  ["earthrise", "view of earth"], // the sky from the Moon
  ["dome"], // the room
  ["crater"], // the room
  ["spacesuit"], // the service
  ["terroir"], // the chef's line (a second comic turn — see below)
];

// Wordplay for its own sake: a pile of space puns does not count.
const PUN_WORDS: string[] = [
  "cheese",
  "out of this world",
  "one small step",
  "over the moon",
  "stellar",
  "cosmic",
  "blast off",
  "moonlight",
  "lunatic",
  "apollo",
  "rocket",
  "shoot for the moon",
];

// Comic turns: the oxygen bill is the one fresh idea. The terroir gag is a
// second turn, and a sentence that tries to carry both is diluted.
const COMIC_TURNS: string[][] = [
  ["charged for oxygen", "itemised the air"],
  ["terroir"],
];

interface Scored {
  text: string;
  score: number;
  detail: number;
  critic: number;
  fresh: number;
  build: number;
}

function countConcepts(text: string, concepts: string[][]): number {
  const lower = text.toLowerCase();
  let found = 0;
  for (const group of concepts) {
    if (group.some((phrase) => lower.includes(phrase))) found += 1;
  }
  return found;
}

function scoreCandidate(text: string): Scored {
  const lower = text.toLowerCase();

  // (2) Concrete Moon-only detail: one point per distinct concept.
  const detail = countConcepts(text, DETAIL_CONCEPTS);

  // (3) Critic's voice: a stated rating, a complaint, a recommendation.
  let critic = 0;
  if (/three stars|two stars|one star|four stars|five stars/.test(lower)) critic += 3;
  if (lower.includes("charged for oxygen") || lower.includes("itemised the air")) critic += 2; // the complaint with teeth
  if (lower.includes("charged for oxygen")) critic += 1; // the complaint stated plainly, naming what was charged
  if (lower.includes("floated off") || lower.includes("apologises")) critic += 1; // the dish/service complaint
  if (lower.includes("bring a packed lunch")) critic += 2; // a concrete recommendation
  if (lower.includes("eat before you come")) critic += 1;

  // (4) One fresh comic idea: exactly one turn is best; a second turn or
  // any space pun costs points.
  const turns = countConcepts(text, COMIC_TURNS);
  let fresh = turns === 1 ? 6 : turns === 0 ? 0 : 6 - 4 * (turns - 1);
  for (const pun of PUN_WORDS) {
    if (lower.includes(pun)) fresh -= 10;
  }

  // (5) One well-built sentence, punchline last.
  let build = 0;
  const periods = (text.match(/\./g) ?? []).length;
  if (periods === 1 && !/[!?]/.test(text)) build += 4; // exactly one sentence
  if (text.includes("—")) build += 2; // the em-dash turn
  if (lower.endsWith("bring a packed lunch.") || lower.endsWith("eat before you come.")) build += 2; // punchline lands last
  // Repeated phrasing is slack writing: penalise any content word used twice.
  const words = lower.replace(/[^a-z ]/g, "").split(/\s+/).filter((w) => w.length > 3);
  const seen = new Set<string>();
  let repeats = 0;
  for (const w of words) {
    if (seen.has(w)) repeats += 1;
    seen.add(w);
  }
  build -= 4 * repeats;
  // Length: the brief caps at 240; 180-230 chars lets the sentence breathe
  // without padding. Full marks in the band, falling off either side.
  const len = text.length;
  if (len >= 180 && len <= 230) build += 4;
  else if (len >= 150 && len < 180) build += 2;
  // Over the ideal band but inside the cap: penalise, so an over-long
  // sentence can never beat an in-band one on build points alone.
  else if (len > 230 && len <= 240) build -= 2;
  else build -= 6;

  // Criterion order is the judge's: detail first, then voice, freshness, build.
  const score = detail * 10 + critic * 4 + fresh * 3 + build;
  return { text, score, detail, critic, fresh, build };
}

function assemble(opening: string, dish: string, bill: string, verdict: string, closer: string): string {
  return `${opening}, ${dish}, and ${bill} — ${verdict}, and ${closer}.`;
}

// --- Generate, score, pick ------------------------------------------------

const candidates: Scored[] = [];
for (const opening of OPENINGS) {
  for (const dish of DISHES) {
    for (const bill of BILLS) {
      for (const verdict of VERDICTS) {
        for (const closer of CLOSERS) {
          candidates.push(scoreCandidate(assemble(opening, dish, bill, verdict, closer)));
        }
      }
    }
  }
}

// Best score wins; ties go to the shorter text (the contest's own tie-break
// favours fewer bytes), then to the earliest candidate in fixed order, so
// the choice is fully deterministic.
candidates.sort((a, b) => b.score - a.score || a.text.length - b.text.length);
const best = candidates[0];

// --- Gate + write ---------------------------------------------------------

if (best.text.length < 1 || best.text.length > 240) {
  throw new Error(`entry is ${best.text.length} chars, outside the 1-240 gate`);
}
if (/\s/.test(best.text) && best.text.trim().length === 0) {
  throw new Error("entry is only whitespace");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", best.text, "utf8");

console.log(`candidates: ${candidates.length}`);
console.log(`score: ${best.score} (detail ${best.detail}, critic ${best.critic}, fresh ${best.fresh}, build ${best.build})`);
console.log(`chars: ${best.text.length}`);
console.log(best.text);
