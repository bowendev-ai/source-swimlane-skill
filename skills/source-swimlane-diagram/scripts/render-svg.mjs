#!/usr/bin/env node
/**
 * Zero-dependency SVG to high-DPI PNG renderer with CJK-friendly multi-engine fallback.
 *
 * Usage:
 *   Single file:
 *     node render-svg.mjs <input.svg> [output.png] [--scale 2] [--max-width 1600] [--engine auto|resvg|rsvg|chrome|inkscape|magick]
 *   Batch directory:
 *     node render-svg.mjs <input-dir> [output-dir] [--scale 2] [--max-width 1600] [--engine auto|...]
 *
 * Engine detection order (auto):
 *   1. resvg (Rust SVG renderer)
 *   2. rsvg-convert (librsvg)
 *   3. Local Chrome / Chromium / Edge Headless (best CJK system font fidelity on macOS/Windows/Linux)
 *   4. inkscape
 *   5. magick (ImageMagick 7)
 */

import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

function printUsage() {
  console.error(
    'Usage: node render-svg.mjs <input.svg|input-dir> [output.png|output-dir] [--scale <number>] [--max-width <px>] [--engine auto|resvg|rsvg|chrome|inkscape|magick]',
  )
}

function parseArgs(argv) {
  const positional = []
  let scale = 2
  let maxWidth = null
  let engine = 'auto'

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') {
      printUsage()
      process.exit(0)
    } else if (arg === '--scale' || arg === '-s') {
      const next = argv[++i]
      scale = Number(next)
      if (!Number.isFinite(scale) || scale <= 0) {
        throw new Error(`Invalid --scale value: ${next}`)
      }
    } else if (arg === '--max-width' || arg === '-w') {
      const next = argv[++i]
      maxWidth = Number(next)
      if (!Number.isFinite(maxWidth) || maxWidth <= 0) {
        throw new Error(`Invalid --max-width value: ${next}`)
      }
    } else if (arg === '--engine' || arg === '-e') {
      engine = argv[++i] ?? ''
      if (!['auto', 'resvg', 'rsvg', 'chrome', 'inkscape', 'magick'].includes(engine)) {
        throw new Error(`Unsupported --engine value: ${engine}`)
      }
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`)
    } else {
      positional.push(arg)
    }
  }

  if (positional.length < 1 || positional.length > 2) {
    printUsage()
    process.exit(1)
  }

  return {
    inputTarget: resolve(positional[0]),
    outputTarget: positional[1] ? resolve(positional[1]) : null,
    scale,
    maxWidth,
    engine,
  }
}

function parseSvgDimensions(svgText) {
  const svgTagMatch = svgText.match(/<svg\b[^>]*>/i)
  if (!svgTagMatch) {
    throw new Error('Input file does not contain a valid <svg> root element.')
  }
  const tag = svgTagMatch[0]
  const widthMatch = tag.match(/\bwidth\s*=\s*["']\s*([0-9.]+)(?:px)?\s*["']/i)
  const heightMatch = tag.match(/\bheight\s*=\s*["']\s*([0-9.]+)(?:px)?\s*["']/i)
  if (widthMatch && heightMatch) {
    const width = Math.ceil(Number(widthMatch[1]))
    const height = Math.ceil(Number(heightMatch[1]))
    if (width > 0 && height > 0) return { width, height }
  }

  const viewBoxMatch = tag.match(/\bviewBox\s*=\s*["']\s*[-0-9.]+\s+[-0-9.]+\s+([0-9.]+)\s+([0-9.]+)\s*["']/i)
  if (viewBoxMatch) {
    const width = Math.ceil(Number(viewBoxMatch[1]))
    const height = Math.ceil(Number(viewBoxMatch[2]))
    if (width > 0 && height > 0) return { width, height }
  }

  throw new Error('Could not determine SVG width/height from <svg> width/height or viewBox attributes.')
}

function commandExists(bin) {
  const checker = process.platform === 'win32' ? 'where' : 'which'
  const res = spawnSync(checker, [bin], { stdio: 'ignore' })
  return res.status === 0
}

function findChromeBinary() {
  const candidates = process.platform === 'darwin'
    ? [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
      ]
    : process.platform === 'win32'
      ? [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
      : ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge']

  for (const candidate of candidates) {
    if (candidate.includes('/') || candidate.includes('\\')) {
      if (existsSync(candidate)) return candidate
    } else if (commandExists(candidate)) {
      return candidate
    }
  }
  return null
}

function detectEngine(preferred) {
  const checks = {
    resvg: () => (commandExists('resvg') ? 'resvg' : null),
    rsvg: () => (commandExists('rsvg-convert') ? 'rsvg-convert' : null),
    chrome: () => findChromeBinary(),
    inkscape: () => (commandExists('inkscape') ? 'inkscape' : null),
    magick: () => (commandExists('magick') ? 'magick' : null),
  }

  if (preferred !== 'auto') {
    const bin = checks[preferred]()
    if (!bin) throw new Error(`Requested engine "${preferred}" is not installed on this machine.`)
    return { name: preferred, bin }
  }

  for (const name of ['resvg', 'rsvg', 'chrome', 'inkscape', 'magick']) {
    const bin = checks[name]()
    if (bin) return { name, bin }
  }

  throw new Error(
    [
      'No supported SVG-to-PNG renderer found.',
      'Install one of the following:',
      '  - macOS:  brew install resvg   (or: brew install librsvg)',
      '  - Linux:  sudo apt install librsvg2-bin   (or install Chromium / resvg)',
      '  - Any OS: Install Google Chrome / Chromium or resvg',
    ].join('\n'),
  )
}

function renderWithChrome(chromeBin, svgText, { width, height }, outputPath, effectiveScale) {
  const tempDir = mkdtempSync(join(tmpdir(), 'dsh-svg-render-'))
  try {
    const htmlPath = join(tempDir, 'render.html')
    const profileDir = join(tempDir, 'chrome-profile')
    const renderW = Math.max(1, Math.round(width * effectiveScale))
    const renderH = Math.max(1, Math.round(height * effectiveScale))
    // Use CSS scaling + DPR=1 when downscaling (effectiveScale < 1), or DPR=effectiveScale when upscaling.
    const dpr = effectiveScale >= 1 ? effectiveScale : 1
    const cssW = effectiveScale >= 1 ? width : renderW
    const cssH = effectiveScale >= 1 ? height : renderH
    // Add a small vertical safety buffer so Chrome headless never clips bottom footers.
    const padY = 16
    const winH = cssH + padY * 2

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    width: ${cssW}px;
    height: ${winH}px;
    overflow: hidden;
    background: #ffffff;
  }
  body > svg {
    display: block;
    margin-top: ${padY}px;
    width: ${cssW}px;
    height: ${cssH}px;
  }
</style>
</head>
<body>${svgText}</body>
</html>`
    writeFileSync(htmlPath, html, 'utf8')

    const args = [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      `--user-data-dir=${profileDir}`,
      '--default-background-color=ffffffff',
      `--force-device-scale-factor=${dpr}`,
      `--window-size=${cssW},${winH}`,
      '--virtual-time-budget=2000',
      `--screenshot=${outputPath}`,
      pathToFileURL(htmlPath).href,
    ]
    execFileSync(chromeBin, args, { stdio: 'pipe' })
  } finally {
    rmSync(tempDir, { recursive: true, force: true })
  }
}

