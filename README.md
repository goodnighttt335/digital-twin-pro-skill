<div align="center">

# 🏭 Digital Twin Pro Skill

**面向 AI 编程助手的工业三维开发工具 · 离散产线与水肥管网两个离线起点**

[![License: MIT](https://img.shields.io/badge/License-MIT-f4c524.svg)](./LICENSE)
[![Agent Skill](https://img.shields.io/badge/Agent_Skill-SKILL.md_Standard-1f9d55.svg)](#快速安装与使用)
[![Three.js](https://img.shields.io/badge/Engine-Native_Three.js-252c33.svg)](#核心技术栈)
[![Models](https://img.shields.io/badge/Works_With-Claude_%7C_Cursor_%7C_Antigravity_%7C_DeepSeek_%7C_Qwen-1d6fb8.svg)](#快速安装与使用)

[简体中文](./README.md) · [English](./README_EN.md) · [网页端国模零代码提示词](./prompts/01_通用五项填空_四阶段提示词.md) · **[🏛️ 良夜数字孪生展馆（4 座实时 3D 工厂在线试玩）](https://goodnighttt335.github.io/digital-twin-showcase/)**

<br/>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/showcase/dashui-demo.gif" alt="大水工厂灌装车间数字孪生演示" width="100%" />
      <br/>
      <sub><b>大水工厂（纯程序化灌装线）</b>：60阀分层拆解 · 星轮单瓶跟随 · 90万次防穿模验证</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/showcase/ev-assembly-demo.gif" alt="智慧汽车纯电总装车间数字孪生演示" width="100%" />
      <br/>
      <sub><b>智慧汽车纯电总装车间</b>：三层高密度生态 · 实时数据看板 · 800V电池包爆炸拆解</sub>
    </td>
  </tr>
</table>

</div>

---

## 从独立工程开始

Node 22.18+。以下命令在仓库根目录运行，目标必须为新目录。已有项目可按需接入模块。

```bash
cd skills/industrial-digital-twin
node scripts/route.mjs "水肥一体化管网"
node scripts/init-project.mjs farm ../my-farm
cd ../my-farm
npm ci
npm test
npm run build
```

打开 dist/farm.html。选择 B 区，将需求调到零，观察总量从 72 变为 48 L/min。切换流程图，点击混配站追踪两路输入。首次运行浏览器测试前执行 npx playwright install chromium，再运行 npm run browser。输送线项目将 farm 改为 line，输出为 dist/twin.html。

七类任务路由帮助选择设计和验收要点，附两套可运行示例。八个可执行视觉预设调节灯光、材质与界面颜色。下方历史作品和概念图用于说明创作方向，不包含对应私有工程。参见 [拓扑契约](skills/industrial-digital-twin/references/09-domains.md) 和 [界面指南](skills/industrial-digital-twin/references/10-workbench.md)。

## 为什么做这个开源 Skill？

如果你曾经让 AI（尤其是国产/轻量模型）直接写一个 Three.js 数字孪生或 3D 工厂网页，你大概率见过这些**灾难现场**：
- 🔵 **廉价蓝黑赛博风**：黑漆漆的背景 + 满屏青色发光线框 + 刺眼 Bloom，像 2015 年劣质模板；
- 🧸 **廉价塑料玩具感**：设备涂着泛白的反光漆，像蜡做的积木方块，地板空空如也；
- 💥 **疯狂穿模与瞬移**：工件重叠打架、机械臂抓空气、切一下倍速或切后台再回来零件直接飞出厂房；
- 📊 **假随机 KPI 与叠罗汉标签**：看板数字每秒 `Math.random()` 乱跳，工位悬浮标签在斜视角叠成一团。

**`Digital Twin Pro Skill`** 提炼自 **20+ 个完整工业级 3D 数字孪生实战项目**（包含 47 万播放爆款《大水工厂》、全厂四车间《智慧汽车总装车间》、自动化集装箱港口、未来智慧农场、立库与超级炼油厂），把经过千锤百炼的 **PBR 工业审美、三层生态预制件库、纯函数防穿模架构、高转化交互与自动化红线质检器** 打包成一套标准 Agent Skill。

**它不是空泛的 Prompt，而是「确定性工业代码模板 + 硬红线规范 + 自动化质检脚本」的完整武器库——代表作展示创作方法，当前可复现样例为四工位输送线，尚未做跨模型效果基准。**

---

## 🎨 数字孪生风格菜单（看图点菜 · 5+1 工业核心 + 6 实用扩展）

在提示词里直接报出下方 **风格编号**，AI 会自动查表 [`references/07-style-presets.md`](./skills/industrial-digital-twin/references/07-style-presets.md) 锁定背景色、色板、材质与光照参数（**所有风格均支持一键叠加「三栏商业数据大屏模式」**）：

### 第一层：工业数字孪生 5 大实测风格（全自有作品实拍）

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="./assets/showcase/ev-assembly.jpg" alt="Style A 高密度写实 PBR 工业风" width="100%" />
      <br/>
      <b><code>Style A</code> 高密度写实 PBR（默认）</b><br/>
      <sub>浅灰基底 + 深炭钢构 + 70/20/10 工业色 · 制造车间/甲方最买账</sub>
    </td>
    <td width="33%" valign="top">
      <img src="./assets/showcase/dashui-factory.jpg" alt="Style B 深石墨工业科普风" width="100%" />
      <br/>
      <b><code>Style B</code> 深石墨工业科普风</b><br/>
      <sub>深石墨底 + 工业橙 + 拉丝不锈钢 · 单机拆解/产线科普/爆款短视频</sub>
    </td>
    <td width="33%" valign="top">
      <img src="./assets/showcase/smart-farm.jpg" alt="Style C 风格化写实微缩沙盘风" width="100%" />
      <br/>
      <b><code>Style C</code> 风格化微缩沙盘风</b><br/>
      <sub>暖阳冷影 + 去炫光哑光 · 智慧农业/生态园区/规划经营沙盘</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <img src="./assets/showcase/refinery.jpg" alt="Style D 昼夜中控原位透视风" width="100%" />
      <br/>
      <b><code>Style D</code> 昼夜中控 · 原位透视</b><br/>
      <sub>昼夜切换 + 暖橙夜航 + 原位透明剖切 · 化工/炼油/能源重工</sub>
    </td>
    <td width="33%" valign="top">
      <img src="./assets/showcase/volt-port.jpg" alt="Style E 宏观全屏调度风" width="100%" />
      <br/>
      <b><code>Style E</code> 宏观全屏调度风</b><br/>
      <sub>大尺度俯视 + 多车 A* 路网调度 · 自动化港口/物流园区</sub>
    </td>
    <td width="33%" valign="top">
      <img src="./assets/showcase/biw-stamping-welding.jpg" alt="Style A+ 冲压焊装与三档LOD" width="100%" />
      <br/>
      <b><code>+ Dashboard</code> 一键商业大屏</b><br/>
      <sub>任意风格一键叠加三栏驾驶舱（科技蓝 / 生态墨绿）· 政企汇报神器</sub>
    </td>
  </tr>
</table>

### 第二层：6 大数字孪生实用扩展风格（工程蓝图 / 轻量渲染 / 现代控制台 UI）

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="./assets/styles/blueprint.jpg" alt="工程蓝图风" width="100%" />
      <br/><sub><b><code>blueprint</code> 工程图纸 / CAD 蓝图</b><br/>设备原理拆解 · 精准轮廓线 · 管网透视</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./assets/styles/isometric.jpg" alt="等距微缩风" width="100%" />
      <br/><sub><b><code>isometric</code> 等距微缩沙盘</b><br/>45° 正交无畸变 · 园区规划 · 楼宇分层</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./assets/styles/low-poly.jpg" alt="低多边形轻量风" width="100%" />
      <br/><sub><b><code>low-poly</code> 低多边形轻量风</b><br/>低配/移动端 60fps 极速渲染 · 明快色块</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="./assets/styles/cel-shading.jpg" alt="三渲二描边风" width="100%" />
      <br/><sub><b><code>cel-shading</code> 三渲二工业描边</b><br/>工艺科普视频 · 阶梯明暗 · 清晰结构线</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./assets/styles/glassmorphism.jpg" alt="玻璃拟态 UI" width="100%" />
      <br/><sub><b><code>glassmorphism</code> 玻璃拟态 UI</b><br/>高透磨砂悬浮面板 · 适配浅色洁净车间</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="./assets/styles/bento.jpg" alt="Bento 网格看板 UI" width="100%" />
      <br/><sub><b><code>bento</code> Bento 网格看板 UI</b><br/>现代模块化 SCADA / MES 数据驾驶舱</sub>
    </td>
  </tr>
</table>

<sub>* 全部风格均精确映射为 Three.js 材质/光照/相机与 CSS 参数，详见 `references/07-style-presets.md`。</sub>

---

## ⚡ 普通 AI 直出 vs 加载 Digital Twin Pro Skill

| 维度 | ❌ 普通 AI / 国模直出 | ✅ 加载 Digital Twin Pro Skill |
| :--- | :--- | :--- |
| **视觉与材质** | 蓝黑霓虹 + `ACESFilmic` 压灰 + `clearcoat` 塑料玩具感 | **70/20/10 工业基准** + `NeutralToneMapping(0.85)` + 涂装(`metalness=0` 无清漆) / 真金属(`metalness=0.95` 拉丝) + 模糊 PMREM 厂房环境 |
| **场景与密度** | 空旷灰地板摆几个实心大白盒子，南侧柱子挡死镜头 | **破除白盒 + 前中后三层生态**（直接复用 `industrialProps.ts`：翠绿人行道、黄护栏、PLC 弯管柜、双屏 HMI、巡检员、镂空钢网、货架叉车） |
| **动画与防穿模** | `rAF` 里 `x += v * dt` 手调坐标，暂停/切后台必飞车 | **纯函数 `pose = f(time)` + 节拍推导几何** + `dt ∈ [0, 0.1]` 钳位 + Node 千次采样自动防穿模验证 |
| **交互与演出** | 只能转视角看个寂寞，标签叠罗汉 | **单机缓动爆炸 + 原位外壳透视 + 单工件唯一 ID 跟随 + 缺陷注入判 NG 踢出 + 降速/急停/2.5s 平滑爬坡 + 一键导演巡游 + 双列避让胶囊引线** |
| **商业汇报能力** | 风格固定，改版全盘重写 | **一键切换「灰白黄全屏 3D」与「三栏商业数据大屏」**，数据 100% 只读仿真，预留 WebSocket/SSE 真实 PLC/MES 接入契约 |
| **质量保障** | AI 说“做好了”其实全是坑 | 内置 **`audit_twin.mjs` 静态红线巡检器** + **`verify_sim` 防穿模断言** + **60fps 虚拟时钟无头录屏脚本** |

---

## 🚀 30 秒快速安装与使用

### 方式 A：AI 编程助手（Claude Code / Antigravity / Cursor / Codex / Trae）

将本仓库中的 `skills/industrial-digital-twin/` 复制到你所用工具的 Skills 目录：

```bash
# 方式 1：使用 npx skills 一键安装（推荐，支持 Claude Code / Cursor / Codex / Antigravity 等）
npx skills add goodnighttt335/digital-twin-pro-skill

# 方式 2：手动克隆安装
git clone https://github.com/goodnighttt335/digital-twin-pro-skill.git

# 按你使用的工具复制到对应目录（任选其一）
# Claude Code (全局)
cp -r digital-twin-pro-skill/skills/industrial-digital-twin ~/.claude/skills/

# Antigravity / 通用 .agents 规范（项目级或全局）
cp -r digital-twin-pro-skill/skills/industrial-digital-twin ./.agents/skills/

# Cursor（直接使用仓库根目录 .cursorrules 或将 SKILL.md 放入 .cursor/rules/）
```

安装完成后，只需直接对你的 AI 说：
> **「用 `industrial-digital-twin` skill，帮我做一个卧式注塑机 + 机械手取件的数字孪生仿真网页，节拍 30 秒一模，要能原位透视看螺杆和模具，带短射缺陷剔除和一键商业大屏。」**

AI 将自动按 **6 阶段状态锁** 推进，直接复用 `templates/` 里的工业材质与三层预制件，并在交付前自动跑完 `audit_twin.mjs` 红线质检！

### 方式 B：零安装 / 网页端国模直出（DeepSeek / 豆包 / Kimi / Qwen 网页版）

不需要装任何 IDE 或命令行！
1. 打开 [`prompts/01_通用五项填空_四阶段提示词.md`](./prompts/01_通用五项填空_四阶段提示词.md)，把【】里的 5 项换成你的设备或产线；
2. 按 ① → ② → ③ → ④ 分四次发给大模型（也可以直接把 [`templates/singlefile-starter.html`](./skills/industrial-digital-twin/templates/singlefile-starter.html) 喂给模型作为底座，让它只替换中间工艺产线）；
3. 保存为 `.html`，双击即可在浏览器运行！需要给甲方汇报时，再发 [`prompts/02_一键升级商业大屏与排障公式.md`](./prompts/02_一键升级商业大屏与排障公式.md) 即可一键开启商业驾驶舱。

---

## 🧩 仓库结构（严格遵循 Anthropic 三层渐进式披露）

```text
digital-twin-pro-skill/
├── README.md                              # 中文开源文档
├── README_EN.md                           # English README
├── .cursorrules / CLAUDE.md               # Cursor & Claude Code 快捷入口
├── prompts/                               # 零代码网页端国模四阶段提示词 + 排障公式
└── skills/industrial-digital-twin/        # 核心标准 Skill 包（即插即用）
    ├── SKILL.md                           # 开发路线与验收入口
    ├── domains/                           # 七类任务路由
    ├── runtime/                           # 端口图、流程图、视觉预设和布局
    ├── examples/farm/                     # 三区供液演示
    ├── tests/                             # Node 与浏览器测试
    ├── references/                        # 按需加载的 10 份专题指南
    │   ├── 01-visual-pbr-anti-plastic.md      # 70/20/10 配色 + 去塑料感三大定律 + 反闪烁9条铁律
    │   ├── 02-scene-layout-3-layers.md        # 破除白盒 + 前中后三层工业生态定量规范
    │   ├── 03-pure-sim-and-kinematics.md      # pose=f(time) 纯函数仿真 + 节拍推导几何 + 状态机
    │   ├── 04-ui-hud-and-interactions.md      # 灰白黄全屏UI + 避让胶囊牌 + 爆炸/透视/巡游/大屏
    │   ├── 05-performance-lod-and-deploy.md   # 三档LOD + 显存回收 + 真实数据契约 + 静态部署
    │   └── 06-weak-model-guardrails.md        # 弱模型/国模 10 大死罪对照表 + 排障公式
    ├── templates/                         # Tier 3 开箱即用工业级代码资产（让弱模型直接抄作业！）
    │   ├── surfaces.ts                        # 去塑料感材质工厂 + 模糊PMREM环境 + ResourceKit回收池
    │   ├── industrialProps.ts                 # 9类高密度三层生态预制件（绿道/钢网/PLC弯管/HMI/安灯/叉车等）
    │   ├── simClock.ts                        # 确定性双时钟 + 4态工业状态机 + WebSocket真实数据适配器
    │   ├── stationTags.ts                     # 磨砂胶囊悬浮牌 + 轴向双列防堆叠SVG引线 + 单机作用域净化
    │   └── singlefile-starter.html            # 双击即跑的单文件工业数字孪生起步模板
    └── scripts/                           # Tier 3 确定性自动化门禁与录屏工具
        ├── audit_twin.mjs                     # 静态红线巡检器（自动抓塑料材质/赛博蓝/R3F/负dt/假KPI）
        ├── verify_sim_template.mjs            # 真实入口采样检查（离散线）
        └── record_virtual_clock.mjs           # Playwright 虚拟时钟 60fps 确定性无头录屏脚本
```

---

## 🛠️ 内置自动化工具实测用法

### 1. 可复现的四工位示例

使用 Node 22.18+ 和 npm。在仓库根目录执行，原始 HTML 需要 CDN，打包后可断网打开。

```bash
cd skills/industrial-digital-twin
npm ci
npm test
npm run offline
npx playwright install chromium
npm run browser
```

### 2. 验收自己的工程

在 Skill 目录用实际项目路径执行下列命令。[验收契约与局限](skills/industrial-digital-twin/references/08-validation.md) 包含输出格式及适用范围。

```bash
node scripts/audit_twin.mjs /path/to/project/src
node scripts/verify_sim_template.mjs --entry /path/to/project/src/sim.mjs
cd ../..
```

### 3. 虚拟时钟 60fps 丝滑录屏（无视电脑卡顿与后台暂停）
```bash
node skills/industrial-digital-twin/scripts/record_virtual_clock.mjs \
  --url http://127.0.0.1:4198 --out ./twin_60fps.mp4 --sec 12 --fps 60
```

---

## 🏆 同源方法论实战作品展示（MicroWorld 系列）

> 本 Skill 的全部配色、材质、三层预制件、纯函数防穿模与交互规范，均直接提炼自以下真实交付作品（均由原生 Three.js 构建）：

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/showcase/dashui-factory.jpg" alt="大水工厂灌装车间" width="100%" />
      <br/>
      <b>1. 大水工厂（1.5L 瓶装水灌装车间）</b><br/>
      <sub>零外部模型纯程序化建模 · 节拍推导几何 · 90 万项纯逻辑自动验证 · 缺盖判 NG 踢出 · 反闪烁 9 条铁律 · 60fps 虚拟时钟录屏</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/showcase/ev-assembly.jpg" alt="智慧汽车纯电总装车间" width="100%" />
      <br/>
      <b>2. 智慧汽车纯电总装车间（v3）</b><br/>
      <sub>70/20/10 工业基准 · <code>NeutralToneMapping</code> 去塑料感 · 三层生态预制件 · 磨砂双列避让胶囊牌 · 800V 电池合装与爆炸拆解</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./assets/showcase/biw-stamping-welding.jpg" alt="钢卷到白车身：冲压与焊装车间" width="100%" />
      <br/>
      <b>3. 钢卷到白车身（冲压 + 焊装车间）</b><br/>
      <sub>22 台六轴机器人同编号贯穿 · 三档 LOD 离线减面与显存回收 · 灰白黄全屏 3D UI · 真实焊点火花粒子池 · 一键导演巡游</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./assets/showcase/volt-port.jpg" alt="VOLT 电池智造与自动化集装箱港口" width="100%" />
      <br/>
      <b>4. VOLT 自动化港口与电池智造</b><br/>
      <sub>20 节点单向路网 + 36 车 A* 动态调度零穿模验证 · 岸桥/堆场联动 · 全屏轻量工业 HUD</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <img src="./assets/showcase/refinery.jpg" alt="临海超级炼油厂数字孪生" width="66%" />
      <br/>
      <b>5. 临海超级炼油厂（昼夜中控与原位透视）</b><br/>
      <sub>厂区与内部同场景原位外壳透视 · 工艺支路单线高亮 · 知识板交互 · 昼夜中控与夜航模式</sub>
    </td>
  </tr>
</table>

---

## ⭐ 支持与交流

如果这个 Skill 帮你省下了几十小时调材质、修穿模、改大屏的时间，欢迎点一个 **Star ⭐** 支持开源！  
也欢迎提 Issue / PR 贡献更多行业预制件（如光伏产线、半导体晶圆厂、化工罐区、智能立库等）。
