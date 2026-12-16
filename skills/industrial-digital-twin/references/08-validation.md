# 交付验收与覆盖范围

在安装后的 Skill 目录使用 Node 22.18+，首次运行 npm ci。只加载可信的项目代码，验证器会执行指定模块。不要将客户工程上传到公共 CI。

## 先区分样例和项目

- npm test 测试工具自身和四工位样例，包含故意重叠、重复编号、跳位等反例。
- npm run offline 将原始模板打包到 dist/twin.html。原始 HTML 直接打开需访问 CDN。自定义同格式单文件可用 node scripts/build_offline.mjs ./my.html，额外纹理和外部资源须单独处理。
- npx playwright install chromium 后运行 npm run browser，重建并离线测试自带样例。已有 Edge 可在 PowerShell 设置 $env:BROWSER_CHANNEL='msedge'。用户工程应复制并调整 tests/browser.mjs 中的目标、控件和预期值，直接运行调整后的脚本。
- 浏览器测试检查 WebGL 绘制调用、控制状态和在制数，不判断画面美感、接触位置或物理正确性。另需截取动作前、中、后帧检查遮挡、交接、标注和 UI。

## 实际离散产线

在 Skill 目录运行 node scripts/verify_sim_template.mjs --entry <实际工程路径>。入口为 ESM 或可由 Node 直接加载的 TS，导出 SPEC 和 evaluateSim(t)。HTML 须保留模板内唯一的 twin-sim:begin 与 twin-sim:end 注释块，块内自包含且被渲染循环实际调用。核对报告路径与 SHA256，散列仅覆盖入口文件。缺少入口退出 2，验证失败退出 1。

- SPEC.maxSpeed 为米每秒，SPEC.minClearance 为统一最小中心距，均需有限且大于零。
- t 为秒。同步返回 { totalSpawned, finished, workpieces }。finished 包含所有离线件，合格和剔除需另行拆分。工件含全程唯一字符串 id、米制 x/y/z 与 0 到 1 的单调 progress。
- 每 0.05 秒采样一次，共 1200 次，覆盖 0 到 59.95 秒。工件须至少出现一次。慢线、分流、交接和异常状态补充专用测试。通过不能证明帧间无碰撞。
- 对连续流、储量或网络系统，独立测试端口连通性、单位、收支平衡和状态约束。不要提交无关样例的通过记录。
- node scripts/audit_twin.mjs <源码路径> 做静态初筛。随机指标检查限同文件简单赋值，存在同名误判和跨函数漏判。时间步长检查是启发式，不能证明渲染正确。
- 示例仅演示动画状态。在线数据适配器约定毫秒时间戳与百分制 OEE，缺失、断连或过期时界面应标为不可用。演示状态不得用于现场控制。