function readPngDimensions(pngPath) {
  const buf = readFileSync(pngPath)
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') {
    throw new Error(`Rendered output is not a valid PNG: ${pngPath}`)
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  }
}

function renderOne(inputPath, outputPath, { scale, maxWidth, engineInfo }) {
  const svgText = readFileSync(inputPath, 'utf8')
  const dims = parseSvgDimensions(svgText)
  const effectiveScale = maxWidth !== null
    ? Math.min(scale, maxWidth / dims.width)
    : scale

  mkdirSync(dirname(outputPath), { recursive: true })

  const { name, bin } = engineInfo
  switch (name) {
    case 'resvg':
      execFileSync(bin, ['--zoom', String(effectiveScale), inputPath, outputPath], { stdio: 'pipe' })
      break
    case 'rsvg':
      execFileSync(bin, ['--zoom', String(effectiveScale), '--format', 'png', '--output', outputPath, inputPath], { stdio: 'pipe' })
      break
    case 'chrome':
      renderWithChrome(bin, svgText, dims, outputPath, effectiveScale)
      break
    case 'inkscape':
      execFileSync(
        bin,
        [inputPath, '--export-type=png', `--export-filename=${outputPath}`, `--export-dpi=${Math.round(96 * effectiveScale)}`],
        { stdio: 'pipe' },
      )
      break
    case 'magick':
      execFileSync(
        bin,
        ['-density', String(Math.round(96 * effectiveScale)), '-background', 'white', inputPath, outputPath],
        { stdio: 'pipe' },
      )
      break
    default:
      throw new Error(`Unhandled engine: ${name}`)
  }

  const outDims = readPngDimensions(outputPath)
  const sizeKb = (statSync(outputPath).size / 1024).toFixed(1)
  console.log(
    `Rendered ${outputPath} via ${name} (SVG ${dims.width}x${dims.height} -> PNG ${outDims.width}x${outDims.height}, ${sizeKb} KB)`,
  )
}

function main() {
  const { inputTarget, outputTarget, scale, maxWidth, engine: preferred } = parseArgs(process.argv.slice(2))
  if (!existsSync(inputTarget)) {
    throw new Error(`Input path not found: ${inputTarget}`)
  }

  const engineInfo = detectEngine(preferred)
  const stat = statSync(inputTarget)

  if (stat.isDirectory()) {
    const outDir = outputTarget ?? inputTarget
    const svgs = readdirSync(inputTarget)
      .filter(f => f.toLowerCase().endsWith('.svg'))
      .sort()
    if (svgs.length === 0) {
      throw new Error(`No .svg files found in directory: ${inputTarget}`)
    }
    for (const file of svgs) {
      const inPath = join(inputTarget, file)
      const outPath = join(outDir, `${basename(file, extname(file))}.png`)
      renderOne(inPath, outPath, { scale, maxWidth, engineInfo })
    }
  } else {
    const outPath = outputTarget ?? join(dirname(inputTarget), `${basename(inputTarget, extname(inputTarget))}.png`)
    renderOne(inputTarget, outPath, { scale, maxWidth, engineInfo })
  }
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
