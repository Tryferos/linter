import { cancel, intro, isCancel, log, outro, select } from "@clack/prompts";
import { detectProject } from "./detect.ts";

type LinterMode = "oxlint" | "eslint" | "hybrid";

async function init(): Promise<void> {
  intro("@tstr/linter setup");

  const project = detectProject(process.cwd());
  if (!project.hasTsconfig) {
    cancel("No tsconfig.json found. @tstr/linter targets TypeScript codebases.");
    process.exitCode = 1;
    return;
  }
  log.info(`Detected framework: ${project.framework}`);
  if (project.existingConfigs.length > 0) {
    log.warn(`Existing lint config: ${project.existingConfigs.join(", ")}`);
  }

  const mode = await select<LinterMode>({
    message: "Which linter setup?",
    options: [
      { value: "hybrid", label: "oxlint + ESLint", hint: "oxlint first, ESLint for type-aware and missing rules" },
      { value: "oxlint", label: "oxlint only" },
      { value: "eslint", label: "ESLint only" },
    ],
  });
  if (isCancel(mode)) {
    cancel("Setup cancelled.");
    return;
  }

  // TODO: convention prompts + config generation (oxlint.config.ts / eslint.config.ts).
  outro(`Selected: ${mode}. Config generation not implemented yet.`);
}

const [command = "init"] = process.argv.slice(2);

switch (command) {
  case "init":
    await init();
    break;
  default:
    log.error(`Unknown command: ${command}`);
    process.exitCode = 1;
}
