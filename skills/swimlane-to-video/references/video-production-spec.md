# HyperFrames Video Production Specification (6 Core Invariants)

Apply these six battle-tested invariants whenever authoring a `swimlane-to-video` composition.

---

## 1. Retina Sharpness Invariant (`scale <= 1.0` Always)
Browsers rasterize elements with `transform` / `will-change: transform` at their **CSS layout dimensions**. If you lay out an SVG at `1080px` wide and zoom to `scale: 1.75`, Chrome upscales a low-res bitmap and blurs every label.
- **Rule**: Lay out `#camera` and the diagram `<img>` / inline `<svg>` at full native high resolution (at least `2560px` wide, or `2x` the target viewport width).
- **Overview shot**: Scale **down** (e.g., `scale: 0.40`–`0.42` for a `2560px` diagram inside a `1080px` viewport).
- **Close-up shot**: Scale to `0.65`–`0.95` (strictly `≤ 1.0`), guaranteeing razor-sharp text with zero GPU upscaling blur.

## 2. Mathematical Camera Centering & Safe Margins (No Clipped Highlight Boxes)
Never eyeball camera `x, y, scale` coordinates—guessed values clip highlight box borders against screen edges.
- Define viewport safe area excluding top header bar (`safeTop ≈ 120px`), bottom caption card (`safeBottom ≈ 250px`), and horizontal padding (`padX = 48px`):
  - `safeW = viewportW - 2 * padX`
  - `safeH = viewportH - safeTop - safeBottom`
  - `safeCenterX = viewportW / 2`
  - `safeCenterY = safeTop + safeH / 2`
- For any target highlight box `{ left, top, width, height }` in native diagram coordinates:
  ```js
  const pad = 40; // breathing room around the focus box in native units
  const targetScale = Math.min(
    1.0, // enforce Sharpness Invariant
    safeW / (box.width + pad * 2),
    safeH / (box.height + pad * 2),
  );
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const targetX = safeCenterX - cx * targetScale;
  const targetY = safeCenterY - cy * targetScale;
  ```
- Every highlight box is guaranteed 100% centered with generous margins on all four sides.

## 3. Spotlight Dimming Mask (Clear Visual Hierarchy)
When zooming into one section of a dense diagram, neighboring swimlanes remain bright and compete for attention.
- Place a lightweight SVG/CSS spotlight overlay over `#camera` during close-ups that dims outside the active highlight rectangle (`rgba(11, 25, 44, 0.28)`–`0.35`) while keeping the highlighted region 100% crisp and bright.

## 4. Continuous Micro-Motion (Ken Burns Anti-Freeze)
Narration segments often run 6–10 seconds. If the camera stops moving after 0.9s, the frame looks frozen for the remaining 7+ seconds.
- After arriving at `(targetX, targetY, targetScale)`, apply a gentle linear/sine slow push-in across the rest of the shot (`scale: targetScale → Math.min(1.0, targetScale * 1.04)`, re-centered on `(cx, cy)`), plus a subtle top/bottom timeline progress bar so the video feels alive at every frame.

## 5. Non-Obscuring Outro & Branding
Never place a floating watermark pill directly over the bottom participant boxes of the overview diagram.
- Either reserve dedicated vertical margin below the scaled overview diagram (`scale` slightly smaller so bottom participants sit cleanly above the outro bar), or transition smoothly into a clean dedicated 1.5–2s closing brand card.

## 6. Offline Assets, Zero Lint Errors & Clean Audio
- **Bundle GSAP locally**: Put `gsap.min.js` in `assets/gsap.min.js` (never link `cdnjs` or external CDNs).
- **Zero CSS/GSAP transform conflict**: Never put `transform: translate...` in CSS on elements animated by GSAP; initialize all transforms with `tl.set(...)` at `t = 0` and animate only composite-safe properties (`x`, `y`, `xPercent`, `yPercent`, `scale`, `opacity`).
- **Audio quality**: Match TTS voice to output language, measure every clip via `ffprobe` to compute exact timeline alignment, and use real royalty-free ambient/electronic BGM at low ducked volume (`0.15–0.22`) rather than harsh raw sine waves.

---

## 7. Clarity-First Technical Scripting & Pacing (Make Viewers Understand Immediately)
Visual polish is wasted if a viewer finishes a 30s video without understanding what problem is being solved.
- **Name Subject + Problem in the First 3s**: Never open with cryptic riddles. Immediately tell the viewer *which project/mechanism* is being analyzed and *what concrete problem* it solves (e.g., `"Today we trace DeepSeek-Harness 0.3's tool pipeline: how it runs tools in parallel without breaking conversation order."`).
- **Roadmap First, Details Second**: Give a 1-sentence mental map before zooming into steps (e.g., `"Three stages: pre-check & approval → grouped execution → ordered commit."`), and label each subsequent shot clearly (`Step 1 / 2 / 3`) so viewers never lose orientation.
- **Concrete Scenarios Over Abstract `A / B` Placeholders**: Replace abstract labels (`Tool A`, `Task B`, `Module X`) with real everyday developer actions (e.g., `"fetching an API (3s)"`, `"reading a local file (0.1s)"`, `"editing code"`), and state the failure consequence if done naively before revealing the source-code solution.
- **Unhurried Pace + Breathing Pauses + Short Keyword Captions**: Keep technical narration at natural pace (`+0%` to `+3%`), leave `0.3–0.4s` breathing gaps between shots, and display concise high-impact keyword captions (6–10 Chinese characters or 4–8 English words) instead of long sentences competing with the swimlane diagram.

---

## Mandatory Frame Visual QA Checklist
Before delivering the final MP4, extract and inspect at least 4 frames (Intro, Close-ups, Outro):
- [ ] Zero `hyperframes lint` errors.
- [ ] `ffprobe` confirms both `h264` video and `aac` audio streams.
- [ ] First 3 seconds clearly state the project, mechanism, and concrete problem (no abstract `A/B` riddles).
- [ ] Zoomed-in diagram text is razor-sharp (no bitmap upscaling blur).
- [ ] Every highlight box is centered with comfortable margins and zero edge clipping.
- [ ] Captions are concise and never cover the highlighted diagram region.
- [ ] Outro branding never overlaps bottom swimlane participants.
