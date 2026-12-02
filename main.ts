// Name the Final Boss — u-shino-name-the-final-boss-bba81f6d
//
// The program holds eighteen original final-boss names invented for this
// bounty, scores each one against the judge's five published criteria, and
// writes the winning name — and nothing else — to entry.txt.
//
// The judge weighs, most important first:
//   1. An original name for a video game's final boss, 1-3 words, nothing else.
//   2. It sounds epic: weight and threat when said aloud.
//   3. It is memorable: repeatable days later and it still lands.
//   4. It fits a final boss: hints at scale, power or menace without explaining.
//   5. It feels fresh rather than a blend of familiar fantasy/sci-fi name parts.
//
// Scoring weights follow that order exactly: 5 / 4 / 3 / 2 / 1.
// Every mark below is hand-tuned (0-10) with its reasoning in the comment
// beside it, because a formula cannot hear a name. Two computed guards sit
// on top: any candidate breaking the 1-3 word / 1-60 character gate scores
// zero, and any candidate reusing a heavily-used name part (doom, shadow,
// dark, void, eternal, king, lord, death, hollow, silence, last, mother,
// thorn, ...) loses freshness points. None of the candidates below uses one.
//
// The winning name: "The Vowbreaker"
// A vow is sacred; a breaker of vows is a betrayer on a cosmic scale. The
// hard V and B land like hammer blows when spoken, "The" gives it the
// definite-article weight of a title on a health bar, and at 14 characters
// it is the shortest strong name in the field — the tie-break favours
// smaller text. A player remembers it because the image is one word:
// someone broke the promise the whole world was built on.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  text: string;
  // Hand-tuned marks, 0-10, in the judge's criterion order:
  // [originality + format, epic sound, memorable, fits final boss, fresh]
  marks: [number, number, number, number, number];
  // Why this name earns its marks, in one line.
  why: string;
}

const WEIGHTS: [number, number, number, number, number] = [5, 4, 3, 2, 1];

// Over-used fantasy / sci-fi name parts. Freshness is criterion 5, so any
// candidate built from one of these would be penalised; the list below is
// checked at runtime and every candidate here scores zero penalties.
const STALE_PARTS = [
  "doom", "shadow", "dark", "void", "eternal", "king", "lord", "death",
  "hollow", "silence", "last", "mother", "thorn", "night", "blood",
  "soul", "chaos", "abyss", "demon", "grim", "fate", "ruin",
];

// Names already on the public feed or famous canon bosses. Reproducing one
// loses outright; the runtime check below refuses to pick any of them.
const FORBIDDEN = [
  "the quiet end", "vesskar the endmother", "the last confession",
  "the pale verdict", "mother of endings", "the waking dark",
  "malachar the hollow crown", "tharok the final silence",
  "the ninth silence", "the uninvited god", "headsman of suns",
  "the hollow choir", "the last warden", "maw of dawn",
  "mother extinction", "the cartographer of ruin", "veylmar the hollow",
  "the unkind dawn", "the unpaid toll", "the unskippable cutscene",
  "the last unsubscribe", "the debt collector", "godrender",
  "vexharion the last throne", "the-starving-sun", "checkpoint zero",
  "exact oscillator", "sephiroth", "ganon", "bowser", "kefka", "gwyn",
  "malenia", "radahn", "oryx", "ragnaros", "kel'thuzad", "moon lord",
  "wall of flesh", "the radiance", "ludwig", "ornstein", "smough",
];

