---
name: swimlane-to-video
description: Turn a pure-vector UML swimlane SVG diagram (and its source-analysis docs) into a crisp, narrated motion-graphics explainer video (MP4) using HyperFrames, local GSAP, and TTS voiceover with automated camera centering, spotlight focus, and frame-by-frame visual QA. Use when the user asks to animate a swimlane/architecture SVG into a short or long-form technical video (15s–4min).
---

# Swimlane to Video

Convert any pure-vector UML swimlane SVG diagram (such as those produced by `source-swimlane-diagram`) into a publication-grade, narrated **MP4 technical explainer video** using **HyperFrames** (`Write HTML, Render MP4`).

> **Hard Prohibitions**
> - **Never upscale a low-res rasterized layer (`scale > 1.0`)**: Always lay out the SVG/diagram container at its native high resolution (e.g., `2560px+` wide) and keep all GSAP camera scales `≤ 1.0` so zoomed close-ups stay razor-sharp.
> - **Never reference external CDN scripts (e.g., `cdnjs`)**: HyperFrames blocks remote CDN downloads during offline/sandboxed compilation. Always bundle `gsap.min.js` locally inside the project's `assets/` directory.
> - **Never guess timestamps or camera coordinates**: Always measure exact audio clip durations via `ffprobe`, compute camera `(x, y, scale)` mathematically from each highlight box's center and safe margins, and inspect extracted frames before delivering.
> - **Language Auto-Matching**: Strictly match the user's prompt language (or explicitly requested language) across script narration, captions, title cards, and TTS voice selection.

---

## Reference Specification

Read `references/video-production-spec.md` before writing HTML/GSAP code. It defines the **6 Production Invariants** (Retina sharpness `scale ≤ 1.0`, mathematical camera centering, spotlight masking, Ken Burns micro-motion, clean outro card, and audio/BGM standards) plus the mandatory frame QA checklist.

---

## Workflow (Execute in Order)

### Phase 1: Inspect Source Diagram & Plan Shots
1. Read `references/video-production-spec.md`.
2. Inspect the target SVG (`width`, `height`, `viewBox`) and its companion `*-source-analysis.md` / `*-runtime-evidence.md`.
3. Choose aspect ratio & duration tier based on user intent:
   - **Short vertical (`1080×1440` 3:4 or `1080×1920` 9:16, 20–40s)**: Focus on 1 chapter SVG and 3 core engineering highlights (ideal for Xiaohongshu / Douyin / Reels / Shorts).
   - **Medium walkthrough (`1080×1440` or `1920×1080`, 60–90s)**: Walk through 4–6 key stages across 1–2 SVGs.
   - **Deep dive (`1920×1080` 16:9, 2–4 min)**: Sequence multiple chapter SVGs (`A`–`F`) into a full YouTube / Bilibili technical breakdown.
4. Draft clear, concrete, jargon-accurate narration segments (following the **Clarity-First Scripting Rules** in `references/video-production-spec.md`: state subject + problem in the first 3s, give an overview roadmap before zooming in, use real concrete examples instead of abstract `A/B` placeholders, keep captions to concise 6–10 character/word keywords, and avoid engagement-bait phrases) paired with exact SVG bounding boxes (`left, top, width, height` in native SVG coordinates) for each highlight shot.

### Phase 2: Generate Voiceover & Measure Exact Durations
1. Generate per-shot voiceover audio clips (`assets/audio/v0.mp3`, `v1.mp3`, ...) using a neural TTS engine at a **clear, unhurried technical pace** (e.g., `edge-tts` with `zh-CN-YunxiNeural` for Chinese or `en-US-AndrewNeural` for English, rate `+0%` to `+3%`—never rush dense technical narration), leaving `0.3–0.4s` breathing pauses between shot transitions.
2. Measure every clip's exact duration with `ffprobe`:
   ```sh
   ffprobe -v error -show_entries format=duration -of csv=p=0 assets/audio/v0.mp3
   ```
3. Compute exact shot start/end timestamps and total video `data-duration` dynamically from the measured audio lengths (never hardcode 30s).
4. Pair with a royalty-free subtle ambient/electronic BGM track (`data-volume="0.15"`–`"0.22"`, fade-in/out) if available—avoid harsh raw sine-wave hums.

### Phase 3: Author HyperFrames HTML Composition (Zero Lint Errors)
1. Bundle `gsap.min.js` locally in `assets/gsap.min.js` and copy the target SVG(s) into `assets/`.
2. Build `index.html` following all **6 Production Invariants** in `references/video-production-spec.md`:
   - Root `#root` with `data-composition-id`, exact `data-duration`, `data-width`, `data-height`.
   - Native-resolution `#camera` container (`scale ≤ 1.0` everywhere).
   - Mathematical camera centering so highlight boxes never touch or clip viewport edges.
   - Soft spotlight mask dimming non-focused areas during close-ups.
   - Continuous subtle Ken Burns push-in (`+3%`–`+5%` scale drift) during long narration holds so frames never look frozen.
   - Clean dedicated outro card (or scaled overview with dedicated bottom safe margin) so branding never covers bottom diagram participants.
   - All `<audio class="clip">` tracks synced to exact shot timestamps; all initial GSAP transforms initialized via `tl.set(...)` (zero CSS `transform` conflicts).
3. Run `npx hyperframes lint` and fix all errors (`0 error(s)`) before rendering.

### Phase 4: Render MP4 & Mandatory Frame Visual QA
1. Render the final MP4:
   ```sh
   npx hyperframes render --output <output>.mp4
   ```
2. Verify both video and audio streams exist via `ffprobe`:
   ```sh
   ffprobe -v error -show_entries stream=codec_type,codec_name,sample_rate,channels -of default=noprint_wrappers=1 <output>.mp4
   ```
3. Extract at least **4 distinct key frames** (intro, each major highlight shot, and outro) using separate `ffmpeg -ss <t> -i <output>.mp4 -frames:v 1` calls and **visually inspect every frame**:
   - Text sharpness (zero raster blur when zoomed in);
   - Highlight box alignment & viewport margins (zero edge clipping);
   - Caption readability & zero overlap with highlighted module or bottom participants.
4. Fix any visual flaw in `index.html`, re-render, and re-inspect until clean.

### Phase 5: Deliver Final Summary
Report the MP4 path, resolution/duration/file size, render time, audio/video codecs verified, and any visual fixes made during frame QA.
