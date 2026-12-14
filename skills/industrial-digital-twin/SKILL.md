---
name: industrial-digital-twin
description: Build production-grade, photorealistic 3D industrial digital twin web simulations (factories, assembly lines, machinery, ports, warehouses, smart farms, robotics) using Three.js. Use this whenever the user asks to create a digital twin, factory simulation, 3D workshop, equipment visualization, SCADA/MES 3D dashboard, or interactive industrial web page ("数字孪生", "三维仿真", "工业车间", "产线可视化", "3D工厂", "设备拆解", "智慧大屏"). Optimized with deterministic templates, prefabs, and automated guardrails so even lightweight or domestic LLMs produce studio-grade results.
license: MIT
---

# Industrial Digital Twin Pro — 工业级 3D 数字孪生构建规范

> **【最高优先级硬红线 · 任何时候不得违背】**
> 1. **禁止塑料感与廉价蓝黑赛博风**：默认采用「高密度写实 PBR 工业基准」（浅灰白厂房 + 深炭灰钢构 `#252c33` + 灰白黄全屏 3D UI），严禁默认生成深蓝黑背景 + 满屏霓虹发光线框 + 过曝 Bloom。
> 2. **去塑料感三大铁律**：涂装漆面强制 `metalness: 0` 且**禁用 `clearcoat`**；真金属强制 `metalness: 1` 配拉丝粗糙度变化；渲染器锁定 **`THREE.NeutralToneMapping`（`exposure: 0.82~0.88`）** 与**模糊室内 PMREM 环境贴图**（严禁用 `ACESFilmic` 把白板压灰）。
> 3. **逻辑与渲染彻底分离**：仿真逻辑必须写成不依赖 Three.js 的纯函数 **`pose = f(time)`**，由单一仿真时钟驱动，严禁在 `requestAnimationFrame` 里用逐帧累加控制产线/工件位置。
> 4. **严禁 React Three Fiber (R3F) 混跑 & 严禁状态污染**：大型工程一律用 `Vite + React + TS + Zustand + 原生 Three.js`（或零构建单文件 HTML）；Zustand 只存低频序列化快照（≤10Hz），**绝不允许把 `THREE.Object3D`、`Scene` 或每帧坐标塞进 React State / Zustand**；整页只能有唯一 `WebGLRenderer` 与唯一 `rAF`。
> 5. **严禁一次性输出全部代码**：必须严格按下方 6 阶段顺序推进，每阶段完成后验证通过再进下一阶段。
> 6. **严禁伪造随机 KPI**：所有看板数据必须由仿真状态确定性算出，严禁 `Math.random()` 假跳数，且界面角落必须清晰标注「演示数据」（接入真实后端前）。

---

## 0. 开工前信息采集（5 项工艺填空）

如果用户需求模糊，**先用最简短的方式向用户确认以下 5 项**（若用户未答全，则按真实行业常识给出合理默认规格并写明「示意量级」，不要卡住不动）：

1. **设备或产线名称**：（例：1.5L 瓶装水灌装车间 / 汽车焊装车间 / 卧式注塑机 / 自动化集装箱港口 / 立库）
2. **真实工艺顺序**：（例：吹瓶 → 风送 → 灌装旋盖 → 灯检 → 套标 → 膜包 → 码垛 → 缠膜 → AGV 出货）
3. **核心节拍（Takt Time）**：（例：0.15s/瓶、4s/件、30s/模、75s/台）
4. **想看清的内部结构**：（例：灌装阀与星轮、螺杆与模具、电池包电芯、反应塔盘）
5. **交付形态与风格**：
   - **路线 A（零安装快速演示 / 国模单文件首选）**：单文件 HTML（直接基于 `templates/singlefile-starter.html` 改造，双击浏览器即可运行）。
   - **路线 B（完整工程化项目）**：`Vite + React 19 + TypeScript + Zustand + 原生 Three.js`（支持多车间路由、三档 LOD、自动化单测与 GitHub Pages 一键部署）。
   - **视觉预设（见 `references/07-style-presets.md`）**：默认 `Style A`（高密度写实 PBR 工业风），可选 `Style B`（深石墨工业科普）、`Style C`（微缩沙盘）、`Style D`（昼夜中控原位透视）、`Style E`（宏观调度），以及 6 种数字孪生扩展风格（`blueprint` 工程蓝图 / `isometric` 等距微缩 / `low-poly` 低多边形 / `cel-shading` 三渲二 / `glassmorphism` 玻璃拟态 UI / `bento` 网格看板）；均可叠加「一键商业大屏模式」。

---

## 1. 渐进式知识与资产索引（按需读取，勿一次性全读）

不要凭记忆猜实现细节。进入对应阶段时，**必须先读取对应的参考文档与模板代码**：

