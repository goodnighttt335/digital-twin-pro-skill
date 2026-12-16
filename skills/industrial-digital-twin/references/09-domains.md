# 领域选型与端口图

## 能力覆盖

domains/index.mjs 的 route(text, override) 返回任务清单，第二参数可传明确的能力数组。匹配多个词时组合，用户要求优先。以下清单区分现成实现和需要编写的领域逻辑。

| 任务 | 组合 | 模型与首要验证 |
|---|---|---|
| 制造 | discrete | line 样例。改工位时验证位置、节拍和下线计数。 |
| 水肥 | continuous + network | farm 样例。支路为 L/min，dt 为秒，固定的 4% 为演示体积分数。验证供液不能超过任一来源允许量。 |
| 炼油、海上平台 | continuous + network，按需 mechanical | 复用端口图，另建介质、工艺阶段、设备资料和适用的衡算。校核产品支路及公用系统边界。 |
| 部件拆装 | mechanical | 新建装配树，保存局部矩阵和枢轴。按层拆开并逆序复位，比对世界矩阵。 |
| 变电站培训 | network + training | 独立教学状态、题目与反馈，校审资料来源。端口图只表达连接，电气逻辑需独立实现。 |
| 物流 | logistics | 建立任务队列、资源占用及释放事件，检查阻塞、取消和冲突。 |
| 事故复盘 | reconstruction | 分离已确认事实、模拟补全和未知项。标注资料出处，事件可回退，不能将重建画面当现场证据。 |

## 接入端口图

导入 runtime/topology.mjs 的 compileGraph({nodes,links})。最小字段见 examples/farm/model.mjs。

- 节点 id 使用字母数字、下划线或短横线，图内全局唯一。type、system、state、source 为非空字符串。position 为米制 [x,y,z]，Y 向上。origin 表示来源，sink 表示终点。
- ports 为端口名到 {dir,medium,offset} 的映射。dir 取 in 或 out。offset 为相对于节点位置、沿世界轴的偏移。旋转设备时先将局部锚点换算到世界轴。未连接的预留口显式设 optional。
- 线段用 {id,from,to,medium,via}，端点写作设备ID.端口名，via 为可选世界坐标数组。一个端口一条连接，分支显式建歧管。跨系统连接须 bridge:true，循环返回段须 returnLine:true。图会复制输入，位置或连接变化后重新编译。
- trace(id,'up'|'down'|'both') 返回边 ID 集合，沿各自方向遍历，不折返到兄弟支路。边的 path 包含真实端口坐标。order 忽略显式返回线，闭环流量须单独求解。
- 示例 advance 只适配当前混合、分配和无延迟假设。新增设备类型前先定义转移函数和单位。测试同一时间区间内输入、输出、损耗和库存变化。
- 在提交前破坏一条边，验证未知设备、介质、端口冲突、意外循环或不可达节点能够报错。图验证不检测三维穿模，也不判断实际工程设计是否合规。
