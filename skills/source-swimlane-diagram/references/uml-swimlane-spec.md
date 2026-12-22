# UML Swimlane Sequence Diagram Specification

Use this specification during **Phase 3 (SVG Generation)** and **Phase 4 (Visual Self-Review)**.

---

## 1. Structural Requirements

1. **Diagram Type**: Strictly a **UML-style Swimlane Sequence Diagram**. Never substitute a box architecture diagram, component graph, or mind map.
2. **Top-to-Bottom Vertical Order (Fixed)**:
   - **Top**: `Architecture Layers → Top Participants → Vertical Lifelines`
   - **Body**: Numbered steps, cross-swimlane arrows, and UML combination frames (`loop`, `alt`, `opt`, `par`)
   - **Bottom**: `Final Return → End States (or ref bar for intermediate sections) → Bottom Participants → Footer`
3. **Top & Bottom Participants**:
   - Arrange 5–10 core participants horizontally from left to right by call hierarchy:
     `Entry Layer → Orchestration Layer → Core Runtime / Engine → State / Storage → External Capabilities`
   - Architecture layer banners sit above top participants to group roles; they never replace participants, lifelines, or arrows.
   - Bottom participants **must exactly mirror** top participants in name, order, width, color, and X-coordinate.
4. **Vertical Lifelines**:
   - Dashed vertical line under each participant spanning the entire flow.
   - Every lifeline starts at the **bottom edge** of its top participant box and terminates strictly at the **top edge** of its matching bottom participant box.
   - **Forbidden**: lifelines passing through bottom participant boxes or extending below them.
5. **Numbered Steps & Business Wording**:
   - Number all key steps sequentially using circled numerals: `①`, `②`, `③`, ... (15–32 steps).
   - **Strict Language Matching**: Write all titles, layer names, participants, step descriptions, tooltips, `ref` bars, end states, and footers strictly in the user's prompt language (or explicitly requested language). Avoid dumping raw function signatures into diagram labels.
   - **Interactive Hover Source Tooltips**: Wrap every numbered step badge/label in a `<g>` containing a `<title>` element specifying the verified source location (e.g., `<title>① Initialize request — apps/cli/src/bin.ts: runCli()</title>`), so opening the SVG in a browser turns it into an interactive code map.
6. **End States Region**:
   - Positioned strictly **after** the final return arrow (with clear vertical spacing) and **before** the bottom participant boxes.
   - All `loop`, `alt`, `opt`, `par` frames must close cleanly **before** the end-state region.
   - Display real terminal states separately (e.g., `Completed`, `Max-Tokens`, `Blocked`, `Aborted`, `Error`, `Persisted`)—never collapse distinct outcomes into a vague `"End"`.
   - Use a UML Note, status cards, or a translucent/light-tinted region that **never obscures or breaks lifelines**.
   - Expand vertical height when text is long; never shrink fonts below readable size or overflow.
7. **Footer**:
   - Placed strictly below the bottom participant boxes with fixed padding.
   - **Nothing else** (no lifelines, arrows, labels, or frames) may appear below the bottom participant boxes.
   - Include evidence reference and optional version/author watermark (e.g., `Source evidence: <project>-runtime-evidence.md`).

---

## 2. Chaptered Multi-Page Section Mode (For Complex Flows >20 Steps)

When a full diagram exceeds ~20 steps (causing extreme aspect ratios like `1:3` that become blurry on slides or mobile feeds), generate **chaptered multi-page section diagrams** (`01/N` to `N/N`) alongside the full diagram:
1. **Header**: Include chapter badge (e.g., `A · Startup & Enqueue`), step range (`Steps 01–04`), page counter (`01 / 06`), and analyzed version/commit—localized to match the output language.
2. **Self-Contained Frame**: Every section repeats the exact same Architecture Layers, Top Participants, Lifelines, Bottom Participants, and Footer.
3. **Cross-Page Continuity (`ref` Bar)**:
   - On every non-final section (`01/N` through `(N-1)/N`), place a clean UML `ref` horizontal bar immediately above the bottom participant boxes stating the exact handoff (e.g., `ref | Next Phase | Continue to Section B · Step Admission | Resume at Step 5`).
   - On the final section (`N/N`), replace the `ref` bar with the complete **End States** region.
