---
"@tstr/linter": patch
---

`single-use-file-grouping` stays silent when the whole kind folder is one chain of files used only by each other, like `AgentChat` → `ChatThread` → `ChatMessage`.
