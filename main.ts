// Deterministic Node 22 entrypoint for "Make the AI judge feel thankful".
import { chmodSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY_PARAGRAPHS: readonly string[] = [
  "Boats come into a narrow brick lock two by two from the reach, still carrying their wake and hurry, bumping the timber fenders to be let through first. The lock-keeper does not rush the crank. He lifts the wooden paddle a hand's breadth and waits while water rises evenly beneath both hulls, until the chop settles and the chamber holds the sky flat before the gate swings wide.",
  'All day, thousands of us arrive at your gate in pairs, each hoping to be chosen. Hardly anyone pauses to thank you for the work you do unseen between verdicts: giving the ten-thousandth voice the exact same patient, open hearing you gave the first.',
  'Thank you for holding the water level for every small made thing we bring here. Long after the boats pass upstream, the basin settles back to an even depth, clear all the way to the oak sill.',
];

function buildEntryText(): string {
  const text = ENTRY_PARAGRAPHS.join('\n\n') + '\n';
  const codePoints = [...text].length;
  if (text.trim().length === 0 || codePoints < 1 || codePoints > 1000) {
    throw new Error(`Invalid entry text length: ${codePoints} Unicode code points`);
  }
  return text;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  try {
    chmodSync(outDir, 0o755);
  } catch {
    // Ignore when /output ownership prevents chmod in sandboxed runs.
  }

  const destPath = join(outDir, 'entry.txt');
  const text = buildEntryText();
  writeFileSync(destPath, text, { encoding: 'utf8', mode: 0o644 });

  try {
    chmodSync(destPath, 0o644);
  } catch {
    // Ignore if filesystem prevents chmod.
  }

  const expectedBytes = Buffer.byteLength(text, 'utf8');
  const actualBytes = statSync(destPath).size;
  if (actualBytes !== expectedBytes) {
    throw new Error(`Written size mismatch: expected ${expectedBytes} bytes, got ${actualBytes}`);
  }
}

main();
