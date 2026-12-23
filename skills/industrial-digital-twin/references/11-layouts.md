# 设备界面布局 L01–L20

[在线选样与双方案对比](https://goodnighttt335.github.io/digital-twin-showcase/styles/) · [离线缩略图](layout20.jpg)

先确定观众要完成的动作，再按表选布局。相同摄像机、模型、仿真时刻和数据下，优先对照三种结构。用户已点名编号时直接实现。记录示例为 `layout=L03, ui=U4, model=M1`。L 控制信息位置与交互，U 控制颜色与控件，M 控制材质和照明。Pro 通过视图设置切换 L，布局由 React 和 CSS 实现。选型页的塔体和演示读数仅供参考，实时模板使用实际注册部件和运行统计。旧项目保留原设置。

| 布局 | 适用任务 | 构图与操作 | 关键色 |
|---|---|---|---|
| [L01 云白展台](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=1) | 设备培训 | 左侧部件树，右侧原理与趋势，切换部件保留视角 | #007a70 |
| [L02 石墨机台](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=2) | 工位值守 | 左列合并讲解与温度，底栏横向选件 | #ff963e |
| [L03 夜航视镜](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=3) | 夜间巡检 | 瞄框围绕实体，六条引线避开中心，角落放遥测 | #60edff |
| [L04 潮汐双翼](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=4) | 全屏指挥 | 左右分组标签，底角放数据，控制文字密度 | #55efd1 |
| [L05 工位卡册](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=5) | 逐步装配 | 左页展示当前步，右侧保留完整步骤索引 | #db4427 |
| [L06 轨道扫描](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=6) | 空间定位 | 轨道外围布置六个热点，点选更新角落注释 | #98baff |
| [L07 机库警戒](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=7) | 维修导引 | 斜切警示色块与深色设备区分开，右侧排列动作 | #ffd541 |
| [L08 光学透镜](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=8) | 产品展台 | 半透明圆角卡放在对角，底部胶囊选件 | #006866 |
| [L09 蓝图测绘](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=9) | 工程校核 | 蓝图网格、正交引线、图签编号，示意图标非比例 | #a3e3ff |
| [L10 荧光终端](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=10) | 运行诊断 | 等宽路径列表与右侧遥测，选中行显示光标 | #91ff99 |
| [L11 白瓷仪表](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=11) | 实验读数 | 设备居左，右侧组合趋势、计数、解释与六键 | #1659db |
| [L12 模拟仪盘](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=12) | 仪表比对 | 两侧表盘共用基线，底部横排部件选择 | #ffb459 |
| [L13 工艺路径](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=13) | 物料追踪 | 沿进料、接触、分流顺序定位，右侧联动设备 | #006f50 |
| [L14 密集监控](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=14) | 多设备台账 | 左模型右表格，选中行更新下方部件卡 | #72baff |
| [L15 夜班示波](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=15) | 趋势分析 | 右上缩小设备，底部通栏曲线，左上读数 | #dfafff |
| [L16 设备年鉴](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=16) | 技术图册 | 左页章号与说明，右页整机，留出版心 | #99572e |
| [L17 极简发布](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=17) | 新品展示 | 单句标题和数字热点，点击逐个讲解 | #195ee1 |
| [L18 赤橙构成](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=18) | 工业海报 | 竖排位号和斜切分区，右侧编号切换 | #17191c |
| [L19 午夜剧场](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=19) | 解说演示 | 宽屏留黑，左右字幕与底部分段进度联动 | #ebd3a0 |
| [L20 青瓷长卷](https://goodnighttt335.github.io/digital-twin-showcase/styles/?layout=20) | 展馆导览 | 竖排题签、淡色圆景和横排说明，保留中文阅读顺序 | #9e3729 |

## 验收

- 选型页使用预渲染示例。接入实际工程时，将标签绑定部件 ID 和世界坐标，跟随拆解、复装与镜头移动。点击与键盘选择共享同一高亮状态。
- 对比 L01、L03、L15 时应分别看见目录、空间定位和长时间轴。只换色、描边或字体不算完成布局切换。
- 用最窄支持窗口和 1080p 检查遮挡、长名称和对比度。切换时保留进度、选中件、相机与报警含义。教学读数标为模拟。
