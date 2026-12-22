---
name: source-swimlane-diagram
description: Deeply analyze any codebase from real source code (never guessing from README or directory names) and generate publication-grade UML swimlane sequence diagrams (interactive pure-vector SVG with hover source tooltips + 2x high-DPI PNG, plus optional chaptered multi-page section diagrams) with a source-code evidence table and mandatory visual self-review. Use when the user asks to trace end-to-end runtime flow, analyze repository architecture from source, or draw a swimlane/sequence diagram of a project.
---

# Source Swimlane Diagram

Perform a **source-code-level, runtime-level** analysis of the current repository and produce:
1. Structured source analysis and step-by-step evidence documents;
2. A publication-grade **UML Swimlane Sequence Diagram** in **interactive pure-vector SVG** (hover step badges to inspect exact source locations) and **2x high-DPI PNG**;
3. For complex flows (>20 steps), optional **chaptered multi-page section diagrams** (`01/N`–`N/N`) with UML `ref` continuation bars for effortless slide and mobile reading;
4. At least one mandatory **Render → Review → Improve** visual inspection cycle before delivering the final result.

> **Hard Prohibitions**
> - Never generate a generic box-and-arrow architecture diagram, component graph, mind map, or plain Mermaid flowchart as the final deliverable.
> - Never use an AI image generator to draw text-heavy diagrams directly.
> - Never guess architecture from `README.md`, folder names, or experience with other frameworks. **Source code is the single source of truth.**
> - **Language Auto-Matching**: Strictly match the user's prompt language (or any explicitly requested output language, e.g., `"in English"` / `"用中文"`) across **all** generated docs, diagram titles, layer names, participants, step labels, hover tooltips, `ref` bars, end states, and footers. Never leak Chinese characters into an English diagram (or vice versa) except when quoting literal source code identifiers.

---

## References & Tools

Read the reference specs before executing their corresponding phases:
- **Source Analysis & Evidence Spec**: `references/source-analysis-spec.md` (read in Phase 1 & Phase 2)
- **UML Swimlane Visual & Layout Spec**: `references/uml-swimlane-spec.md` (read in Phase 3 & Phase 4)
- **SVG-to-PNG Renderer**: `scripts/render-svg.mjs` (zero-dependency Node ESM script; supports single-file and directory batch rendering, `--scale`, and `--max-width` preview export; auto-detects `resvg`, `rsvg-convert`, Chrome/Chromium/Edge Headless, `inkscape`, or `magick`)

---

## Workflow (Execute in Order)

Do not skip phases and do not start drawing the final SVG before Phase 1 and Phase 2 are complete.

### Phase 1: Full Source Scan & Entry-Point Discovery
1. Read `references/source-analysis-spec.md`.
2. Scan repository manifests, entry points, configs, and runtime code across the project's actual stack (TypeScript/JavaScript, Python, Go, Rust, Java, etc.).
3. Identify all real entry points (CLI, HTTP/RPC Server, Worker, SDK, Desktop Host, etc.) and select the primary entry point that best represents **"how one complete user request flows through the system from entry to final response"**.
4. **Bottom-up discovery**: Do not assume a fixed number of subsystems. Identify the real runtime participants and mechanisms strictly from code, abstracting them into **5–10 core swimlane participants** ordered by call hierarchy (Entry → Orchestration → Core Runtime/Engine → State/Storage → External Capabilities).
5. Classify every finding as `Confirmed` (`已确认`), `High-Confidence Inference` (`高可信推断`), or `Unconfirmed` (`未确认`). Only `Confirmed` and necessary `High-Confidence Inference` facts may appear in the final diagram.
6. **Optional runtime/test verification**: When edge-case runtime behavior is subtle (e.g., wake-up semantics, pruning timing, cancellation retention, retry order), inspect or run existing unit/integration tests—without modifying repository source—to confirm exact behavior.

