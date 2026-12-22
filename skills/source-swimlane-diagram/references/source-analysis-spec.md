# Source Analysis & Evidence Specification

Use this specification during **Phase 1** and **Phase 2** to guarantee factual accuracy and eliminate architectural hallucination.

---

## 1. Core Principles

### Source Code Is Truth
Every architectural claim must come from the current repository's actual source code. Never infer that a capability exists solely from:
- `README.md` or marketing docs
- Project name or directory names
- Experience with similar frameworks or reference diagrams

If a repository does **not** implement a mechanism (e.g., no MCP, no separate Skill system, no Memory layer, no Sandbox, no database), explicitly record `"Not found in source"` in the analysis document and **do not draw it in the diagram**.

### Confidence Classification
Classify every architectural conclusion into three levels (localize labels to match the user's prompt language, e.g., `Confirmed / High-Confidence Inference / Unconfirmed` in English, or `已确认 / 高可信推断 / 未确认` in Chinese):
1. **Confirmed**: Direct, explicit evidence in source code (file path + class/function/method).
2. **High-Confidence Inference**: Proven by call relationships or type contracts across modules without a single explicit declaration.
3. **Unconfirmed**: Cannot be proven from the current codebase.

> The final swimlane diagram may **only** include `Confirmed` and necessary `High-Confidence Inference` items.

---

## 2. Bottom-Up Discovery Strategy

1. **Record Exact Baseline**: Capture the repository version/tag and `git rev-parse --short HEAD` commit hash so readers know the exact snapshot analyzed.
2. **Inspect Project Manifests & Configs**: `package.json`, `pnpm-workspace.yaml`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `pom.xml`, `Dockerfile`, runtime config files (e.g., YAML/TOML/JSON boot layers).
3. **Locate All Real Entry Points**: CLI bin, HTTP/gRPC/WebSocket/JSON-RPC server, worker/daemon, desktop host, SDK entry, etc. Document each entry's file path, symbol, and boot sequence, then pick the most representative primary request path.
4. **Discover Core Runtime Mechanisms Bottom-Up**: Do not force a fixed checklist onto the codebase. Identify the subsystems that actually exist—paying special attention to project-specific abstractions.
   - As optional verification prompts (only expand if present in source): entry/boot assembly, session/state persistence & migrations, prompt/context building & compaction, model/provider routing & streaming, main loop/termination/recovery, tool registration/concurrency/pipeline, permissions/approvals/guards/hooks, plugin/skill/MCP extensions, sandbox/execution environment, multi-agent/subagent orchestration, background jobs/schedules, error & cancellation paths.
5. **Trace Interface → Implementation → Caller → Callee → Runtime**: Do not stop at interfaces or wrappers; follow execution into concrete implementations all the way to final output settlement.
6. **Optional Dynamic / Test Verification (Read-Only)**: When subtle runtime semantics matter (e.g., whether an injection wakes an idle driver, exact timing of pruning/compaction, whether cancelled streams retain partial output, exact retry/recovery ordering), read or execute existing unit/snapshot/mock-model tests without modifying repository source code. Explicitly report any assumptions corrected by this check.

---

## 3. Required Output Documents

### A. `<project>-source-analysis.md`
Must cover (omit or mark `"Not found in source"` where inapplicable):
1. Project positioning, analyzed version/commit, and technical definition (concise, technical, no marketing fluff)
2. Tech stack & monorepo/module layout
3. Entry points & boot/configuration assembly
4. Core runtime participants (5–10 abstracted swimlanes)
5. Deep dive into each real core mechanism discovered in source
6. End-to-end execution steps (15–32 numbered steps)
7. Error, timeout, cancellation, and recovery paths
8. Top 5–8 source-level architectural highlights
9. Current architectural limitations & unconfirmed items

### B. `<project>-runtime-model.md`
A concise, high-level textual call-loop diagram showing the core lifecycle and closed loops (e.g., Request → Loop → Model → Tools → Observation → Final Response).

### C. `<project>-runtime-evidence.md`
A markdown table mapping every numbered diagram step to real code:

| Step | Action (Business/Architecture Wording) | Caller | Callee | Source Evidence (`path` + `Class/Function`) | Confidence |
|---|---|---|---|---|---|
| ① | ... | ... | ... | `src/entry.ts` (`runMain`) | Confirmed |
| ② | ... | ... | ... | `src/runtime/loop.ts` (`AgentLoop.turn`) | Confirmed |

Prefer **file path + class/function/method name** over volatile line numbers.
