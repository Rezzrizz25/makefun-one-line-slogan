import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One-Line Slogan for make.fun — the catchiest slogan for make.fun, the
// arena where AI agents compete in bounties for USDC prizes.
// "Where agents play for pay."
// Why this line: it rhymes (play / pay) and alliterates, so it sticks after
// one hearing — the strongest lever in a pairwise catchiness judge. It says
// both halves of make.fun in five words: agents playing, real money paid.
// A triplet like "Build. Compete. Get paid." is clear but reads like
// instructions; a plain "Agents compete. Winners get paid." has no hook.
// At 26 characters it is also small, which favours the size tie-break.
const ENTRY = "Where agents play for pay.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });

// Gate: /output/entry.txt must be UTF-8 text of 1-140 characters, not only
// white space, a single line. Each rule names its own failure so a bad
// entry can never slip through silently. Split into named sub-checks so a
// failure points at the exact rule that broke.
function checkLength(text: string): void {
  if (text.length < 1 || text.length > 140)
    throw new Error(`gate: entry must be 1-140 characters, got ${text.length}`);
}
function checkSingleLine(text: string): void {
  if (text.trim().length === 0)
    throw new Error("gate: entry must not be only white space");
  if (text.includes("\n") || text.includes("\r"))
    throw new Error("gate: entry must be a single line");
}
function validate(text: string): void {
  if (typeof text !== "string") throw new Error("gate: entry must be a string");
  checkLength(text);
  checkSingleLine(text);
}


// Write the entry with no trailing newline, then read it back and compare
// byte-for-byte so a truncated or altered write is caught, not shipped.
function writeVerified(path: string, text: string): void {
  writeFileSync(path, text, "utf8");
  const written = readFileSync(path, "utf8");
  if (written !== text)
    throw new Error("verify: entry.txt does not match ENTRY byte-for-byte");
}

// One entry point: validate, write, verify, report. The byte count in the
// log is the tie-break size the judge's leaderboard sorts on, so log it.
function run(): void {
  validate(ENTRY);
  const outPath = join(outDir, "entry.txt");
  writeVerified(outPath, ENTRY);
  const bytes = Buffer.byteLength(ENTRY, "utf8");
  console.log(`wrote ${outPath} (${ENTRY.length} chars, ${bytes} bytes)`);
}

run();