| 当前阶段 | 必读参考文档 | 直接复用的模板 / 工具 |
| :--- | :--- | :--- |
| 视觉、材质、打光、防闪烁 | `references/01-visual-pbr-anti-plastic.md` | `templates/surfaces.ts` |
| 数字孪生视觉风格查表（5+1 工业核心 + 6 实用扩展） | `references/07-style-presets.md` | `assets/styles/`（视觉参考） |
| 厂房布局、破除白盒、工业密度 | `references/02-scene-layout-3-layers.md` | `templates/industrialProps.ts` |
| 纯函数仿真、节拍推导、防穿模 | `references/03-pure-sim-and-kinematics.md` | `templates/simClock.ts` |
| 全屏 UI、悬浮标牌、爆炸/透视/演练/大屏 | `references/04-ui-hud-and-interactions.md` | `templates/stationTags.ts` |
| LOD、性能优化、真实数据接入、静态部署 | `references/05-performance-lod-and-deploy.md` | `templates/singlefile-starter.html` |
| 自动验证、红线巡检、录屏、弱模型排障 | `references/06-weak-model-guardrails.md` | `scripts/audit_twin.mjs`、`scripts/verify_sim_template.mjs`、`scripts/record_virtual_clock.mjs` |

---

## 2. 六阶段严格状态锁工作流（Sequential State-Locked Workflow）

**执行铁律**：逐阶段推进。每完成一个阶段，向用户简述「本阶段做了什么 + 怎么看效果 + 自动检查结果」，再继续下一阶段。

### Phase 1：工艺规格冻结（Spec-Driven Geometry）
- [ ] 在项目内创建 `docs/process-spec.md` 与 `spec.ts`（或配置对象），固化：工序清单、真实米制尺度（Y-up）、工艺节拍 `taktSec`。
- [ ] **几何由规格数学推导**：输送线速度、转盘/星轮节圆半径、工位中心距、机械臂工作半径必须由节拍与工件间距公式算出，禁止手调魔法数字。
- [ ] 为核心工件定义全局唯一编号规则（如 `BOT-000102` / `BIW-001000`）。

### Phase 2：纯逻辑仿真与自动验证（Pure Sim First）
- [ ] 先读 `references/03-pure-sim-and-kinematics.md`，直接复用 `templates/simClock.ts`。
- [ ] 编写零 Three.js 依赖的 `sim.ts`：输入仿真时刻 `t`（秒），输出所有运动部件位姿、工件世界坐标与状态、良率/OEE/产量统计。
- [ ] 每道工序拆成「等待 → 动作 → 保持 → 复位」分阶段状态；实现全线状态机（`RUNNING` / `ALARM_SLOW(60%)` / `ESTOP(0%)` / `RAMP_UP(2.5s)`）。
- [ ] **强制门禁**：基于 `scripts/verify_sim_template.mjs` 运行至少 1000 个时刻采样检查（无工件重叠、无位置跳变、状态单调不倒退、进出计数守恒、交接连续），全部通过才进入 Phase 3。

### Phase 3：写实 PBR 场景与三层工业生态搭建
- [ ] 先读 `references/01-visual-pbr-anti-plastic.md` 与 `references/02-scene-layout-3-layers.md`。
- [ ] **直接复制并复用** `templates/surfaces.ts`（材质工厂 + 模糊工业环境贴图）与 `templates/industrialProps.ts`（三层预制件库），不要从零手写低质量 `MeshStandardMaterial`。
- [ ] 按「前—中—后」三层工业生态布景：
  - **前景层（南侧）**：翠绿人行安全通道 + 黄钢管护栏 + PLC 弯管配电柜 + 双屏 HMI + 反光背心巡检员（**南侧严禁高大立柱遮挡视线**）。
  - **中景层（主产线）**：深炭灰钢构门架 `#252c33` + 通透视窗 + **镂空金属丝网围栏**（禁实心白盒）+ 真实多面完整设备 + 机械臂黑色波纹管线包 + 三色安灯塔。
  - **背景层（北侧）**：多层货架/辅机储罐 + 通道自动往返叉车/AGV + 压型钢板北墙与大字墙标 + 屋顶钢桁架（支持一键显隐）。
- [ ] 重复物件（滚轮、护栏柱、托盘、大量工件）必须使用 `InstancedMesh` 合批并保留实例拾取。