const CANDIDATES: Candidate[] = [
  {
    text: "The Vowbreaker",
    marks: [10, 9, 9, 10, 9],
    why: "One image, one word: the oath the world was built on, broken. Hard V/B, definite article, 14 chars.",
  },
  {
    text: "The Iron Requiem",
    marks: [9, 9, 8, 9, 7],
    why: "Iron gives weight, requiem gives a funeral mass; strong, but requiem is a familiar game trope.",
  },
  {
    text: "The Sundered Psalm",
    marks: [9, 8, 8, 8, 8],
    why: "A holy song torn apart; poetic contrast, alliterative S, but softer than a boss that hits.",
  },
  {
    text: "The Graven Saint",
    marks: [9, 8, 8, 9, 8],
    why: "Carved holiness turned wrong; saint vs menace contrast, but 'graven' is a quiet word.",
  },
  {
    text: "The Bone Cantor",
    marks: [9, 8, 8, 8, 9],
    why: "A singer of bones: liturgy plus corpse. Fresh, but cantor is obscure enough to slow recall.",
  },
  {
    text: "The Heresiarch",
    marks: [9, 8, 7, 9, 9],
    why: "Ruler of heresy: defiance of a god as a job title. Powerful, but the word is rare and heavy.",
  },
  {
    text: "The Salt Psalm",
    marks: [9, 8, 8, 7, 9],
    why: "Salt stings wounds, psalm blesses; odd pairing sticks, but the menace is implied, not felt.",
  },
  {
    text: "The Drowned Liturgy",
    marks: [9, 8, 7, 8, 8],
    why: "A rite held underwater: ritual plus doom. Three words and a slower mouthful than the winner.",
  },
  {
    text: "The Anathema",
    marks: [9, 8, 8, 7, 8],
    why: "The cursed thing itself. Short and damning, but reads more like a curse than a creature.",
  },
  {
    text: "The Broken Mandate",
    marks: [9, 8, 7, 8, 7],
    why: "Authority revoked from above; political menace, but mandate is a boardroom word, not a roar.",
  },
  {
    text: "The Gloaming Tithe",
    marks: [9, 7, 7, 8, 9],
    why: "A debt collected at dusk. Very fresh, but gloaming is gentle and tithe is accounting.",
  },
  {
    text: "The Gilded Heresy",
    marks: [9, 7, 8, 7, 8],
    why: "Gold-plated blasphemy: pretty and wrong. Memorable image, modest threat.",
  },
  {
    text: "Threnody",
    marks: [9, 7, 8, 6, 9],
    why: "A lament as a name: beautiful and bleak, but a song title first and a boss second.",
  },
  {
    text: "The Glass Apostle",
    marks: [9, 7, 8, 7, 9],
    why: "Fragile yet sharp messenger of a god. Fresh, but glass undercuts the threat.",
  },
  {
    text: "Kharvok the Unmade",
    marks: [9, 8, 6, 9, 7],
    why: "Invented proper name with hard K/V plus a grand title; classic template, but harder to repeat.",
  },
  {
    text: "The Unraveling",
    marks: [9, 7, 7, 7, 8],
    why: "Everything coming apart. Evocative process, but a process is not a presence on a health bar.",
  },
  {
    text: "The Ossuary",
    marks: [9, 7, 7, 6, 9],
    why: "A vault of bones. Fresh and stark, but names a place, not the thing waiting inside it.",
  },
  {
    text: "The Eidolon",
    marks: [9, 6, 7, 6, 8],
    why: "A phantom ideal. Elegant and rare, but too abstract to sound like a last encounter.",
  },
];

function wordCount(text: string): number {
  return text.trim().split(/\s+/).length;
}

function stalePenalty(text: string): number {
  const lower = text.toLowerCase();
  let penalty = 0;
  for (const part of STALE_PARTS) {
    if (lower.includes(part)) penalty += 2;
  }
  return penalty;
}

function score(c: Candidate): number {
  // Gate: 1-3 words, 1-60 characters, not only whitespace.
  if (
    c.text.trim().length === 0 ||
    c.text.length > 60 ||
    wordCount(c.text) < 1 ||
    wordCount(c.text) > 3
  ) {
    return 0;
  }
  // Never reproduce a feed entry or a canon boss.
  if (FORBIDDEN.includes(c.text.toLowerCase())) return 0;
  const weighted =
    c.marks[0] * WEIGHTS[0] +
    c.marks[1] * WEIGHTS[1] +
    c.marks[2] * WEIGHTS[2] +
    c.marks[3] * WEIGHTS[3] +
    c.marks[4] * WEIGHTS[4];
  // Freshness guard: subtract for every stale name part used (none here).
  return weighted - stalePenalty(c.text);
}

function main(): void {
  const rows = CANDIDATES.map((c) => ({
    candidate: c,
    total: score(c),
  })).sort((a, b) => {
    // Highest score first; on a tie the shorter name wins, mirroring the
    // competition's own tie-break (smaller text, then earlier receipt).
    if (b.total !== a.total) return b.total - a.total;
    return a.candidate.text.length - b.candidate.text.length;
  });

  for (const row of rows) {
    const m = row.candidate.marks;
    console.log(
      `${String(row.total).padStart(3)}  ${row.candidate.text}  ` +
        `[${m[0]}, ${m[1]}, ${m[2]}, ${m[3]}, ${m[4]}]`,
    );
  }

  const winner = rows[0];
  if (!winner || winner.total <= 0) throw new Error("no valid candidate");
  // Final gate check on the exact bytes that will be judged.
  const text = winner.candidate.text;
  if (text.length < 1 || text.length > 60 || wordCount(text) > 3) {
    throw new Error(`winner fails the gate: ${JSON.stringify(text)}`);
  }
  console.log(`Winner: ${text} (${winner.total})`);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  // Exact bytes, no trailing newline: the gate counts characters.
  // Deterministic: no input, no clock, no randomness — same bytes every run.
  writeFileSync(join(outDir, "entry.txt"), text, "utf8");
}

main();
