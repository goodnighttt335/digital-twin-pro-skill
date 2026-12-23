# Pro 工程指南

使用 Node 22.18+。在生成目录运行 npm ci 和 npm run dev。空场景等待注册设备，未附带行业模型。执行 npm test、npm run build 和 npm run test:browser 验收。浏览器测试需要安装 Playwright Chromium 或设置 BROWSER_CHANNEL=chrome。静态发布仅上传 dist，使用 HTTP 访问。

## 接入设备

1. 在 src/devices/index.ts 将设备描述符加入 registry 数组。每台设备提供唯一 id、name 和异步 load(scope, signal)。在 load 内动态导入模型，避免将全部设备放入入口。取消时停止外部请求，及时退出。
2. 把独占的三维节点挂到 scope.root。返回 parts 与可选 update(seconds)。每个部件提供唯一 id、name、description、独立 node 和父坐标系下的位移 offset（Vector3）。使用分组包住运动件，外层位置交给拆解控制，内层执行工作动画。避免父子同时拆解造成重复位移。
3. update 以绝对仿真秒数计算姿态。统一使用 src/clock.ts，不另开渲染循环。通过 useTwin 设置 playing、speed、selected、spread 和 device。逐帧变换留在引擎里。
4. 切换和卸载时自动回收设备内 Mesh 的几何与材质。纹理、非 Mesh 资源、订阅和外部句柄使用 scope.defer 注册释放。跨设备共享的几何与材质需先克隆或改用引用计数。
5. 首次注册后补充业务测试。浏览器测试默认要求空注册表，按项目替换测试入口和交互断言。真实现场数据只读，示意模型需标明边界。

## 布局、材质和性能

打开视图设置，独立选择 L01–L20、U1–U6 和 M1–M8。编号对应选型指南，Pro 将布局适配到实时画布，窄屏采用紧凑排列。部件列表与说明在注册和选件后显示。L15 显示实际渲染帧率历史，不虚构工厂传感器数据。选择部件后可聚焦或跟随，复位会退出跟随和环绕。

在设备的 load 函数内从 src/engine/finish.ts 引入 material(scope, role)。shell 和 pipe 跟随 M 风格，steel、paint、rubber、glass、copper 保留固有材质。导入 GLB 时仅给需要改色的独立 MeshStandardMaterial 设置 userData.finish 为 shell 或 pipe。查看器默认生成室内环境反射，可用 VITE_TWIN_HDR 指定授权的 HDR 地址，加载失败保留现场生成的照明。勿在 VITE 变量中写密钥。

建模与性能预算见生成目录 QUALITY.md。执行 npm run build 和 npm run audit:assets。浏览器测试在桌面和窄屏下逐套切换并验证部件状态。注册业务设备后按实际工位调整测试。
