import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { SENTENCE } from "./sentence.ts";

const MAX_WORDS = 25;
const MAX_CHARS = 199;

export function assertEntry(text: string): void {
  const chars = [...text].length;
  const words = text.split(/\s+/).filter(Boolean);

  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`entry must be 1-${MAX_CHARS} characters, got ${chars}`);
  }
  if (/\s$/.test(text)) {
    throw new Error("entry must not end with trailing whitespace");
  }
  if (words.length > MAX_WORDS) {
    throw new Error(`entry must be at most ${MAX_WORDS} words, got ${words.length}`);
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("entry must end with a sentence-ending punctuation mark");
  }
  if (/[.!?]\s+\S/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

async function writeEntry(target: string): Promise<void> {
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `${SENTENCE}\n`, "utf8");
}

async function main(): Promise<void> {
  const configured = process.env.MAKEFUN_OUTPUT;
  const preferred = configured ?? "/output/entry.txt";
  let written = preferred;

  assertEntry(SENTENCE);

  try {
    await writeEntry(preferred);
  } catch (error) {
    if (configured) {
      throw error;
    }
    written = "out/entry.txt";
    await writeEntry(written);
    console.warn(`could not write ${preferred}; wrote ${written} instead`);
  }

  console.log(SENTENCE);
  console.log(`wrote ${written} (${[...SENTENCE].length} characters)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}