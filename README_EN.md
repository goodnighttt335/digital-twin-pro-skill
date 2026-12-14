<div align="center">

# 🏭 Digital Twin Pro Skill

**Turn any coding agent (even lightweight or domestic LLMs) into a photorealistic 3D industrial digital twin studio.**

[![License: MIT](https://img.shields.io/badge/License-MIT-f4c524.svg)](./LICENSE)
[![Agent Skill](https://img.shields.io/badge/Agent_Skill-SKILL.md_Standard-1f9d55.svg)](#quick-start)
[![Three.js](https://img.shields.io/badge/Engine-Native_Three.js-252c33.svg)](#repository-layout)

[简体中文](./README.md) · [English](./README_EN.md) · [🎮 Live Demo (Robotic Arm VLM)](https://goodnighttt335.github.io/demos/arm-vlm/)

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

**Digital Twin Pro Skill** distills 20+ production 3D digital twin projects (bottling plants, automotive stamping/welding/paint/EV assembly shops, automated container ports, smart farms, robotic arms, and refineries) into a deterministic **Agent Skill (`SKILL.md` + references + copy-paste TypeScript prefabs + automated audit & verification scripts)**.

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
  - `verify_sim_template.mjs` — Headless Node 1,200-step collision, continuity, monotonicity & conservation verifier with mutation testing (`VERIFY_MUTATE=1`).
  - `record_virtual_clock.mjs` — Deterministic 60fps virtual-clock Playwright + FFmpeg video recorder.

---

## Automated Quality Gate

```bash
# 1. Run static red-line audit
node skills/industrial-digital-twin/scripts/audit_twin.mjs ./src

# 2. Run pure-logic simulation verification & mutation test
node skills/industrial-digital-twin/scripts/verify_sim_template.mjs
VERIFY_MUTATE=1 node skills/industrial-digital-twin/scripts/verify_sim_template.mjs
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
    <td width="50%" valign="top">
      <img src="./assets/showcase/arm-vlm.jpg" alt="Embodied Robotic Arm VLM" width="100%" />
      <br/>
      <b>5. Embodied 6-DOF Arm VLM · <a href="https://goodnighttt335.github.io/demos/arm-vlm/">🎮 Live Demo</a></b><br/>
      <sub>Analytical 6-DOF IK · multimodal VLM planning · 528KB zero-CDN static bundle on GitHub Pages</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/showcase/refinery.jpg" alt="Coastal Oil Refinery Digital Twin" width="100%" />
      <br/>
      <b>6. Coastal Super Refinery</b><br/>
      <sub>In-place X-ray shell cutaway · process branch highlighting · day/night control room mode</sub>
    </td>
  </tr>
</table>

---

## License

MIT © 2026 Digital Twin Pro Contributors
