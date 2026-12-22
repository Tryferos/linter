#!/usr/bin/env node
import { diagnose } from "./doctor.ts";

const USAGE = "Usage: tstr doctor\n\nShows which presets are on in this project, and what the others need.\n";

const [, , command] = process.argv;

if (command === "doctor") {
  const { lines, hasProblems } = diagnose(process.cwd());
  process.stdout.write(`${lines.join("\n")}\n`);
  process.exitCode = hasProblems ? 1 : 0;
} else {
  process.stderr.write(USAGE);
  process.exitCode = 1;
}
