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

## Mandatory Frame Visual QA Checklist
Before delivering the final MP4, extract and inspect at least 4 frames (Intro, Close-ups, Outro):
- [ ] Zero `hyperframes lint` errors.
- [ ] `ffprobe` confirms both `h264` video and `aac` audio streams.
- [ ] Zoomed-in diagram text is razor-sharp (no bitmap upscaling blur).
- [ ] Every highlight box is centered with comfortable margins and zero edge clipping.
- [ ] Captions and top header never cover the highlighted diagram region.
- [ ] Outro branding never overlaps bottom swimlane participants.
