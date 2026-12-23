# Source Swimlane Diagram Skill（源码级 UML 泳道图开源技能）

[English](README.md) | 中文

一个面向主流 Coding Agent（Antigravity、Claude Code、Codex、OpenCode、DeepSeek-Harness、Cursor 等）的开源 **一仓双 Skill 套件**，一条流水线打通「源码分析 → 出版级泳道图 → 有声技术短视频」：

1. **`source-swimlane-diagram`**：基于真实源码追踪端到端调用链 → 输出源码证据表 + **出版级 UML 泳道时序图**（支持悬停看源码定位的纯矢量 SVG + 2x 高清 PNG + 可选多页分段图）。
2. **`swimlane-to-video`** *（按需触发）*：读取生成的泳道 SVG 与源码分析文档 → 基于 [HyperFrames](https://github.com/heygen-com/hyperframes) + 本地 GSAP + 神经语音配音，自动渲染 **15 秒～4 分钟高清晰度有声动态运镜短视频（MP4）**（内置 `scale ≤ 1.0` 清晰度铁律、高亮框数学居中防裁边、聚光灯遮罩、微推防僵帧与抽帧验片闭环）。

---

## 效果展示（基于 `deepseek-harness 0.3.0-rc.4` 真实源码自动生成）

> 全程零手绘。下方每一步调用、箭头与组合框均追踪自真实源码，并由内置脚本 `render-svg.mjs` 渲染输出。

### 分段 E：工具调用管道（`loop` / `alt` / `opt` / `par` 嵌套 + Native 并发与 PTC）
![DeepSeek-Harness 0.3.0 工具调用泳道图](examples/deepseek-harness-runtime-E-tools.png)
- [点此查看无损交互式 SVG 原图（浏览器悬停编号看源码定位）](examples/deepseek-harness-runtime-E-tools.svg)

### 分段 F：循环收尾、异常恢复与独立结束状态区
![DeepSeek-Harness 0.3.0 循环收尾与结束状态泳道图](examples/deepseek-harness-runtime-F-completion.png)
- [点此查看无损交互式 SVG 原图（浏览器悬停编号看源码定位）](examples/deepseek-harness-runtime-F-completion.svg)

<details>
<summary><strong>点击展开查看 30 步合一全景 SVG 与分段 A–D（完整 6 阶段全套）</strong></summary>

- **完整 30 步合一全景图**：[点此查看无损交互式 SVG 全景原图（`deepseek-harness-runtime-flow.svg`，悬停任意编号看源码定位）](examples/deepseek-harness-runtime-flow.svg)

#### 分段 A：启动与入队（第 01–04 步）
![DeepSeek-Harness 0.3.0 启动与入队](examples/deepseek-harness-runtime-A-startup.png)

#### 分段 B：步骤准入与上下文组装（第 05–08 步）
![DeepSeek-Harness 0.3.0 步骤准入](examples/deepseek-harness-runtime-B-admission.png)

#### 分段 C：请求重建与历史冻结（第 09–12 步）
![DeepSeek-Harness 0.3.0 请求重建](examples/deepseek-harness-runtime-C-request.png)

#### 分段 D：流式推理、失败尝试与重试（第 13–16 步）
![DeepSeek-Harness 0.3.0 流式推理](examples/deepseek-harness-runtime-D-stream.png)

</details>

---

## 为什么做这个 Skill？

平时让 AI 读源码画架构图，最容易踩 3 个坑：
1. **看 README 脑补**：不追真实调用链，凭目录名或常见框架经验胡乱虚构模块；
2. **画质崩坏 / 中文乱码**：用文生图模型直接画中文必乱码，用普通 Mermaid 框图又丑又漏细节；
3. **排版不规范 / 长图糊成一片**：生命线穿透底部框、文字重叠、组合框未闭合，或者 30 步塞进一张超长图导致手机和 PPT 根本看不清。

`source-swimlane-diagram` 用一套工程化 5 阶段流水线解决上述问题：
- **源码是唯一真相**：强制区分「已确认 / 高可信推断 / 未确认」，先产出带文件路径与符号名的 `runtime-evidence.md` 源码证据表，并支持通过只读单测/模拟调用复核边界行为。
- **交互式纯矢量 SVG + 多页分段模式**：在编号节点内嵌 `<title>` 源码路径提示；超过 20 步的复杂项目自动支持按阶段拆分 `01/N`–`N/N` 独立分段泳道图，并以 UML `ref` 衔接栏自然串联。
- **严格 UML 泳道图硬约束**：顶部固定 `架构分层 → 顶部参与者 → 生命线`，底部固定 `最后返回 → 结束状态 / ref 衔接栏 → 底部参与者 → 页脚`；强制规范同步/异步/返回/异常箭头与 `loop / alt / opt / par` 组合框闭合。
- **零依赖批量与预览渲染脚本**：内置 `scripts/render-svg.mjs`，支持单文件与目录批量渲染、`--scale` 倍率与 `--max-width` 轻量预览导出，自动按 `resvg` → `rsvg-convert` → 本机 Chrome/Chromium/Edge Headless → `inkscape` → `magick` 回退，完美支持中文字体。
- **强制视觉自检闭环**：渲染 PNG 后强制 AI 实际打开图片，对照 12 项清单至少执行一次 **Render → Review → Improve** 修图循环。

---

## 快速安装

### 方式一：通用 Skills CLI 一键安装
```sh
npx skills add bowendev-ai/source-swimlane-skill
```

### 方式二：手动放入 Agent 的 Skills 目录
克隆本仓库后，将 `skills/source-swimlane-diagram` 复制到对应目录即可：
- **Claude Code**：`~/.claude/skills/source-swimlane-diagram`
- **Codex / OpenCode / 通用项目目录**：`~/.agents/skills/source-swimlane-diagram` 或 `<项目根目录>/.agents/skills/source-swimlane-diagram`
- **Antigravity**：`~/.gemini/antigravity/skills/source-swimlane-diagram`

---

## 使用方法

### 1. 生成源码分析文档与 UML 泳道时序图
在任意开源项目根目录打开你的 Coding Agent，直接发一句：

> 「使用 `source-swimlane-diagram` 分析当前项目的完整运行流程，输出源码分析文档、证据表、完整 UML 泳道时序全流程图及按阶段拆分的分段图（SVG + 2x PNG）。」

### 2. 将泳道 SVG 一键转为有声动态解说短视频（MP4）
生成 SVG 泳道图后（需本机 Node.js 22+、`ffmpeg` 及可选 `edge-tts`），直接发一句：

> 「使用 `swimlane-to-video` 把刚才生成的泳道 SVG 做成一条 30～60 秒的竖屏有声技术解说短视频（MP4），带镜头高亮、字幕与抽帧验片。」

### 渲染脚本常用命令
```sh
# 渲染单张 SVG 为 2 倍高清 PNG
node skills/source-swimlane-diagram/scripts/render-svg.mjs docs/architecture/app-runtime-flow.svg --scale 2

# 批量渲染整个目录的分段 SVG
node skills/source-swimlane-diagram/scripts/render-svg.mjs docs/architecture/app-runtime-sections --scale 2

# 导出宽度 1600px 的轻量预览 PNG（适合 GitHub README 或防社交平台压缩）
node skills/source-swimlane-diagram/scripts/render-svg.mjs docs/architecture/app-runtime-flow.svg preview.png --max-width 1600
```

### 默认产出物（`docs/architecture/`）
- `<project>-source-analysis.md`：真实核心机制与运行时深度分析报告
- `<project>-runtime-model.md`：高度抽象的文本调用闭环模型
- `<project>-runtime-evidence.md`：每一步对应的源码路径、类/函数与可信度证据表
- `<project>-runtime-flow.svg` / `.png`：完整交互式纯矢量 SVG 与 2x 高清 PNG
- `<project>-runtime-sections/`：可选的多页分段 UML 泳道图（`01/N`–`N/N`）

---

## 仓库结构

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

## 开源协议

MIT © BowenDev
