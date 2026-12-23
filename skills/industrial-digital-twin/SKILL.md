---
name: industrial-digital-twin
description: Build, extend or audit interactive 3D industrial web applications, training demonstrators and manufacturing simulations using Three.js. Use for 数字孪生、三维工厂、工业设备拆解、水肥一体化、管网追踪、产线仿真、变电站教学、事故场景复盘 and industrial WebGL dashboards. Includes a React 19 + strict TypeScript + Zustand + Vite Pro starter, runnable conveyor and fertigation starters, typed ports, topology validation, themes and browser checks.
license: MIT
---

# Industrial Digital Twin · 通用工业可视化

先识别用户要交付的内容。修改已有系统时沿用其工程结构、设计语言、数据契约和权限边界。新项目从最贴近的可运行样例开始。示例和历史作品仅供参考，禁止把个人、客户项目或未授权素材混入通用包。

## 1 · 确定任务与验收场景

- 先读项目约束、已有设备清单和资料。写出一个能实际演示的链条，如“将 B 区需求调到 0 → B 支路停止 → 总供液减少 → 其余两区不变”。注明单位、坐标、时间基准、来源和未知项。
- 按需求组合能力。在本技能根目录运行 `node scripts/route.mjs "用户需求"` 获取候选，参阅 [行业与拓扑](references/09-domains.md)。关键词漏匹配时直接补选。仅处理界面时无需重建逻辑。
- 区分美术展示、原理教学、规则模拟、实测数据。缺少参数可用清晰标注的示意值，涉及真实结论或培训答案先确认来源。设备控制、专业仿真和现场操作不在演示能力内。
- 只追问真正阻止实施的条件。已有回答直接沿用。维护项目内的规格与验收记录，避免把私有路径写回本技能。

## 2 · 选择入口

工具使用 Node 22.18+。从技能根目录运行创建命令，目标须为父目录已存在的全新路径。不要改安装目录中的样例来交付个人项目。

| 需求 | 入口 |
|---|---|
| 正式新工程、多设备、长期维护 | `node scripts/init-project.mjs pro <新目录>`，阅读 [Pro 指南](references/12-pro.md) |
| 轻量离线流体、管网、可交互控制台 | `node scripts/init-project.mjs farm <新目录>` |
| 离散输送、节拍、透视、分层拆装 | `node scripts/init-project.mjs line <新目录>` |
| 现有项目 | 按需接入 runtime/ 模块，勿覆盖用户已有文件 |
| 其他领域 | 借用交互外壳，根据领域自行实现模型和验证，不要把输送线当通用解 |

新建正式项目默认 Pro。已有工程优先沿用原结构。Pro 生成空工作台，按用户需求注册设备、编写业务逻辑并验证实际场景。不要将空壳当作最终交付。使用 npm run dev 开发，npm run test:browser 验收，通过 HTTP 发布 dist。后文 farm 布局与单文件工具只作参考。

Lite 模式沿用 farm 和 line。在生成目录中运行 `npm ci`、`npm test`、`npm run build`。首次安装需要依赖可用。离线交付使用 dist/farm.html 或 dist/twin.html。修改源代码后重建。安装包和演示均不自动连接企业系统。

## 3 · 先建立模型，再连接画面

- 让业务状态、三维实体、流程图、选中设备、详情与统计共享 ID。按秒计算仿真，明确暂停和倍速影响。用户操作会改变历史时维护事件日志与快照。数据源过期时显示不可用，禁止随机 KPI 和伪实时信号。
- 离散线读取 [运动与节拍](references/03-pure-sim-and-kinematics.md) 和 templates/singlefile-starter.html。管网读取 runtime/topology.mjs 与 examples/farm/model.mjs。其他领域使用自己的守恒、约束和失败案例。
- 保留教学边界。示例中的固定体积混配、同步转运或简化动画不能替代工程计算。用业务数据计算指标，缺字段就省略该指标。

## 4 · 空间表现与交互

- Pro 内置 L01–L20 实时布局、U1–U6 主题和 M1–M8 材质。使用生成目录的 src/layouts.ts 与 src/presets.mjs。按 [质量验收](references/13-quality.md) 选择 Q1–Q4、记录资产授权并检查预算。展示主体建议 Q3，关键特写按资料可用性升级到 Q4。

- 做展台、看板、设备讲解或风格选型时，先读[20 套设备布局](references/11-layouts.md)。主动提供与任务匹配的不同构图，复用指定的 L01–L20。把布局 L、主题 U、材质 M 分开记录，按项目运行时支持的字段实现，禁止只换配色冒充新布局。

- 首选一个可操作主场景、一个可收起的详情区和少量常驻控制。先阅读 [交互工作台](references/10-workbench.md)。Lite 默认以 examples/farm 为界面参考，勿沿用简单示例的全部布局。明确要求大屏或专用 HUD 时再选用 [旧版专项模式](references/04-ui-hud-and-interactions.md)。
- 需要高质量资产时按需读取 [材质建议](references/01-visual-pbr-anti-plastic.md)、[空间层次](references/02-scene-layout-3-layers.md)、templates/surfaces.ts、industrialProps.ts、stationTags.ts、brushedCladding.ts（拉丝不锈钢/紫铜程序化贴图）、blueprintGhost.ts（普鲁士蓝原位幽灵拆解与径向波纹）、nvgLocator.ts（战术夜视居中锁定）。保持尺度、支撑、间距和用途可信。颜色、曝光和后处理按真实材质与参考画面调整。
- 先分开记录界面 U 和模型 M，再决定是否启用原位幽灵、夜视等状态。只指定一项时保留另一项，新项目可先试 U1 × M1。读取[独立风格表](references/07-style-presets.md)，用 runtime/styles.mjs 的 applyUI 和 applyModel 分开接线。固定机位分别切换，确认换 UI 不改材质，换模型不改面板。保留用户指定参数，独家资产另核权限。
- 原位透视保留上下游。拖动不得误选，选择、复位、镜头回退、隐藏面板都需实际可用。强制检查小屏和深浅色对比。

## 5 · 性能、调试、录制

按需读取 [性能与部署](references/05-performance-lod-and-deploy.md)、[常见故障](references/06-weak-model-guardrails.md)。实例化重复部件，跨帧复用材质，区分渲染帧率和面板刷新率。测量目标设备再承诺性能。仅需录制时使用 scripts/record_virtual_clock.mjs，先做短段核对操作和实际帧数。

## 6 · 交付证据

- [验收契约](references/08-validation.md) 说明检查范围。运行实际项目构建、模型测试、静态检查和浏览器操作。按修改后的业务更新断言，记录入口、参数、正常结果与至少一个失败反例。未覆盖的项目明确说明。
- Pro 执行 `npm run test:browser`，line 执行 `npm run browser`（首次 `npx playwright install chromium` 或设置 BROWSER_CHANNEL=msedge）。在项目目录运行 `node scripts/audit_twin.mjs examples/farm` 或指定实际源目录。静态提示需逐项判断。
- 检查桌面和窄屏截图，至少覆盖首帧、操作后的变化和复位。检查断网启动、浏览器错误和无效按钮。提供源码位置、启动方式、离线入口与限制，不宣称完成未测试的功能。
