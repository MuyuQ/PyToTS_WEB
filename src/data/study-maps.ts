/** 每张图都对应一个实际页面。按内容 slug 取值，与部署子目录、收藏及进度键无关。 */
type Branch = readonly [label: string, explanation: string];

export interface StudyMap {
  focus: string;
  branches: readonly [Branch, Branch, Branch];
  takeaway: string;
}

export const studyMaps: Readonly<Record<string, StudyMap | undefined>> = {
  "paths/preparation": {
    focus: "类型检查能帮到哪一步",
    branches: [
      ["写函数", "Python 注解和 TS 签名都能表达参数约束。"],
      ["查调用", "mypy 或 tsc 在运行前发现不匹配。"],
      ["读外部数据", "实际字段仍要在程序中逐项验证。"],
    ],
    takeaway: "接口写得精确，比单纯打开检查器更重要。",
  },
  "paths/preparation/typescript-intro": {
    focus: "从源代码到运行结果",
    branches: [
      ["推断", "let 后的首个数值通常把变量约束为 number。"],
      ["检查", "函数签名能发现参数缺失或类型错配。"],
      ["运行", "注解和接口被擦除，运行时看到的仍是值。"],
    ],
    takeaway: "有类型诊断、是否输出 JS、能否正确运行是三个问题。",
  },
  "paths/preparation/setup": {
    focus: "把第一个程序跑通",
    branches: [
      ["准备", "在项目中安装 TypeScript，查看本地版本。"],
      ["诊断", "在项目根运行 npx tsc --noEmit，先只查类型。"],
      ["执行", "编译成功后用 Node 运行刚生成的 JS。"],
    ],
    takeaway: "先让错误样例失败，再修复并运行，才能确认检查链路生效。",
  },
  "paths/foundation/variables": {
    focus: "把值和变量分开看",
    branches: [
      ["绑定", "const 限制重新赋值，不冻结对象内容。"],
      ["表示", "金额计算用数值，带前导零的编号用字符串。"],
      ["推断", "从初始值推断；多种可能用联合类型声明。"],
    ],
    takeaway: "给订单号选类型时，先问它需不需要算术运算。",
  },
  "paths/foundation/functions-basics": {
    focus: "先定输入输出，再写实现",
    branches: [
      ["输入", "参数要有类型；省略和传入零是两种情况。"],
      ["处理", "默认值用于缺省或 undefined，不替换有效的 0。"],
      ["输出", "标明返回类型，确认每条路径都给出约定结果。"],
    ],
    takeaway: "把计算结果返回给调用方，别只把数字打印到控制台。",
  },
  "paths/foundation/control-flow": {
    focus: "分支有没有漏掉一个值",
    branches: [
      ["真假", "Python 的空列表为假，JS 的空数组为真。"],
      ["判等", "优先用 ===；处理空值时明确区分 0 和缺失。"],
      ["遍历", "数组取元素用 for…of，别把键名当成数值。"],
    ],
    takeaway: "先列出零、空和边界值，再决定条件的写法。",
  },
  "paths/foundation/data-structures": {
    focus: "数据怎样存，读起来才不绕",
    branches: [
      ["顺序", "Array 保留顺序，元组约定各位置的含义。"],
      ["查找", "字段名固定用对象，动态键可用 Map。"],
      ["去重", "Set 按值或对象身份去重，并不深比较对象。"],
    ],
    takeaway: "缺失、重复和顺序是否重要，决定了该用哪种结构。",
  },
  "paths/foundation/classes-objects": {
    focus: "对象把哪些状态交给谁",
    branches: [
      ["创建", "constructor 初始化实例字段。"],
      ["调用", "普通方法的 this 取决于调用方式。"],
      ["约束", "implements 检查契约，不替类写出实现。"],
    ],
    takeaway: "把方法交给另一个函数时，要确认调用者仍能找到原实例。",
  },
  "paths/migration/types": {
    focus: "类型能承诺什么",
    branches: [
      ["形状", "TypedDict 和 interface 都能描述具名字段。"],
      ["变化", "可选属性可能缺失，联合类型表示多种合法值。"],
      ["边界", "未知数据先用 unknown 接收，再检查真实内容。"],
    ],
    takeaway: "静态检查只利用已经给出的信息，断言不能补上外部数据缺失的字段。",
  },
  "paths/migration/functions": {
    focus: "把 Python 调用习惯移过来",
    branches: [
      ["位置", "参数按顺序传递；剩余参数用 ... 收集。"],
      ["命名", "关键字选项可改成带类型的对象参数。"],
      ["缺省", "解构默认值保留 false 和 0，null 另行约定。"],
    ],
    takeaway: "当两个相邻参数类型相同时，用具名选项减少位置互换的风险。",
  },
  "paths/migration/modules": {
    focus: "导入的是类型还是值",
    branches: [
      ["导出", "具名与默认导出使用不同的导入语法。"],
      ["编译", "import type 只用于检查，构建后不会加载模块。"],
      ["运行", "值导入要求运行环境能找到对应文件或包。"],
    ],
    takeaway: "编译器认得一条路径，不保证 Node 或打包器也认得。",
  },
  "paths/migration/async": {
    focus: "两次等待如何安排",
    branches: [
      ["启动", "调用 JS 的 async 函数会执行到首次暂停处。"],
      ["组合", "独立任务可一起启动；有依赖就按序 await。"],
      ["失败", "Promise.all 遇拒绝会拒绝，不会取消其他任务。"],
    ],
    takeaway: "先画清任务依赖关系，再决定在哪里等待。",
  },
  "paths/migration/error-handling": {
    focus: "失败怎样传到调用方",
    branches: [
      ["识别", "捕获值可能不是 Error，先检查再读 message。"],
      ["处理", "只恢复约定的异常，未知失败继续抛出。"],
      ["清理", "finally 用来释放资源，不用 return 覆盖结果。"],
    ],
    takeaway: "没有结果和查询失败要让调用方分得清。",
  },
  "paths/migration/generators": {
    focus: "一条报价从取值到耗尽",
    branches: [
      ["暂停", "调用生成器函数只创建对象，next() 才把执行推进到 yield。"],
      ["结束", "done 表示是否结束，value 为 0 也可能是有效报价。"],
      ["重读", "同一生成器耗尽后不会重放，需重新创建或提前缓存。"],
    ],
    takeaway: "消费一次与重复读取是不同需求，先确认上游能不能重放。",
  },
  "paths/migration/enums": {
    focus: "让一组状态前后一致",
    branches: [
      ["表示", "字符串字面量联合可描述接口允许的取值。"],
      ["运行", "需要遍历时保留常量表，用 as const 保留字面量。"],
      ["扩展", "加状态后检查所有分支及对外兼容性。"],
    ],
    takeaway: "类型只约束已检查的代码，收到陌生状态仍要处理。",
  },
  "paths/migration/strings-regex": {
    focus: "从一段文本取到正确结果",
    branches: [
      ["格式", "Python 的 f-string 对应 JS 模板字符串。"],
      ["范围", "查找局部和验证整串使用不同的匹配条件。"],
      ["状态", "带 g 或 y 的正则在重复调用时会更新 lastIndex。"],
    ],
    takeaway: "测试同一输入两次，能发现一次测试看不到的正则状态问题。",
  },
  "paths/advanced/generics": {
    focus: "让类型跟着数据走",
    branches: [
      ["关联", "用同一个 T 连接参数和返回值。"],
      ["约束", "extends 只要求实现真正依赖的能力。"],
      ["空值", "容器可能为空时，结果还要包含 undefined。"],
    ],
    takeaway: "泛型能记住元素类型，不能保证一定存在元素。",
  },
  "paths/advanced/type-guards": {
    focus: "谁证明这个值可以用",
    branches: [
      ["入口", "外部值以 unknown 开始，不直接断言。"],
      ["证据", "先排除 null，再检查字段是否存在、类型是否正确。"],
      ["分支", "谓词收窄成功分支；穷尽检查发现漏掉的情况。"],
    ],
    takeaway: "类型谓词是一份承诺，编译器不会替它核对每条判断。",
  },
  "paths/advanced/type-programming": {
    focus: "从已有字段推导更新接口",
    branches: [
      ["取键", "keyof 得到字段名联合，T[K] 取出对应的值类型。"],
      ["变换", "映射类型逐个处理键，条件类型按约束选择结果。"],
      ["落地", "类型推导不会在运行时过滤字段，发请求前显式挑选。"],
    ],
    takeaway: "先用真实输入和反例验证推导结果，再检查发出的对象里究竟有哪些键。",
  },
  "paths/advanced/utility-types": {
    focus: "从完整模型裁出小接口",
    branches: [
      ["挑字段", "Pick 留下需要的键，Omit 排除指定键。"],
      ["调约束", "Partial 把第一层变为可选，Readonly 限制写入。"],
      ["造索引", "Record 把一组键映射到同类值。"],
    ],
    takeaway: "工具类型不改运行时对象，输出敏感信息前要实际挑选字段。",
  },
  "paths/advanced/declarations-config": {
    focus: "从声明找到运行实现",
    branches: [
      ["描述", ".d.ts 描述接口，不包含可调用的实现。"],
      ["范围", "include 和项目配置决定哪些源文件参与检查。"],
      ["产物", "noEmit 只检查；noEmitOnError 决定报错时是否输出。"],
    ],
    takeaway: "查错要分开看声明、编译设置和最终加载的模块。",
  },
  "paths/advanced/decorators": {
    focus: "一个方法经过几层包装",
    branches: [
      ["模式", "新版装饰器用值和上下文，旧版方法装饰器用描述符。"],
      ["顺序", "同一声明上，表达式自上而下求值，装饰器反序应用。"],
      ["调用", "包装方法需转发 this、参数、返回值和异常。"],
    ],
    takeaway: "区分定义时的应用顺序与实际调用时的执行顺序。",
  },
  "paths/advanced/design-patterns": {
    focus: "先找变化点，再选模式",
    branches: [
      ["对象来源", "工厂集中处理实例创建，适配器转换已有接口。"],
      ["规则选择", "策略让相同输入可应用不同计算规则。"],
      ["事件通知", "观察者分发事件，订阅者退出时要解除订阅。"],
    ],
    takeaway: "只有一个简单分支时，直接写函数往往更清楚。",
  },
  "paths/advanced/datetime": {
    focus: "把同一时刻显示给不同地区",
    branches: [
      ["输入", "约定时间戳单位和时区，区分日期与时刻。"],
      ["存储", "时间点可保存为 UTC 字符串或毫秒时间戳。"],
      ["显示", "用 Intl.DateTimeFormat 明确指定展示时区。"],
    ],
    takeaway: "同一时刻可能属于不同的当地日期，业务日要按约定时区划分。",
  },
  "paths/advanced/nodejs-basics": {
    focus: "从文件读到有意义的文字",
    branches: [
      ["定位", "区分进程工作目录与模块所在目录。"],
      ["解码", "Buffer 是字节；文本必须按约定编码解码。"],
      ["传输", "大文件逐块处理，并处理背压和中途失败。"],
    ],
    takeaway: "字节块的边界并不等于字符、行或记录的边界。",
  },
  "handbook/async": {
    focus: "异步速查",
    branches: [
      ["Python", "调用协程函数先得到协程对象。"],
      ["TypeScript", "调用 async 函数得到 Promise，函数体先执行到暂停处。"],
      ["等待", "在需要结果的位置 await，显式处理拒绝。"],
    ],
    takeaway: "并发组合前，先判断后一个任务是否需要前一个的结果。",
  },
  "handbook/classes": {
    focus: "类与对象速查",
    branches: [
      ["初始化", "Python 的 __init__ 对应 TS 的 constructor 初始化逻辑。"],
      ["接收者", "self 是形参，普通方法的 this 由调用方式决定。"],
      ["私有性", "TS 的 private 侧重静态限制，JS 的 #字段在运行时也私有。"],
    ],
    takeaway: "抽取实例方法做回调时，确认它仍能访问原对象。",
  },
  "handbook/modules": {
    focus: "模块速查",
    branches: [
      ["命名", "from … import 对照具名导入，别名都可用 as。"],
      ["值", "对象、常量和函数要在运行时存在。"],
      ["类型", "import type 在输出中会被擦除。"],
    ],
    takeaway: "先确认模块怎样导出，再选导入写法。",
  },
  "handbook/cheat-sheet": {
    focus: "查语法时先问三件事",
    branches: [
      ["值是什么", "区分 null、undefined 和合法的零。"],
      ["如何遍历", "列表元素用 for…of；键值对可用 Map 或 Object.entries。"],
      ["何时检查", "编译器检查已知代码，外部数据另做校验。"],
    ],
    takeaway: "替换语法后，再用空输入和重复值验证行为。",
  },
  "paths/fast-track": {
    focus: "迁移一笔运费",
    branches: [
      ["对齐", "同一组金额、门槛和运费都以分为单位。"],
      ["校验", "拒绝错误类型、负数和不安全整数。"],
      ["验收", "两种语言对同一组边界输入给出一致结果。"],
    ],
    takeaway: "先写验收样例，再写类型和逻辑，最后用反例证明检查生效。",
  },
  "algorithms/3sum": {
    focus: "去重的三元组",
    branches: [
      ["排序", "按数值升序排列。"],
      ["固定", "首数相同只处理第一次。"],
      ["夹逼", "和小移左、和大移右，命中后跳过重复。"],
    ],
    takeaway: "对四个零也只能返回一个三元组。",
  },
  "algorithms/binary-search": {
    focus: "闭区间二分",
    branches: [
      ["边界", "首尾下标都属于待查区间。"],
      ["比较", "中点不等就排除它及不可能的一侧。"],
      ["停止", "左界超过右界才说明区间为空。"],
    ],
    takeaway: "用单元素命中和未命中验证循环条件。",
  },
  "algorithms/binary-tree-inorder-traversal": {
    focus: "中序遍历",
    branches: [
      ["左侧", "沿左链压栈。"],
      ["节点", "左链走完才弹出访问。"],
      ["右侧", "转入刚访问节点的右子树。"],
    ],
    takeaway: "当前位置为空时，栈里仍可能有待访问的祖先。",
  },
  "algorithms/climbing-stairs": {
    focus: "最后一步走几阶",
    branches: [
      ["一步", "从前一阶走上来。"],
      ["两步", "从前两阶跨上来。"],
      ["合计", "两组路线不重叠，数量相加。"],
    ],
    takeaway: "滚动更新要保留上轮的两个值，三阶共有三种走法。",
  },
  "algorithms/clone-graph": {
    focus: "有环图的复制",
    branches: [
      ["身份", "用原节点作键找到副本。"],
      ["登记", "递归复制邻居前先登记当前副本。"],
      ["连接", "新边的两端都应指向副本。"],
    ],
    takeaway: "沿环回到起点时，返回已登记的副本。",
  },
  "algorithms/coin-change": {
    focus: "凑出目标的最少硬币数",
    branches: [
      ["起点", "金额零需要零枚，其余先标为不可达。"],
      ["扩展", "可达的较小金额再加一枚。"],
      ["选择", "所有合法来源取最小值。"],
    ],
    takeaway: "只有面值 2 而目标为 3 时，结果是不可达，不是零枚。",
  },
  "algorithms/container-with-most-water": {
    focus: "面积的上界",
    branches: [
      ["宽度", "两端下标之差。"],
      ["高度", "只由较短的板决定。"],
      ["舍弃", "固定短板向内收长板不会增大面积。"],
    ],
    takeaway: "保存当前面积后移动较短的一侧，等高时可任选一侧。",
  },
  "algorithms/counting-bits": {
    focus: "利用更小的整数",
    branches: [
      ["起点", "零没有置位。"],
      ["拆分", "右移一位得到已处理的前缀。"],
      ["补位", "前缀的计数再加最低位。"],
    ],
    takeaway: "二进制 1011 是 101 后补 1，计数从 2 变 3。",
  },
  "algorithms/course-schedule": {
    focus: "先修关系能否排完",
    branches: [
      ["建图", "先修课指向后续课。"],
      ["入队", "剩余先修数为零即可安排。"],
      ["判定", "比较已安排数量与课程总数。"],
    ],
    takeaway: "队列为空可能是全部完成，也可能是剩余课程互相等待。",
  },
  "algorithms/decode-ways": {
    focus: "最后一段怎样解码",
    branches: [
      ["一位", "只能是 1 到 9。"],
      ["两位", "必须落在 10 到 26。"],
      ["累计", "每种合法后缀都加上对应前缀的方案数。"],
    ],
    takeaway: "10 只有一种拆法，06 没有合法拆法。",
  },
  "algorithms/edit-distance": {
    focus: "把两个前缀变成相同内容",
    branches: [
      ["初值", "空串和非空串之间的代价是长度。"],
      ["相同", "末字符相等时沿用左上角。"],
      ["不同", "插入、删除、替换三种来源取最小再加一。"],
    ],
    takeaway: "压成一行时，要在写入前保存上一行的对角值。",
  },
  "algorithms/find-median-from-data-stream": {
    focus: "动态维护中间位置",
    branches: [
      ["分组", "较小的一半用大顶堆，较大的一半用小顶堆。"],
      ["平衡", "较小半边与另一边等长或多一个。"],
      ["取值", "奇数取较小半边的堆顶，偶数取两顶平均。"],
    ],
    takeaway: "插入后同时检查堆的大小与两端的顺序。",
  },
  "algorithms/house-robber": {
    focus: "当前这间取不取",
    branches: [
      ["不取", "沿用前一间的最优值。"],
      ["取", "当前金额加隔一间的最优值。"],
      ["比较", "取两者中的较大值。"],
    ],
    takeaway: "比较的是两个前缀方案，不能只看相邻两间的金额。",
  },
  "algorithms/implement-trie": {
    focus: "把前缀存成路径",
    branches: [
      ["插入", "沿字符向下，缺少节点就创建。"],
      ["查前缀", "只要求整条路径存在。"],
      ["查单词", "末尾还必须有单词结束标记。"],
    ],
    takeaway: "插入 apple 后，app 是前缀但还不是单词。",
  },
  "algorithms/linked-list-cycle": {
    focus: "快慢指针判环",
    branches: [
      ["前进", "慢指针一步，快指针两步。"],
      ["相遇", "比较节点引用，不比较节点值。"],
      ["退出", "快指针或其下一节点为空则无环。"],
    ],
    takeaway: "两个值相等的节点不代表走回了同一节点。",
  },
  "algorithms/longest-common-subsequence": {
    focus: "两串的公共子序列",
    branches: [
      ["允许跳过", "字符要保持先后关系，不要求连续。"],
      ["末尾相同", "两个前缀一起缩短，答案加一。"],
      ["末尾不同", "分别舍弃一侧末尾，取较大值。"],
    ],
    takeaway: "abc 和 ac 可以得到长度 2，这与连续子串不同。",
  },
  "algorithms/longest-increasing-subsequence": {
    focus: "每种长度的最小结尾",
    branches: [
      ["定位", "找首个不小于当前值的位置。"],
      ["替换", "压低该长度的结尾，让后面更好接。"],
      ["扩展", "找不到该位置时才延长。"],
    ],
    takeaway: "结尾表的长度是答案，但表中各值未必按原数组顺序出现。",
  },
  "algorithms/longest-substring-without-repeating": {
    focus: "不重复的滑动窗口",
    branches: [
      ["记录", "保存每个字符最近一次出现的位置。"],
      ["收缩", "遇到重复时，左界只能前进不能后退。"],
      ["更新", "记录满足条件的最长窗口。"],
    ],
    takeaway: "用 abba 检查最后一个 a 会不会把左界拉回去。",
  },
  "algorithms/lru-cache": {
    focus: "最近使用顺序",
    branches: [
      ["定位", "哈希表通过键找到节点。"],
      ["更新", "命中后把节点移到最近使用端。"],
      ["淘汰", "超过容量时从另一端摘除并删除索引。"],
    ],
    takeaway: "容量为二时，读过 A 再插入 C，应该淘汰未被读过的 B。",
  },
  "algorithms/maximum-subarray": {
    focus: "以当前位置结尾",
    branches: [
      ["起点", "非空子数组从首元素开始。"],
      ["选择", "接上前段或从当前值重新开始。"],
      ["记录", "每一步都更新全局最大值。"],
    ],
    takeaway: "输入全是负数时应返回最大元素，不能偷选空数组。",
  },
  "algorithms/merge-intervals": {
    focus: "把重叠区间连起来",
    branches: [
      ["排序", "按左端点升序。"],
      ["重叠", "右界更新为两个右端点的最大值。"],
      ["分开", "没有重叠才另开区间。"],
    ],
    takeaway: "较短区间被完全包含时，右界不应缩小。",
  },
  "algorithms/merge-k-sorted-lists": {
    focus: "只比较每条链的头",
    branches: [
      ["候选", "把每条非空链的头放进小顶堆。"],
      ["取出", "最小节点接到结果末尾。"],
      ["补充", "只把刚取出节点的后继加入堆。"],
    ],
    takeaway: "候选按节点推进，两个相同值的节点都要保留。",
  },
  "algorithms/minimum-window-substring": {
    focus: "覆盖指定字符及次数",
    branches: [
      ["需求", "统计目标中每种字符需要几次。"],
      ["扩展", "右移直到所有次数满足要求。"],
      ["收缩", "记录答案并左移，缺少字符后再扩展。"],
    ],
    takeaway: "目标为 AAB 时，一个 A 不够，集合不能代替频次表。",
  },
  "algorithms/network-delay-time": {
    focus: "最晚收到信号的点",
    branches: [
      ["初始化", "起点距离为零，其他点为无穷。"],
      ["松弛", "用更短路径更新邻居并跳过过期候选。"],
      ["结果", "有不可达点返回 -1，否则取最短路中的最大值。"],
    ],
    takeaway: "非负边权下，取出最小的有效距离才能确定该点的最短路。",
  },
  "algorithms/number-of-islands": {
    focus: "数连通块",
    branches: [
      ["发现", "找到还没访问的陆地就加一。"],
      ["扩展", "只沿上下左右访问相连陆地。"],
      ["标记", "入队或进入遍历时立即标记。"],
    ],
    takeaway: "两块陆地只有对角接触时，应当算两个岛。",
  },
  "algorithms/partition-equal-subset-sum": {
    focus: "每个数只能用一次",
    branches: [
      ["检查", "总和为奇数时无法平分。"],
      ["目标", "判断总和的一半是否可达。"],
      ["更新", "压成一维后从大到小枚举容量。"],
    ],
    takeaway: "正序更新可能在同一轮多次使用同一个数。",
  },
  "algorithms/permutations": {
    focus: "每层选择一个未用位置",
    branches: [
      ["选择", "跳过当前路径中已使用的下标。"],
      ["递归", "选满后保存路径副本。"],
      ["还原", "回退时撤销标记并弹出末项。"],
    ],
    takeaway: "保存的是排列快照，不能保存之后还会修改的同一份列表。",
  },
  "algorithms/reverse-linked-list": {
    focus: "让每条边转向",
    branches: [
      ["暂存", "记录当前节点原来的后继。"],
      ["改向", "让当前节点指向已反转部分。"],
      ["推进", "当前节点变为新头，再处理原后继。"],
    ],
    takeaway: "若改向前没保存后继，可能再也找不到剩余链表。",
  },
  "algorithms/rotting-oranges": {
    focus: "多源同时扩散",
    branches: [
      ["起点", "所有烂橘子一起入队。"],
      ["时间", "按层推进，只处理本分钟已有的节点。"],
      ["验收", "仍有新鲜橘子无法到达就返回 -1。"],
    ],
    takeaway: "没有新鲜橘子时是零分钟，不能把起始层多算一次。",
  },
  "algorithms/single-number": {
    focus: "成对抵消",
    branches: [
      ["起点", "零与任意数异或仍是该数。"],
      ["配对", "相同的两个数异或得到零。"],
      ["剩余", "逐个异或，留下单独出现的数。"],
    ],
    takeaway: "JS 对 number 的按位运算使用 32 位整数，不能直接推广到任意长编号。",
  },
  "algorithms/subsets": {
    focus: "每个位置选或不选",
    branches: [
      ["起点", "空集也是答案。"],
      ["扩展", "只往后选，避免按不同顺序重复取同一组。"],
      ["保存", "每个合法前缀都可以是一个子集。"],
    ],
    takeaway: "三个互异元素对应八个子集，别只在选满时记录。",
  },
  "algorithms/two-sum": {
    focus: "把求和变成查找",
    branches: [
      ["补数", "用目标值减当前数。"],
      ["查找", "只查已经走过的位置。"],
      ["登记", "没找到时再记录当前下标。"],
    ],
    takeaway: "目标为 6 时，两个 3 可以配对，一个 3 不能用两次。",
  },
  "algorithms/valid-parentheses": {
    focus: "最后打开，最先关闭",
    branches: [
      ["开括号", "入栈保存待匹配的一端。"],
      ["闭括号", "栈为空或栈顶不匹配就失败。"],
      ["结束", "所有字符处理完还要确认栈为空。"],
    ],
    takeaway: "左右数量相等并不保证嵌套顺序正确。",
  },
  "algorithms/validate-bst": {
    focus: "祖先也约束当前节点",
    branches: [
      ["范围", "从根向下传递允许的开区间。"],
      ["左侧", "上界收紧为当前节点的值。"],
      ["右侧", "下界提高到当前节点的值。"],
    ],
    takeaway: "只和父节点比较，可能放过违反祖先限制的后代节点。",
  },
  "algorithms/word-break": {
    focus: "前缀能否被完整拆分",
    branches: [
      ["起点", "空前缀可拆。"],
      ["切分", "找一个已经可拆的前缀。"],
      ["接续", "剩下的这一段必须是字典里的完整单词。"],
    ],
    takeaway: "只贪心取最长单词，可能让剩余字符无处可去。",
  },
  "algorithms/word-search": {
    focus: "一条路径拼一个词",
    branches: [
      ["起点", "从匹配首字符的格子出发。"],
      ["延伸", "只走上下左右，当前路径不能重复用格。"],
      ["回退", "离开分支时恢复访问状态。"],
    ],
    takeaway: "某条路径用过的格子，仍可让另一条路径尝试。",
  },
};