4. **Slide-Friendly Aspect Ratio**: Keep each section around `16:9` to `4:5` so every single label is crisp without zooming.

---

## 3. Sequence Logic Requirements

1. **Accurate Call Direction**: `Caller → Callee`. Never invert caller/callee or return arrow directions.
2. **Arrow Semantics**:
   - Synchronous call: solid line with filled arrowhead (`────▶`)
   - Asynchronous event / streaming frame: dashed line with open/filled arrowhead (`- - - ▶`)
   - Normal return: dashed return arrow (`◀ - - -`)
   - Error / rejection / cancellation: dashed arrow in a distinct semantic color (e.g., muted crimson `#C94A4A`)
3. **UML Combination Frames**:
   - `loop`: Required for any Agent Loop, Retry, Polling, Tool Call Loop, or Event Loop; must span actual participating swimlanes and state the loop/exit condition.
   - `alt`: For mutually exclusive `if / else` branches.
   - `opt`: For optional/conditional flows (e.g., optional MCP, PTC, recovery, or cache paths).
   - `par`: For concurrent/parallel execution pools.
   - Every frame must close cleanly above the end-state (or `ref`) region and never overlap bottom participants.
   - **Frame Boundary Clamping**: Step label pills/badges nested inside `loop`, `alt`, `opt`, or `par` frames must stay strictly inside their enclosing frame's left and right borders (clamp or wrap long labels on narrow single-column arrows rather than letting pills protrude outside the frame).
4. **Lifecycle State Transitions**: When present in source (`Create`, `Start`, `Running`, `Complete`, `Persist`, `Resume`, `Fork`), explicitly reflect them in step labels or state markers.

---

## 4. Visual Design Requirements

1. **Style**: Clean, publication-grade technical diagram—**pure white (`#FFFFFF`) background**, soft low-saturation participant colors, subtle phase bands if helpful, suitable for slides and high-res sharing.
2. **Typography**:
   - Use reliable CJK-capable sans-serif stacks: `"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", -apple-system, sans-serif`.
   - Maintain comfortable font sizes (participant headers 14–16px bold; step labels 12–13px; badges/notes 11–12px).
3. **Layout Generosity & Renderer Safe Width**:
   - Always prioritize readability over compactness.
   - Keep logical canvas width at `1600–2000px` (so 2x PNG stays `≤ 4000px`, safely below Chrome/GPU `4096px` texture limits), and dynamically expand vertical height, swimlane spacing, step spacing, and end-state height so no element feels cramped.
4. **Pure Vector SVG**:
   - Must open cleanly in any modern browser.
   - **Never** embed PNG/JPEG/base64 raster images inside the SVG.

---

## 5. Mandatory Visual Self-Review Checklist

After rendering `<project>-runtime-flow.png` (and any section PNGs) at 2x scale, **open the PNG(s) and verify every single box**. If any item fails, fix the SVG, re-render, and inspect again:

- [ ] Is it a true UML swimlane sequence diagram (not a box architecture graph)?
- [ ] Are architecture layers, top participants, and bottom participants all present?
- [ ] Do top and bottom participants match 100% in name, order, width, color, and X-position?
- [ ] Does every lifeline start below its top participant box and terminate at the top edge of its bottom participant box?
- [ ] Is the area below bottom participants completely free of lifelines and flow elements (footer only)?
- [ ] Are all key steps clearly numbered (`① ② ③ ...`) with hover `<title>` source tooltips, cross-swimlane arrows, and return flows?
- [ ] Are loops and branches properly wrapped in `loop` / `alt` / `opt` / `par` frames that close before the end-state / `ref` region, with no nested step label pills protruding past frame borders?
- [ ] Does the bottom strictly follow `Final Return → End States (or ref) → Bottom Participants → Footer`?
- [ ] Are end states concrete and non-obscuring to lifelines?
- [ ] Zero text overlaps, zero arrows cutting through text, zero labels obscuring lifelines?
- [ ] Do all text glyphs (Latin, CJK, etc.) render cleanly in the requested language without tofu boxes, clipping, mixed-language leaks, or tiny fonts?
- [ ] Are SVG and 2x PNG visually identical and ready for technical sharing / slides?