### Phase 4：高级交互、演出与双模式 UI
- [ ] 先读 `references/04-ui-hud-and-interactions.md`，直接复用 `templates/stationTags.ts`。
- [ ] **全屏 3D + 灰白黄默认折叠控制条**：顶部简洁标题与视角/画质自绘下拉框，工位列表与参数默认收起；底部紧凑播放控制（播放/暂停、倍速 `0.25x~8x`、时间轴拖拽、导演巡游）。
- [ ] **磨砂圆角胶囊悬浮牌**：支持屏幕空间碰撞避让与轴向双列 SVG 折线引线；进入单机/跟随/爆炸时自动收起净化。
- [ ] **至少实现以下 5 项高转化爽点交互**：
  1. **点击设备进单机模式 + 缓动爆炸拆解**（或**原位外壳透视**）+ 带引线的结构规格信息卡（配「← 返回单机」与 `Esc` 闭环）。
  2. **单工件全程跟随**：点选单个工件锁定唯一 ID，相机平滑跟随，经过的工位依次高亮。
  3. **可玩故障演练**：支持「注入典型缺陷 → 检测工位判 NG 踢出」、「单机报警全线降速 60% + 安灯变红 + OEE 联动」、「一键急停归零 + 2.5s 平滑爬坡复位」。
  4. **一键导演巡游（Guided Tour）**：25–35 秒多段低空/特写自动运镜，用户一旦操作鼠标立即平滑交还控制权。
  5. **一键商业大屏模式（可选/甲方汇报神器）**：不改仿真逻辑，一键切换「顶部梯形标题 + 左右双栏数据卡 + 中间 3D 主视口 + 底部 KPI 胶囊」三栏驾驶舱。
- [ ] 暴露标准调试接口 `window.__twin`（`station / seek / speed / play / pause / camera / explode / mode / quality / debug`），兼容自动化测试与 60fps 录屏。

### Phase 5：性能优化、真实数据预留与静态部署
- [ ] 先读 `references/05-performance-lod-and-deploy.md`。
- [ ] 落实性能防线：`dt = Math.max(0, Math.min(0.1, rawDt))`、着色器 `pow(max(0, x), p)` 防 NaN、静态暂停按需渲染、三档画质（流畅/均衡 0.65x DPR/精细 1.0x DPR）、统一 `Kit.dispose()` 销毁池。
- [ ] 保留统一数据源接口 `DataSourceAdapter`（默认 `MockSimAdapter`，可无缝插拔 `WebSocket / SSE / REST` 真实 PLC/MES 数据）。
- [ ] 配置相对路径 `base: './'` 构建零 CDN 依赖静态包，支持一键部署至 GitHub Pages / Vercel / 本地离线单文件打开。

### Phase 6：自动红线审计与实机验收（Mandatory Gate）
- [ ] 运行内置静态红线巡检器：`node scripts/audit_twin.mjs <你的项目源码目录>`，修复所有 `ERROR` 级违规项。
- [ ] 运行构建校验（`npm run build` / 类型检查）与仿真断言脚本（`verify_sim`）。
- [ ] 浏览器实机打开验收：检查 `console.error === 0`，截取「总览全景、核心工艺近景、单机爆炸/透视、故障演练、大屏模式」关键视角图自查无穿模、无重叠标签、无闪烁、无塑料感。

---

## 3. 终极防翻车护栏（Recency Guardrails — 写代码前最后核对）

- **STOP — 遇到以下任意情况立即停止并修正**：
  1. 画面底色是纯黑/深蓝、到处是青色发光线框、设备像涂了清漆的塑料玩具 → 立刻换回 `templates/surfaces.ts` + `NeutralToneMapping(0.85)` + 70/20/10 工业配色。
  2. 设备是实心白方块且看不到内部运转、地板空空如也 → 立刻接入 `templates/industrialProps.ts` 三层工业生态与镂空钢网/透明视窗。
  3. 把 `THREE.Scene` / `Mesh` / 高频帧坐标放进了 React `useState` 或 Zustand → 立刻移出，改由 Runtime 直操 DOM/SVG 并限制快照同步 ≤10Hz。
  4. 点击透明外壳挡住了内部核心设备，或拖动旋转画面 >5px 时误触发了单机选中 → 立刻过滤拖拽位移、递归检查 `visible` 并降低透明外罩拾取权重。
  5. 没有运行 `scripts/audit_twin.mjs` 与 `verify_sim` 就宣称完成 → **未通过自动门禁不算完成**。

### Definition of Done（可证伪验收标准）
1. `node scripts/audit_twin.mjs <src>` 返回退出码 `0`（零红线违规）。
2. 纯逻辑仿真验证脚本采样 ≥1000 时刻通过，零重叠、零跳位、计数守恒。
3. 生产构建成功（或单文件 HTML 可直接离线打开），浏览器控制台 `0 Error`。
4. 实机画面同时满足：无白盒、无塑料感、无标签叠罗汉、单机爆炸/透视可返回、故障演练与一键急停可完整闭环。
