# Source Swimlane Diagram Skill

English | [中文](README.zh.md)

An open-source **Agent Skills Suite** (2 modular skills in one repo) that turns any coding agent (Antigravity, Claude Code, Codex, OpenCode, DeepSeek-Harness, Cursor, etc.) into a source-code-level architecture analyst and technical video producer:

1. **`source-swimlane-diagram`**: Trace real source code → output evidence tables + **publication-grade UML Swimlane Sequence Diagrams** (interactive pure-vector SVG with hover source tooltips + 2x high-DPI PNG + optional chaptered multi-page sections).
2. **`swimlane-to-video`** *(optional)*: Turn any generated swimlane SVG + source analysis into a **crisp, narrated motion-graphics explainer video (MP4, 15s–4min)** via [HyperFrames](https://github.com/heygen-com/hyperframes), local GSAP, neural TTS voiceover, mathematical camera centering, Retina `scale ≤ 1.0` sharpness, and frame-by-frame visual QA.

---

## Showcase (Generated from `deepseek-harness 0.3.0-rc.4` Real Source)

> Zero hand-drawing. Every step, arrow, and frame below was traced directly from source code and rendered via the bundled `render-svg.mjs` script. Shown in Chinese below to also demonstrate crisp CJK vector rendering (zero garbled glyphs) — the skill automatically matches your prompt language (English, Chinese, etc.).

### Section E: Tool Execution Pipeline (`loop` / `alt` / `opt` / `par` + Native & PTC)
![DeepSeek-Harness 0.3.0 Tool Execution Pipeline](examples/deepseek-harness-runtime-E-tools.png)
- [Open lossless interactive SVG (hover step badges for source locations)](examples/deepseek-harness-runtime-E-tools.svg)

### Section F: Loop Completion, Recovery & Terminal States
![DeepSeek-Harness 0.3.0 Loop Completion and End States](examples/deepseek-harness-runtime-F-completion.png)
- [Open lossless interactive SVG (hover step badges for source locations)](examples/deepseek-harness-runtime-F-completion.svg)

<details>
<summary><strong>Click to expand Full Panorama SVG & Sections A–D (complete 6-stage flow)</strong></summary>

- **Full 30-Step Panorama**: [Open complete lossless interactive SVG (`deepseek-harness-runtime-flow.svg`, hover any step badge for source locations)](examples/deepseek-harness-runtime-flow.svg)

#### Section A: Startup & Enqueue (Steps 01–04)
![DeepSeek-Harness 0.3.0 Startup & Enqueue](examples/deepseek-harness-runtime-A-startup.png)

#### Section B: Step Admission & Context Assembly (Steps 05–08)
![DeepSeek-Harness 0.3.0 Step Admission](examples/deepseek-harness-runtime-B-admission.png)

#### Section C: Request Rebuild & History Freeze (Steps 09–12)
![DeepSeek-Harness 0.3.0 Request Rebuild](examples/deepseek-harness-runtime-C-request.png)

#### Section D: LLM Streaming, Attempts & Retry (Steps 13–16)
![DeepSeek-Harness 0.3.0 LLM Streaming](examples/deepseek-harness-runtime-D-stream.png)

</details>

---

## Why This Skill?

Most AI-generated architecture diagrams fail in three ways:
1. **Hallucination**: Guessing components from `README.md` or folder names instead of tracing real runtime execution.
2. **Garbled CJK / Ugly Layout**: Using text-to-image models (garbled Chinese text) or dumping crude Mermaid box graphs.
3. **Broken Diagram Grammar**: Lifelines piercing bottom boxes, overlapping labels, unclosed loops, or unreadable `1:3` wall-of-text scrolls.

`source-swimlane-diagram` solves this with an engineered 5-phase workflow:
- **Source Code Is Truth**: Classifies every claim as `Confirmed` / `High-Confidence Inference` / `Unconfirmed`, outputs a step-by-step `runtime-evidence.md` mapping every step to exact files & symbols, and supports read-only test/mock verification of subtle edge cases.
- **Interactive Pure-Vector SVG + Chaptered Sections**: Embeds `<title>` source tooltips on step badges; automatically supports chaptered multi-page section diagrams (`01/N`–`N/N`) with UML `ref` continuation bars for complex (>20 step) flows.
- **Strict UML Swimlane Grammar**: Enforces `Architecture Layers → Top Participants → Vertical Lifelines → Typed Arrows & UML Frames (loop/alt/opt/par) → Final Return → End States / ref → Bottom Participants → Footer`.
- **Zero-Dependency Batch & Preview Renderer**: Includes `scripts/render-svg.mjs` with single-file and directory batch rendering, `--scale`, `--max-width` lightweight preview export, and automatic multi-engine fallback (`resvg` → `rsvg-convert` → local Chrome/Chromium/Edge Headless → `inkscape` → `magick`).
- **Mandatory Visual Self-Review**: Forces at least one **Render → Review → Improve** inspection pass against a 12-point checklist before delivering the final diagram.

---

## Quick Install

### Option 1: Generic Skills CLI
```sh
npx skills add bowendev-ai/source-swimlane-skill
```

### Option 2: Manual Installation
Clone this repository and copy `skills/source-swimlane-diagram` into your agent's skills directory:
- **Claude Code**: `~/.claude/skills/source-swimlane-diagram`
- **Codex / OpenCode / Universal**: `~/.agents/skills/source-swimlane-diagram` or `<repo>/.agents/skills/source-swimlane-diagram`
- **Antigravity**: `~/.gemini/antigravity/skills/source-swimlane-diagram`

---

## Usage

### 1. Generate Source Analysis & UML Swimlane Diagrams
Open any repository with your coding agent and ask:

> "Use `source-swimlane-diagram` to trace an end-to-end user request in this repository and generate the analysis docs, evidence table, full UML swimlane sequence diagram, and chaptered section diagrams (SVG + 2x PNG)."

### 2. Turn Any Swimlane SVG into a Narrated Explainer Video (MP4)
After generating the SVG diagram (requires Node.js 22+, `ffmpeg`, and optional `edge-tts`):

> "Use `swimlane-to-video` to turn `docs/architecture/<project>-runtime-flow.svg` into a 30–60s narrated MP4 walkthrough video with camera highlights, captions, and frame QA."

### Renderer CLI Examples
```sh
# Render a single SVG at 2x DPI
node skills/source-swimlane-diagram/scripts/render-svg.mjs docs/architecture/app-runtime-flow.svg --scale 2

# Batch render an entire directory of section SVGs
node skills/source-swimlane-diagram/scripts/render-svg.mjs docs/architecture/app-runtime-sections --scale 2

# Export a lightweight 1600px-wide preview PNG for GitHub README or social sharing
node skills/source-swimlane-diagram/scripts/render-svg.mjs docs/architecture/app-runtime-flow.svg preview.png --max-width 1600
```

### Generated Artifacts (default: `docs/architecture/`)
- `<project>-source-analysis.md` — Deep technical breakdown of real runtime mechanisms
- `<project>-runtime-model.md` — High-level textual runtime loop model
- `<project>-runtime-evidence.md` — Step-by-step file & symbol evidence table
- `<project>-runtime-flow.svg` / `.png` — Full pure-vector interactive SVG & 2x PNG
- `<project>-runtime-sections/` — Optional chaptered multi-page section diagrams (`01/N`–`N/N`)

---

## Repository Structure

```text
source-swimlane-skill/
├── README.md
├── README.zh.md
├── LICENSE
├── examples/
│   ├── deepseek-harness-runtime-flow.svg
│   ├── deepseek-harness-runtime-A-startup.png
│   ├── deepseek-harness-runtime-B-admission.png
│   ├── deepseek-harness-runtime-C-request.png
│   ├── deepseek-harness-runtime-D-stream.png
│   ├── deepseek-harness-runtime-E-tools.png
│   ├── deepseek-harness-runtime-E-tools.svg
│   ├── deepseek-harness-runtime-F-completion.png
│   └── deepseek-harness-runtime-F-completion.svg
└── skills/
    ├── source-swimlane-diagram/
    │   ├── SKILL.md
    │   ├── references/
    │   │   ├── source-analysis-spec.md
    │   │   └── uml-swimlane-spec.md
    │   └── scripts/
    │       └── render-svg.mjs
    └── swimlane-to-video/
        ├── SKILL.md
        └── references/
            └── video-production-spec.md
```

---

## License

MIT © BowenDev
