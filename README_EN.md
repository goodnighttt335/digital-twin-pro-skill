<div align="center">

# 🏭 Digital Twin Pro Skill

**Build interactive industrial 3D prototypes with coding agents. Includes a runnable conveyor example. Showcase projects illustrate the workflow. Cross-model results have not been benchmarked.**

[![License: MIT](https://img.shields.io/badge/License-MIT-f4c524.svg)](./LICENSE)
[![Agent Skill](https://img.shields.io/badge/Agent_Skill-SKILL.md_Standard-1f9d55.svg)](#quick-start)
[![Three.js](https://img.shields.io/badge/Engine-Native_Three.js-252c33.svg)](#repository-layout)

[简体中文](./README.md) · [English](./README_EN.md) · **[🏛️ Live 3D Exhibition (Play 4 Real Digital Twin Factories)](https://goodnighttt335.github.io/digital-twin-showcase/)**

<br/>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/showcase/dashui-demo.gif" alt="Bottling Factory Digital Twin Demo" width="100%" />
      <br/>
      <sub><b>Procedural Bottling Plant</b>: 60-valve cutaway · single-bottle tracking · 900K+ collision assertions</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/showcase/ev-assembly-demo.gif" alt="EV Final Assembly Digital Twin Demo" width="100%" />
      <br/>
      <sub><b>EV Final Assembly Shop</b>: 3-layer industrial ecology · live SCADA dashboard · 800V battery exploded view</sub>
    </td>
  </tr>
</table>

</div>

---

## Why Digital Twin Pro Skill?

Out of the box, most LLMs generate 3D industrial web apps that suffer from the exact same failure modes:
- **Cheap neon cyberpunk look** (pitch-black canvas, glowing cyan wireframes, overblown bloom);
- **Plastic toy PBR** (`clearcoat` on industrial paint, half-metallic `0.2~0.5` materials, `ACESFilmicToneMapping` crushing clean whites into muddy gray);
- **Clipping & teleporting animations** (frame-accumulated `x += v * dt` logic that explodes on tab switch or speed changes);
- **Fake random KPIs & overlapping labels** (`Math.random()` dashboard numbers and unreadable floating tags).

**Digital Twin Pro Skill** distills 20+ production 3D digital twin projects (bottling plants, automotive stamping/welding/paint/EV assembly shops, automated container ports, smart farms, and refineries) into a deterministic **Agent Skill (`SKILL.md` + references + copy-paste TypeScript prefabs + automated audit & verification scripts)**.

---

## 🎨 Digital Twin Visual Style Presets (5+1 Core Industrial + 6 Practical Extensions)

Pick any style ID in your prompt—the agent reads [`references/07-style-presets.md`](./skills/industrial-digital-twin/references/07-style-presets.md) to lock background, palette, lighting, and tone mapping automatically (every style supports the one-click **3-Column Executive Dashboard** overlay):

### Tier 1: Production Industrial Styles (Real Showcase)

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="./assets/showcase/ev-assembly.jpg" alt="Style A Photorealistic PBR Industrial" width="100%" />
      <br/><sub><b><code>Style A</code> PBR Industrial (Default)</b><br/>70/20/10 palette · charcoal steel · NeutralToneMapping</sub>
    </td>
    <td width="33%" valign="top">
      <img src="./assets/showcase/dashui-factory.jpg" alt="Style B Dark Graphite Tech" width="100%" />
      <br/><sub><b><code>Style B</code> Dark Graphite Tech</b><br/>Graphite canvas · industrial orange · brushed steel</sub>
    </td>
    <td width="33%" valign="top">
      <img src="./assets/showcase/smart-farm.jpg" alt="Style C Stylized Diorama Sandbox" width="100%" />
      <br/><sub><b><code>Style C</code> Miniature Sandbox</b><br/>Warm sun / cool shadow · matte non-glare diorama</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <img src="./assets/showcase/refinery.jpg" alt="Style D Day/Night X-Ray Control" width="100%" />
      <br/><sub><b><code>Style D</code> Day/Night X-Ray</b><br/>In-place shell cutaway · warm night lighting</sub>
    </td>
    <td width="33%" valign="top">
      <img src="./assets/showcase/volt-port.jpg" alt="Style E Macro Fleet Dispatch" width="100%" />
      <br/><sub><b><code>Style E</code> Macro Dispatch</b><br/>Top-down logistics · 36+ A* fleet routing</sub>
    </td>
    <td width="33%" valign="top">
      <img src="./assets/showcase/biw-stamping-welding.jpg" alt="Dashboard Mode Overlay" width="100%" />
      <br/><sub><b><code>+ Dashboard</code> Executive Overlay</b><br/>One-click 3-column SCADA cockpit (Blue / Emerald)</sub>
    </td>
  </tr>
</table>

### Tier 2: 6 Practical Digital Twin Extensions (Blueprint / Lightweight 3D / Console UI)

<table>
  <tr>
    <td width="33%" align="center"><img src="./assets/styles/blueprint.jpg" width="100%" /><br/><sub><b><code>blueprint</code></b> · CAD Blueprint</sub></td>
    <td width="33%" align="center"><img src="./assets/styles/isometric.jpg" width="100%" /><br/><sub><b><code>isometric</code></b> · Isometric Diorama</sub></td>
    <td width="33%" align="center"><img src="./assets/styles/low-poly.jpg" width="100%" /><br/><sub><b><code>low-poly</code></b> · Lightweight Low Poly</sub></td>
  </tr>
  <tr>
    <td width="33%" align="center"><img src="./assets/styles/cel-shading.jpg" width="100%" /><br/><sub><b><code>cel-shading</code></b> · Toon Technical Outline</sub></td>
    <td width="33%" align="center"><img src="./assets/styles/glassmorphism.jpg" width="100%" /><br/><sub><b><code>glassmorphism</code></b> · Frosted Glass HUD</sub></td>
    <td width="33%" align="center"><img src="./assets/styles/bento.jpg" width="100%" /><br/><sub><b><code>bento</code></b> · Bento SCADA Grid</sub></td>
  </tr>
</table>

<sub>* Full Three.js rendering, lighting, and CSS token mappings live in `references/07-style-presets.md`.</sub>

---

## Quick Start

```bash
# Recommended: one-command install via npx skills
npx skills add goodnighttt335/digital-twin-pro-skill

# Or clone manually
git clone https://github.com/goodnighttt335/digital-twin-pro-skill.git

# Claude Code (global)
cp -r digital-twin-pro-skill/skills/industrial-digital-twin ~/.claude/skills/

# Antigravity / .agents standard
cp -r digital-twin-pro-skill/skills/industrial-digital-twin ./.agents/skills/
```

Then prompt your agent:
> *"Use the `industrial-digital-twin` skill to build a 3D digital twin for an injection molding line with robotic pick-and-place, 30s takt time, in-place X-ray view of the screw and mold, defect injection/NG rejection, and a one-click executive dashboard mode."*

---

## What's Inside

- **`skills/industrial-digital-twin/SKILL.md`**: Compact (<200 lines) core orchestration with strict primacy/recency guardrails and a 6-phase state-locked workflow.
- **`references/` (6 domain specs)**: Anti-plastic PBR (`NeutralToneMapping(0.85)` + blurred PMREM), 3-layer industrial ecology, pure-function `pose = f(time)` kinematics, frost-glass collision-avoiding tags + exploded/X-ray/tour/dashboard UI, LOD & real WebSocket/SSE telemetry adapter, and weak-model guardrails.
- **`templates/` (ready-to-use code)**:
  - `surfaces.ts` — Anti-plastic `paint()` / `metal()` / `epoxyFloor` / `wireMesh` / blurred PMREM + `ResourceKit` disposal pool.
  - `industrialProps.ts` — 9 parametric industrial prefabs (green walkway, wire safety fence, PLC cabinet with curved conduits, dual HMI, 3-color Andon tower, inspector, racks, forklift, bridge crane).
  - `simClock.ts` — Dual clock (`simTime` / `wallTime`), 4-state machine (`RUNNING` / `ALARM_SLOW` / `ESTOP` / `RAMP_UP`), and `DataSourceAdapter`.
  - `stationTags.ts` — Zero-React DOM/SVG floating capsules with dense-angle dual-column collision avoidance.
  - `singlefile-starter.html` — Zero-build single-file industrial starter template.
- **`scripts/` (deterministic tooling)**:
  - `audit_twin.mjs` — Static red-line linter catching anti-plastic violations, R3F mixing, fake `Math.random()` KPIs, missing `dt` clamping, and shader `pow()` NaNs.
  - `verify_sim_template.mjs` — discrete flow checks against the supplied entry.
  - `record_virtual_clock.mjs` — Deterministic 60fps virtual-clock Playwright + FFmpeg video recorder.

---

## Start a standalone workspace

From skills/industrial-digital-twin run `node scripts/init-project.mjs farm ../my-farm` with a new destination. Inside that folder run `npm ci`, `npm test`, then `npm run build` and open dist/farm.html. Use line for the conveyor. Seven routing profiles are planning aids. The two executable examples use simulated data. Eight runtime presets change lighting, surface and UI parameters. Showcase assets are illustrative.

## Automated Quality Gate

```bash
# Node 22.18+, four-station example. Source uses CDN, dist/twin.html is offline.
cd skills/industrial-digital-twin
npm ci
npm test
npx playwright install chromium
npm run browser
# Replace paths with the actual trusted project. Tests alone do not certify it.
node scripts/audit_twin.mjs /path/to/project/src
node scripts/verify_sim_template.mjs --entry /path/to/project/src/sim.mjs
```

---

## Showcase — Built with This Methodology

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/showcase/dashui-factory.jpg" alt="Bottling Plant Digital Twin" width="100%" />
      <br/>
      <b>1. Bottling Plant (Zero External Models)</b><br/>
      <sub>Pure procedural Three.js · takt-derived geometry · 903,165 headless assertions · defect NG rejection · anti-flicker pipeline</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/showcase/ev-assembly.jpg" alt="EV Final Assembly Digital Twin" width="100%" />
      <br/>
      <b>2. EV Final Assembly Shop</b><br/>
      <sub>70/20/10 PBR palette · <code>NeutralToneMapping</code> · 3-layer prefabs · collision-avoiding tags · 800V battery pack exploded view</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/showcase/biw-stamping-welding.jpg" alt="Automotive Stamping & Welding" width="100%" />
      <br/>
      <b>3. Automotive Stamping &amp; Body-in-White</b><br/>
      <sub>22 articulated robots · 3-tier LOD &amp; VRAM lifecycle · single-draw-call welding sparks · guided camera tour</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/showcase/volt-port.jpg" alt="Automated Container Port" width="100%" />
      <br/>
      <b>4. Automated Container Port &amp; Battery Plant</b><br/>
      <sub>36-vehicle A* routing with zero-collision verification · crane/yard sync · lightweight floating HUD</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <img src="./assets/showcase/refinery.jpg" alt="Coastal Oil Refinery Digital Twin" width="66%" />
      <br/>
      <b>5. Coastal Super Refinery</b><br/>
      <sub>In-place X-ray shell cutaway · process branch highlighting · day/night control room mode</sub>
    </td>
  </tr>
</table>

---

## License

MIT © 2026 Digital Twin Pro Contributors
