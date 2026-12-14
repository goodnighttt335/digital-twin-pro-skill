# 05 · 性能优化、三档 LOD、真实数据接入与静态部署指南

> 工业数字孪生动辄上百台设备与数千个流转工件，既要像电影样片一样精细，又要在普通笔记本浏览器里稳跑 60 FPS，并且能一键部署分享给客户或粉丝试玩。

---

## 一、渲染性能与显存生命周期铁律

1. **三档画质预设（自绘下拉切换）**：
   - `low`（流畅档）：关闭 `GTAOPass` 与 `Bloom`，阴影贴图 `1024`，`DPR = Math.min(devicePixelRatio, 1.0) * 0.65`。
   - `medium`（均衡档，默认）：半分辨率 `GTAO`，阴影 `2048`，`DPR = Math.min(devicePixelRatio, 1.5) * 0.85`。
   - `high`（精细档）：全分辨率 `GTAO + SMAA + 高阈值 Bloom`，阴影 `2048/4096`，`DPR = Math.min(devicePixelRatio, 2.0)`。
2. **InstancedMesh 合批与静态合并**：
   - 滚轮、护栏柱、托盘、货箱、大量工件必须用 `InstancedMesh`（一个 DrawCall 画完数千件），通过 `setColorAt()` 实现单实例高亮，射线拾取通过 `hit.instanceId` 反查唯一工件 ID。
   - 静止不变的钢构、墙体、螺栓可用 `mergeGeometries` 合批；动态运动件标记 `userData.dynamic = true` 严禁误合批。
3. **按需渲染（On-Demand Rendering）**：
   - 当仿真暂停、相机 `OrbitControls` 阻尼已静止、无爆炸缓动且无安灯闪烁时，跳过 `composer.render()`，直接把空闲 GPU 占用压到接近 0%。
4. **帧间隔与安全钳位**：
   - `const dt = Math.max(0, Math.min(0.1, (now - lastNow) / 1000));`（彻底防止后台切回或首帧负 `dt` 导致曲线越界崩塌）。
5. **统一资源回收池（`Kit` 模式）**：
   - 所有创建的 `BufferGeometry`、`Material`、`Texture` 都注册进场景专属 `Kit`。切换车间或卸载组件时，遍历调用 `.dispose()`、移除 `window` 事件监听、取消 `cancelAnimationFrame`，并销毁 `WebGLRenderer`，严禁多车间共存导致 `WebGL Context Lost`。

---

## 二、外部高精模型与三档 LOD 管线（进阶可选）

默认推荐用**程序化建模 + `templates/industrialProps.ts`**（零外部模型体积小、国模一次跑通）。若需接入真实工业资产（如 NVIDIA SimReady OpenUSD、客户 STEP/GLB）：

1. **离线压缩链路**：`USD / STEP → Blender 导入（保留关节原点与真实米制尺寸）→ 导出 GLB → gltf-transform + meshoptimizer 压缩`。
2. **轮廓一致的三档 LOD**：
   - 远景代理档（~500–2k 面，保持真实轮廓，**禁止用丑陋积木方块代替机器人**）
   - 中景低模档（~6k 面 / 约 40KB，减面后保留关节节点，加载时用 `toCreasedNormals(38°)` 重建硬边法线）
   - 近景原精档（同时驻留上限 ≤ 3 台，离开视野后延迟 ~8 秒释放显存）
   - 切档必须加**距离回差（Hysteresis）**（例如切近 `< 12m`，切远 `> 15m`），杜绝临界点来回闪烁。
3. **资产溯源台账**：使用任何外部模型或配乐，必须在 `CREDITS.md` 记录作者、原链接、许可证（如 CC BY 4.0 / MIT）与修改说明。

---

## 三、真实工业数据接入契约（回答“能不能接真实工厂数据？”）

很多工厂工程师与甲方最关心「这只是动画还是能接真实 PLC/MES？」。架构上通过 `templates/simClock.ts` 中的 **`DataSourceAdapter`** 接口天然解耦：

```text
[真实产线: PLC / OPC UA / Modbus / MES] ──▶ [FastAPI / Node 网关 (WebSocket / SSE)]
                                                      │
                                          [DataSourceAdapter 接口]
                                                      │
       ┌──────────────────────────────────────────────┴─────────────────────────────────┐
       ▼                                                                                ▼
[MockSimAdapter (默认离线演示)]                                           [LiveWsAdapter (现场接入)]
• 纯前端离线运行，标明「演示数据」                                        • 覆写工位状态/报警/产量/温度
• 支持倍速、Seek、故障演练                                                • 断线自动重连并提示「连接中断」
```

- 离线演示默认挂载 `MockSimAdapter`；一旦配置 `wsUrl`，即可无缝切到 `LiveWsAdapter` 接收真实遥测 JSON，3D 场景与 UI 代码一行不用改！

---

## 四、一键静态部署（让粉丝/客户手机电脑直接打开试玩）

### 方案 1：单文件零依赖离线交付（适合发群/发甲方微信）
- 路线 A（`singlefile-starter.html`）本身就是单文件。
- 路线 B（Vite 工程）安装 `vite-plugin-singlefile`，构建产出单个 `dist/index.html`（内置全部 JS/CSS，无外部 CDN 依赖），双击即可离线运行。

### 方案 2：GitHub Pages / Vercel 免费公网部署（开源宣发首选）
1. 在 `vite.config.ts` 中设置相对路径 `base: './'`（极其重要！否则部署到 `username.github.io/repo-name/` 子路径会白屏 404）。
2. 执行 `npm run build` 生成 `dist/`。
3. 推送至 GitHub 仓库的 `gh-pages` 分支或放入个人主页 `demos/<project-name>/` 目录，即可获得永久免费公网 Demo 链接，直接贴在开源 README 与短视频简介里涨粉！