### Phase 2: Trace Complete Call Chain & Write Analysis Docs
1. Trace one concrete, representative request all the way from entry to final output, including loops, branches, parallel pools, persistence, and error/cancellation paths.
2. Condense the execution into **15–32 numbered steps** using clear business/architecture wording (avoid dumping raw function names into diagram labels; put exact file paths and symbol names in the evidence table and SVG hover `<title>` tooltips).
3. Determine output directory (default: `docs/architecture/` or the user-specified directory) and project slug `<project>`, then write:
   - `<out>/<project>-source-analysis.md` — System positioning, stack, entry points, real core mechanisms, numbered end-to-end steps, design highlights, limitations, and unconfirmed items.
   - `<out>/<project>-runtime-model.md` — High-level textual runtime loop/flow model.
   - `<out>/<project>-runtime-evidence.md` — Step-by-step evidence table (`Step | Action | Caller | Callee | Source File & Symbol | Confidence`).

### Phase 3: Generate Pure-Vector SVG Swimlane Diagram(s)
1. Read `references/uml-swimlane-spec.md` thoroughly.
2. Author `<out>/<project>-runtime-flow.svg` as clean, hand-crafted, standalone SVG:
   - Pure vector elements only (never embed PNG or base64 bitmaps).
   - **Interactive source tooltips**: Attach `<title>` elements to every numbered step badge/group containing its verified `file:symbol` reference so hovering in a browser reveals the exact source code location.
   - Follow the exact top-to-bottom structure:
     - Top: `Architecture Layers → Top Participants → Vertical Lifelines`
     - Body: Numbered steps (`① ② ③ ...`), typed arrows (sync solid, async/return dashed, error/cancel distinct-color dashed), UML combination frames (`loop`, `alt`, `opt`, `par`).
     - Bottom: `Final Return → End States → Bottom Participants → Footer`
   - Ensure every lifeline starts at the bottom edge of its top participant box and terminates cleanly at the top edge of its identical bottom participant box. Nothing except the footer may appear below the bottom participant boxes.
   - Use CJK-safe system font stacks (`"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif`) and generous spacing to avoid truncation or overlap.
3. **Chaptered multi-page section diagrams (recommended when >20 steps)**:
   - In addition to the full diagram, split the flow by logical phases (e.g., `A. Startup` through `F. Completion`) into `<out>/<project>-runtime-sections/<project>-runtime-A-<slug>.svg` ...
   - Every section diagram must be self-contained (same architecture layers, identical top & bottom participants, clean lifelines) and end with a UML `ref` continuation bar (except the final chapter, which renders the full End States region).

### Phase 4: Render 2x PNG & Mandatory Visual Self-Review
1. Render single SVG or batch-render an entire directory to 2x PNG using the bundled script:
   ```sh
   node <skill-dir>/scripts/render-svg.mjs <out>/<project>-runtime-flow.svg <out>/<project>-runtime-flow.png --scale 2
   # Batch render section diagrams:
   node <skill-dir>/scripts/render-svg.mjs <out>/<project>-runtime-sections --scale 2
   # Optional lightweight preview for GitHub README / social sharing:
   node <skill-dir>/scripts/render-svg.mjs <out>/<project>-runtime-flow.svg <out>/<project>-runtime-flow-preview.png --max-width 1600
   ```
2. **Actually open and visually inspect** the rendered PNG(s) using your image-reading tool (for very tall full diagrams, inspect the section PNGs or crop segments). Never assume the render is clean just because the command exited 0.
3. Audit every item in the **Visual & Structural Checklist** in `references/uml-swimlane-spec.md`.
4. Execute at least one **Render → Review → Improve** loop: fix any layout/spacing/text issue in the SVG, re-render the PNG, and inspect again until every checklist item passes.

### Phase 5: Deliver Final Summary
Report to the user:
- Paths to all generated artifacts (`source-analysis.md`, `runtime-model.md`, `runtime-evidence.md`, full `.svg`/`.png`, and any section diagrams);
- Exact repository version/commit analyzed, real entry point, core participants, and top architectural highlights verified from source;
- Any subtle behaviors corrected via source/test verification and every visual issue caught & fixed during self-review.
