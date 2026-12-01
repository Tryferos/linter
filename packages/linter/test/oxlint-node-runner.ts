import { pathToFileURL } from "node:url";
import { startCollectingResults } from "./oxlint-tester.ts";

const [testFile = ""] = process.argv.slice(2);
const results = startCollectingResults();
await import(pathToFileURL(testFile).href);
process.stdout.write(JSON.stringify(results));
