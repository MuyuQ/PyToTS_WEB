/**
 * 测验题库
 *
 * 原先内联在 QuizContainer.astro 里，占掉组件 997 行中的绝大部分，
 * 导致改一道题要在千行文件里翻找。这里只放数据，结构见 lib/quiz-manager.ts。
 */

import type { QuizQuestion } from "../lib/quiz-manager";

export const QUIZZES: Record<string, QuizQuestion[]> = {
  types: [
    {
      question: "Python 的 `list[int]` 对应 TypeScript 的什么类型？",
      options: [
        {
          text: "number[]",
          correct: true,
          explanation: "TypeScript 使用 number[] 或 Array<number> 表示数字数组",
        },
        {
          text: "List<number>",
          correct: false,
          explanation:
            "Python 可写 list[int]。TypeScript 没有内置的 List 泛型，可用 Array<number>。",
        },
        {
          text: "int[]",
          correct: false,
          explanation: "TypeScript 不区分 int 和 float，统一使用 number",
        },
        {
          text: "Array[int]",
          correct: false,
          explanation: "TypeScript 的泛型语法是 Array<number>",
        },
      ],
    },
    {
      question:
        "用户数据的字段固定为 id 与 name。把类型写成 Record<string, unknown>（而不是 interface）会带来什么问题？",
      options: [
        {
          text: "取任何字段都要先收窄，拼错键名也不会被发现",
          correct: true,
          explanation:
            "Record<string, unknown> 的值类型是 unknown，且任意字符串键都算合法。字段固定时应该用 interface 描述形状",
        },
        {
          text: "Record 只能表示 Map，不能表示普通对象",
          correct: false,
          explanation: "Record 描述的就是普通对象的键值结构，问题出在它丢失了具体的字段信息",
        },
        {
          text: "Record 的键只能是 number",
          correct: false,
          explanation: "Record 的第一个类型参数可以是 string、number 或 symbol",
        },
        {
          text: "没有问题，Record<string, unknown> 与 interface 完全等价",
          correct: false,
          explanation: "两者差别很大：interface 能发现拼错的键名，取值也不需要收窄",
        },
      ],
    },
    {
      question: "Python 的 `Union[int, str]` 在 TypeScript 中如何写？",
      options: [
        {
          text: "number | string",
          correct: true,
          explanation: "使用 | 联合 number 与 string；TypeScript 没有内置 int 或 str 类型",
        },
        { text: "Union[int, str]", correct: false, explanation: "这是 Python 的写法" },
        { text: "int || str", correct: false, explanation: "语法错误" },
        {
          text: "int or str",
          correct: false,
          explanation: "这是 Python 的逻辑运算符，不是类型语法",
        },
      ],
    },
    {
      question:
        "Python 的类 Pixel 与 Point 字段完全相同、没有继承关系。把这段代码搬到 TypeScript 后，const p: Point = new Pixel(1, 2) 的结果是？",
      options: [
        {
          text: "编译通过：TypeScript 只看结构，Pixel 具备 Point 要求的全部成员",
          correct: true,
          explanation:
            "这叫结构化类型。Python 的 mypy 按类匹配，会拦下这行代码；TypeScript 默认按形状匹配",
        },
        {
          text: "编译报错：Pixel 与 Point 没有继承关系",
          correct: false,
          explanation: "这是 mypy 对 Python 代码的判定；TypeScript 不看继承关系",
        },
        {
          text: "编译报错：两个类不能有相同的字段",
          correct: false,
          explanation: "字段相同正是它们能互相赋值的原因",
        },
        {
          text: "编译通过，并且 p instanceof Point 为 true",
          correct: false,
          explanation: "instanceof 是运行时判断，看的是原型链，结果是 false",
        },
      ],
    },
    {
      question: "【预测输出】预测以下 TypeScript 代码的输出",
      questionType: "prediction",
      codeSnippets: {
        typescript:
          'class Cat {\n  constructor(public name: string) {}\n}\n\nclass Dog {\n  constructor(public name: string) {}\n}\n\nconst pet: Cat = new Dog("Rex");\nconsole.log(pet instanceof Cat, pet.name);',
      },
      options: [
        {
          expected: "false Rex",
          text: "false Rex",
          correct: true,
          explanation:
            "Cat 与 Dog 结构相同，赋值通过类型检查；instanceof 看原型链，Dog 的实例不是 Cat",
        },
        {
          expected: "true Rex",
          text: "true Rex",
          correct: false,
          explanation: "变量标注成 Cat 不会改变对象的实际类型，instanceof Cat 仍是 false",
        },
        {
          expected: "编译报错",
          text: "编译报错，无法运行",
          correct: false,
          explanation: "TypeScript 按结构匹配，两个类字段相同，这行赋值合法",
        },
        {
          expected: "false undefined",
          text: "false undefined",
          correct: false,
          explanation: "pet.name 就是构造时传入的 Rex",
        },
      ],
    },
    {
      question: "两处调用，哪一处会报编译错误？",
      codeSnippets: {
        typescript:
          'interface User {\n  id: number;\n  name: string;\n}\n\nfunction displayName(user: User): string {\n  return user.name;\n}\n\nconst row = { id: 1, name: "Ada", admin: true };\ndisplayName(row); // (1)\ndisplayName({ id: 1, name: "Ada", admin: true }); // (2)',
      },
      options: [
        {
          text: "(2)：直接写在调用里的对象字面量会被检查多余字段",
          correct: true,
          explanation:
            "字面量里的未知字段多半是拼写错误，编译器对它做多余字段检查；先存进变量后只看结构，多余字段不影响赋值",
        },
        {
          text: "(1)：row 多了一个 admin 字段，不能传给 User 类型的参数",
          correct: false,
          explanation: "赋值只看结构：row 具备 User 要求的全部字段，可以传入",
        },
        {
          text: "(1) 和 (2) 都报错",
          correct: false,
          explanation: "(1) 只做结构比较，是通过的",
        },
        {
          text: "(1) 和 (2) 都不报错：多余的字段从不影响类型",
          correct: false,
          explanation: "(2) 是对象字面量，会被检查多余字段",
        },
      ],
    },
    {
      question: "下面哪个调用能通过编译？",
      codeSnippets: {
        typescript:
          'function setMode(mode: "draft" | "published"): void {\n  console.log(mode);\n}\n\nlet current = "draft";\nconst fixed = "draft";',
      },
      options: [
        {
          text: "setMode(fixed)",
          correct: true,
          explanation:
            'const 保留字面量类型，fixed 的类型是 "draft"；let 声明的 current 被放宽成 string',
        },
        {
          text: "setMode(current)",
          correct: false,
          explanation: "current 用 let 声明，类型被放宽成 string，不能赋给字面量联合",
        },
        {
          text: 'setMode("archived")',
          correct: false,
          explanation: '"archived" 不在 "draft" | "published" 之内',
        },
        {
          text: "三个都报错：字面量联合类型的参数无法接收变量",
          correct: false,
          explanation: "const 声明的变量保留字面量类型，可以传入",
        },
      ],
    },
    {
      question: "关于 as const，下面哪项正确？",
      options: [
        {
          text: "让对象或数组（包括嵌套层级）变成只读的字面量类型，常用于常量列表与配置",
          correct: true,
          explanation: "它只影响类型，是 Python 的 Literal 加 Final 的近似对应写法",
        },
        {
          text: "等同于 const 声明，只适用于变量声明",
          correct: false,
          explanation: "as const 是类型断言，可以写在对象、数组字面量后面",
        },
        {
          text: "在运行时冻结对象，修改属性会抛出错误",
          correct: false,
          explanation: "运行时冻结要用 Object.freeze；as const 编译后完全消失",
        },
        {
          text: "放宽类型：把 string 放宽成任意字面量",
          correct: false,
          explanation: "方向相反：as const 把类型收窄到具体的字面量",
        },
      ],
    },
    {
      question: "最后两行里，哪一行会报编译错误？",
      codeSnippets: {
        typescript:
          "type Limits = Record<string, number>;\n\nconst a: Limits = { retries: 3 };\nconst b = { retries: 3 } satisfies Limits;\n\nconsole.log(a.retry); // (1)\nconsole.log(b.retry); // (2)",
      },
      options: [
        {
          text: "(2)：satisfies 校验之后 b 保留了具体字段，retry 是拼错的键名",
          correct: true,
          explanation:
            "(1) 不报错：a 的类型是 Record<string, number>，任何字符串键都算合法，运行时得到 undefined",
        },
        {
          text: "(1)：a 的类型不允许出现 retries 以外的键",
          correct: false,
          explanation: "Record<string, number> 的键是任意字符串，a.retry 静默通过",
        },
        {
          text: "(1) 和 (2) 都报错",
          correct: false,
          explanation: "(1) 的类型允许任意键，不会报错",
        },
        {
          text: "(1) 和 (2) 都不报错：satisfies 与类型注解的效果完全相同",
          correct: false,
          explanation:
            "效果不同：注解会把变量类型变成注解的类型，satisfies 保留对象推断出的精确类型",
        },
      ],
    },
    {
      question: "关于 interface 与 type，下面哪项正确？",
      options: [
        {
          text: "type 能表达联合、元组与映射类型；interface 可以被 extends 扩展，同名声明会自动合并",
          correct: true,
          explanation: "两者描述的对象形状可以互相赋值；对象形状优先 interface，其余用 type",
        },
        {
          text: "interface 能表达联合类型，type 不能",
          correct: false,
          explanation: "说反了：联合类型只能用 type 表达",
        },
        {
          text: "两者描述的对象形状不能互相赋值",
          correct: false,
          explanation: "TypeScript 按结构匹配，interface 与 type 描述的相同形状完全互通",
        },
        {
          text: "同名 type 会像 interface 一样自动合并",
          correct: false,
          explanation: "同名 type 报 Duplicate identifier，没有声明合并",
        },
      ],
    },
    {
      question: "下面哪个声明会报编译错误？",
      options: [
        {
          text: "const value: object = 42;",
          correct: true,
          explanation: "object 只接受非原始值（对象、数组、函数），数字不行",
        },
        {
          text: "const value: unknown = 42;",
          correct: false,
          explanation: "unknown 是顶类型，任何值都可以赋给它",
        },
        {
          text: "const value: {} = 42;",
          correct: false,
          explanation: "{} 不是「空对象」，它接受除 null、undefined 之外的一切值",
        },
        {
          text: "const value: object = [1, 2];",
          correct: false,
          explanation: "数组是非原始值，可以赋给 object",
        },
      ],
    },
    {
      question:
        "Python 里用 TypedDict 而不是 dict[str, object] 描述固定形状的数据，原因与 TypeScript 里的哪种做法最接近？",
      options: [
        {
          text: "用 interface 而不是 Record<string, unknown>：都能让拼错键名、缺字段被检查器发现",
          correct: true,
          explanation: "两者都只描述形状、不需要写类，运行时都是普通的数据容器",
        },
        {
          text: "用 any 代替具体类型：两者都关闭了类型检查",
          correct: false,
          explanation: "TypedDict 与 interface 都是加强检查，不是关闭检查",
        },
        {
          text: "用类型断言 as：两者都在运行时把数据转换成指定的形状",
          correct: false,
          explanation: "TypedDict 在运行时就是 dict，as 也从不转换数据",
        },
        {
          text: "用 enum：两者都把字段名限制为固定的几个值",
          correct: false,
          explanation: "enum 限制的是取值，与描述对象形状无关",
        },
      ],
    },
    {
      question: "Python 的 cast(str, value) 与 TypeScript 的 value as string 有什么共同点？",
      options: [
        {
          text: "都只影响检查器，运行时不做任何转换",
          correct: true,
          explanation:
            'cast(int, "hello") 得到的仍是字符串；as 之后对象也原样不变。外部数据要先检查再断言',
        },
        {
          text: "都会在运行时把值转换成目标类型",
          correct: false,
          explanation: "两者在运行时都不做任何事情",
        },
        {
          text: "都会先校验值的真实类型，不符时抛出异常",
          correct: false,
          explanation: "校验并抛错的是 Python 的 assert 或 TypeScript 的断言函数",
        },
        {
          text: "Python 的 cast 会转换，TypeScript 的 as 不会",
          correct: false,
          explanation: "cast 与 as 一样，只是让检查器按目标类型看待这个值",
        },
      ],
    },
  ],
  functions: [
    {
      question: "Python 的 `*args` 对应 TypeScript 的什么语法？",
      options: [
        {
          text: "...args: number[]",
          correct: true,
          explanation: "TypeScript 使用展开运算符 ... 表示剩余参数",
        },
        { text: "*args: number[]", correct: false, explanation: "TypeScript 不使用 * 语法" },
        { text: "args: ...number", correct: false, explanation: "语法错误" },
        { text: "args?: number[]", correct: false, explanation: "? 表示可选参数，不是剩余参数" },
      ],
    },
    {
      question: "TypeScript 中如何给参数设置默认值？",
      options: [
        {
          text: "function greet(name: string = 'World')",
          correct: true,
          explanation: "直接在参数声明中使用 = 设置默认值",
        },
        {
          text: "function greet(name: string = 'World'):",
          correct: false,
          explanation: "冒号是 Python 的语法",
        },
        {
          text: "function greet(name: string ?= 'World')",
          correct: false,
          explanation: "?= 不是有效的 TypeScript 语法",
        },
        {
          text: "function greet(name = 'World': string)",
          correct: false,
          explanation: "类型注解和默认值的位置写反了",
        },
      ],
    },
    {
      question: "Python 的 `lambda x: x + 1` 对应 TypeScript 的？",
      options: [
        {
          text: "(x) => x + 1",
          correct: true,
          explanation: "箭头函数是 TypeScript/JavaScript 的 lambda 表达式",
        },
        { text: "lambda x: x + 1", correct: false, explanation: "这是 Python 的语法" },
        {
          text: "function(x) { return x + 1 }",
          correct: false,
          explanation: "这是普通函数定义，不是箭头函数",
        },
        {
          text: "x => x + 1",
          correct: false,
          explanation: "当参数只有一个时括号可以省略，但 (x) => 更规范",
        },
      ],
    },
    {
      question: "TypeScript 函数返回 `void` 表示什么？",
      options: [
        { text: "函数不返回任何值", correct: true, explanation: "void 表示没有返回值" },
        {
          text: "函数返回 undefined",
          correct: false,
          explanation: "void 不是 undefined，只是不返回有意义的值",
        },
        { text: "函数返回 null", correct: false, explanation: "void 不是 null" },
        { text: "函数返回空字符串", correct: false, explanation: "void 不是空字符串" },
      ],
    },
    {
      question:
        "TypeScript 中箭头函数 `const fn = () => {}` 和普通函数 `function fn() {}` 的主要区别是？",
      options: [
        {
          text: "箭头函数没有自己的 this",
          correct: true,
          explanation: "箭头函数继承外部 this，普通函数有自己的 this",
        },
        { text: "箭头函数不能返回值", correct: false, explanation: "箭头函数可以返回值" },
        { text: "箭头函数不能有参数", correct: false, explanation: "箭头函数可以有参数" },
        { text: "没有区别", correct: false, explanation: "两者有重要区别" },
      ],
    },
  ],
  async: [
    {
      question: "Python 的 `async def` 对应 TypeScript 的？",
      options: [
        {
          text: "async function",
          correct: true,
          explanation: "TypeScript 使用 async 关键字标记异步函数",
        },
        { text: "await function", correct: false, explanation: "await 用于调用异步函数，不是定义" },
        { text: "promise function", correct: false, explanation: "Promise 是类型，不是函数修饰符" },
        { text: "def async", correct: false, explanation: "这是错误的语法顺序" },
      ],
    },
    {
      question: "在函数体内直接使用 await，该函数需要怎样声明？",
      options: [
        { text: "async 函数", correct: true, explanation: "await 只能在 async 函数或模块顶层使用" },
        { text: "任何函数", correct: false, explanation: "普通函数中不能直接使用 await" },
        { text: "Promise 函数", correct: false, explanation: "Promise 是类型，不是函数修饰符" },
        {
          text: "generator 函数",
          correct: false,
          explanation: "虽然 generator 可以用 yield，但 await 需要 async",
        },
      ],
    },
    {
      question: "Python 的 `asyncio.gather(*tasks)` 对应 TypeScript 的？",
      options: [
        {
          text: "Promise.all(tasks)",
          correct: true,
          explanation:
            "全部成功时，结果按传入顺序排列；第一个拒绝就会让整体拒绝，规则本身不会取消其他任务。",
        },
        { text: "Promise.race(tasks)", correct: false, explanation: "race 返回最快完成的那个" },
        {
          text: "await tasks",
          correct: false,
          explanation: "await 普通数组会返回数组本身，不会等待其中的 Promise",
        },
        { text: "async.all(tasks)", correct: false, explanation: "async 没有 all 方法" },
      ],
    },
    {
      question: "TypeScript 中的 `Promise` 是什么？",
      options: [
        {
          text: "表示异步操作最终完成或失败的对象",
          correct: true,
          explanation: "Promise 代表一个异步操作的最终状态",
        },
        { text: "一种函数类型", correct: false, explanation: "Promise 不是函数类型" },
        { text: "一种数组类型", correct: false, explanation: "Promise 不是数组" },
        { text: "一个关键字", correct: false, explanation: "Promise 不是关键字，是内置类" },
      ],
    },
    {
      question: "在 TypeScript 中，如何处理 Promise 的错误？",
      options: [
        {
          text: "try/catch 包裹 await，或调用 Promise 的 .catch()",
          correct: true,
          explanation: "两种方式都能处理 Promise 拒绝；try/catch 中必须 await 才能捕获后续拒绝",
        },
        {
          text: "只用 try/catch 包裹 Promise 的创建，不 await",
          correct: false,
          explanation: "同步 try/catch 不会捕获 Promise 后续的异步拒绝",
        },
        { text: "if/else 判断", correct: false, explanation: "不能用 if/else 处理异步错误" },
        { text: "switch 语句", correct: false, explanation: "不能用 switch 处理异步错误" },
      ],
    },
  ],
  prediction: [
    {
      question: "【预测输出】预测以下 Python 代码的输出结果",
      questionType: "prediction",
      codeSnippets: {
        python: "items = [1, 2, 3]\nitems.pop()\nitems.append(4)\nprint(len(items))",
      },
      options: [
        {
          expected: "3",
          text: "列表长度仍为3",
          correct: true,
          explanation: "pop从末尾取出元素后重新append，数量不变",
        },
        {
          expected: "1",
          text: "列表长度变为1",
          correct: false,
          explanation: "虽然pop删除了一个元素，但立刻通过append加回去了",
        },
        {
          expected: "2",
          text: "列表长度变为2",
          correct: false,
          explanation: "pop删除一个，append加回一个，总数不变",
        },
        {
          expected: "Runtime Error",
          text: "运行时错误",
          correct: false,
          explanation: "list operations不会引发此错误",
        },
      ],
    },
    {
      question: "【预测输出】预测以下 TypeScript 代码段的执行结果",
      questionType: "prediction",
      codeSnippets: {
        typescript:
          "const base = [1, 2];\nconst result = [...base, 3];\nconsole.log(result.length);",
      },
      options: [
        {
          expected: "2",
          text: "长度是2",
          correct: false,
          explanation: "扩展运算符拆开前两个元素，然后添加第3个元素，共3个",
        },
        {
          expected: "3",
          text: "长度是3",
          correct: true,
          explanation: "创建包含三项的新数组 [1, 2, 3]",
        },
        {
          expected: "undefined",
          text: "undefined",
          correct: false,
          explanation: "length属性始终存在并返回数值",
        },
        {
          expected: "Runtime Error",
          text: "运行时错误",
          correct: false,
          explanation: "这是合法的ES6语法",
        },
      ],
    },
    {
      question: "【预测输出】Python 和 TypeScript 两次调用分别输出多大的列表长度？",
      questionType: "prediction",
      codeSnippets: {
        python:
          "def add(item, bucket=[]):\n    bucket.append(item)\n    return bucket\n\nprint(len(add(1)))\nprint(len(add(2)))",
        typescript:
          "function add(item: number, bucket: number[] = []): number[] {\n  bucket.push(item);\n  return bucket;\n}\n\nconsole.log(add(1).length);\nconsole.log(add(2).length);",
      },
      options: [
        {
          expected: "Python: 1, 2; TypeScript: 1, 2",
          text: "Python: 1, 2; TypeScript: 1, 2",
          correct: false,
          explanation: "Python的默认参数在多次调用间共享，而TS不会",
        },
        {
          expected: "Python: 1, 1; TypeScript: 1, 2",
          text: "Python: 1, 1; TypeScript: 1, 2",
          correct: false,
          explanation: "Python默认参数在函数定义阶段创建一次，导致行为不同",
        },
        {
          expected: "Python: 1, 2; TypeScript: 1, 1",
          text: "Python: 1, 2; TypeScript: 1, 1",
          correct: true,
          explanation: "Python: 默认列表被持续修改；TS: 每次调用生成新空数组",
        },
        {
          expected: "都会报错",
          text: "执行错误",
          correct: false,
          explanation: "这些都是有效的函数调用",
        },
      ],
    },
  ],
  // Foundation: 变量与基础
  variables: [
    {
      question: "Python 中 x = 5 对应 TypeScript 的哪种声明方式？",
      options: [
        {
          text: "let x = 5",
          correct: true,
          explanation: "let 声明可变变量，const 声明不可重新赋值的变量",
        },
        { text: "var x = 5", correct: false, explanation: "var 没有块级作用域，不推荐使用" },
        { text: "x = 5", correct: false, explanation: "TypeScript 需要显式声明关键字" },
        {
          text: "int x = 5",
          correct: false,
          explanation: "TypeScript 没有 int 类型，统一使用 number",
        },
      ],
    },
    {
      question: "TypeScript 中 const 和 let 的主要区别？",
      options: [
        {
          text: "const 声明的变量不能重新赋值",
          correct: true,
          explanation: "const 用于不可重新赋值的变量，let 用于需要重新赋值的变量",
        },
        { text: "const 有块级作用域，let 没有", correct: false, explanation: "两者都有块级作用域" },
        {
          text: "let 只能在函数内使用",
          correct: false,
          explanation: "let 和 const 都可在任何作用域使用",
        },
        {
          text: "const 声明的值完全不可变",
          correct: false,
          explanation: "const 只防止重新赋值，数组、对象的内容仍然可以修改",
        },
      ],
    },
    {
      question: "Python 的命名习惯中使用 snake_case，TypeScript 推荐使用？",
      options: [
        {
          text: "camelCase",
          correct: true,
          explanation: "TypeScript/JavaScript 使用 camelCase 作为变量和函数命名",
        },
        { text: "snake_case", correct: false, explanation: "Python 风格，不推荐用于 TypeScript" },
        { text: "PascalCase", correct: false, explanation: "用于类名、类型名，不用于变量" },
        { text: "kebab-case", correct: false, explanation: "用于 CSS 类名，不用于变量" },
      ],
    },
    {
      question: "TypeScript 中如何声明一个不可重新赋值但内容可变的数组？",
      options: [
        {
          text: "const arr = [1, 2, 3]",
          correct: true,
          explanation: "const 防止 arr 被重新赋值，但 arr.push() 仍可用",
        },
        { text: "let arr = [1, 2, 3]", correct: false, explanation: "let 允许重新赋值整个数组" },
        {
          text: "readonly arr = [1, 2, 3]",
          correct: false,
          explanation: "语法错误，readonly 用于类型定义",
        },
        {
          text: "final arr = [1, 2, 3]",
          correct: false,
          explanation: "TypeScript 没有 final 关键字",
        },
      ],
    },
    {
      question: "Python 的 type(x) 在 TypeScript 中对应什么？",
      options: [
        {
          text: "typeof x",
          correct: true,
          explanation: 'typeof 返回类型的字符串，如 "number"、"string"',
        },
        {
          text: "x.constructor",
          correct: false,
          explanation: "获取构造函数，不是类型查询的标准方式",
        },
        { text: "instanceof", correct: false, explanation: "用于检查原型链，不是类型查询" },
        { text: "x.type", correct: false, explanation: "JavaScript 的值没有 type 属性" },
      ],
    },
    {
      question: "【预测输出】预测以下 TypeScript 代码的输出",
      questionType: "prediction",
      codeSnippets: {
        typescript: 'console.log("5" + 3, 3 + "5");',
      },
      options: [
        {
          expected: "53 35",
          text: "53 35",
          correct: true,
          explanation: "加号只要有一边是字符串，就把另一边转成字符串再拼接，所以两个方向的结果不同",
        },
        {
          expected: "8 8",
          text: "8 8",
          correct: false,
          explanation: "这是 Python 的行为：类型不匹配直接抛 TypeError，不会相加",
        },
        {
          expected: "TypeError",
          text: "运行时抛出 TypeError",
          correct: false,
          explanation: "TypeScript 允许字符串与数字用加号拼接，运行时不会报错",
        },
        {
          expected: "53 53",
          text: "53 53",
          correct: false,
          explanation: '3 + "5" 是把数字转成字符串后接在前面，得到 35',
        },
      ],
    },
    {
      question: "【预测输出】预测以下 TypeScript 代码的输出",
      questionType: "prediction",
      codeSnippets: {
        typescript: "console.log(Math.round(2.5), Math.round(-2.5));",
      },
      options: [
        {
          expected: "3 -2",
          text: "3 -2",
          correct: true,
          explanation:
            "Math.round 在恰好一半时向正无穷方向取整。Python 的 round 取偶数，同样的输入得到 2 和 -2",
        },
        {
          expected: "2 -2",
          text: "2 -2",
          correct: false,
          explanation: "这是 Python 的 round 的结果；Math.round(2.5) 是 3",
        },
        {
          expected: "3 -3",
          text: "3 -3",
          correct: false,
          explanation: "Math.round(-2.5) 向正无穷方向取整，得到 -2",
        },
        {
          expected: "2 -3",
          text: "2 -3",
          correct: false,
          explanation: "两个结果都不对：JavaScript 的取整规则与 Python 不同",
        },
      ],
    },
    {
      question: 'Number("abc") 的结果是 NaN。判断一个值是不是 NaN，正确的写法是？',
      options: [
        {
          text: "Number.isNaN(value)",
          correct: true,
          explanation: "NaN 不等于任何值（包括它自己），只能用 Number.isNaN 判断",
        },
        {
          text: "value === NaN",
          correct: false,
          explanation: "这个比较永远是 false，TypeScript 也会直接指出这一点",
        },
        {
          text: "value === null",
          correct: false,
          explanation: "NaN 不是 null，两者是不同的值",
        },
        {
          text: 'typeof value === "NaN"',
          correct: false,
          explanation: 'typeof 对 NaN 返回的是 "number"',
        },
      ],
    },
    {
      question: "下面哪个表达式的结果不是 NaN？",
      options: [
        {
          text: 'Number("")',
          correct: true,
          explanation: 'Number("") 得到 0，这是容易漏掉的一个特例；Number(undefined) 才是 NaN',
        },
        { text: 'Number("abc")', correct: false, explanation: "无法解析的字符串得到 NaN" },
        { text: "Number(undefined)", correct: false, explanation: "undefined 转成数字是 NaN" },
        {
          text: 'parseInt("", 10)',
          correct: false,
          explanation: "空字符串没有可解析的数字，得到 NaN",
        },
      ],
    },
    {
      question: "2 ** 53 + 1 === 2 ** 53 在 TypeScript 里的结果是？应该怎么处理？",
      options: [
        {
          text: "true；超出安全整数范围会丢失精度，大整数改用 bigint",
          correct: true,
          explanation: "number 只能精确表示 2 ** 53 - 1 以内的整数；Python 的整数没有这个限制",
        },
        {
          text: "false；number 是任意精度的",
          correct: false,
          explanation: "这是 Python 的行为；JavaScript 的 number 是 64 位浮点数，会丢失精度",
        },
        {
          text: "true；改写成 2 ** 53n + 1n === 2 ** 53n 仍然得到 true",
          correct: false,
          explanation: "bigint 是任意精度的，用 bigint 写这个比较会得到正确的结果 false",
        },
        {
          text: "编译报错：TypeScript 不允许这么大的数字",
          correct: false,
          explanation:
            "TypeScript 不会拦截超出安全范围的数字字面量，只能靠 Number.isSafeInteger 自己检查",
        },
      ],
    },
    {
      question: "【预测输出】预测以下 TypeScript 代码的输出",
      questionType: "prediction",
      codeSnippets: {
        typescript: "console.log(-7 % 3);",
      },
      options: [
        {
          expected: "-1",
          text: "-1",
          correct: true,
          explanation: "JavaScript 的取余结果与被除数同号；Python 的 -7 % 3 得到 2",
        },
        {
          expected: "2",
          text: "2",
          correct: false,
          explanation: "这是 Python 的结果：Python 的取余与除数同号",
        },
        {
          expected: "1",
          text: "1",
          correct: false,
          explanation: "结果带着被除数的负号，是 -1",
        },
        {
          expected: "-2",
          text: "-2",
          correct: false,
          explanation: "-7 % 3 的绝对值是 1，不是 2",
        },
      ],
    },
    {
      question: "下面哪个值在 JavaScript 里是假值？",
      options: [
        {
          text: '""（空字符串）',
          correct: true,
          explanation: "空字符串是假值；其余三个都是真值",
        },
        {
          text: "[]（空数组）",
          correct: false,
          explanation: "空数组是真值。Python 的 bool([]) 才是 False",
        },
        {
          text: '"0"（字符串零）',
          correct: false,
          explanation: '非空字符串都是真值，包括 "0"',
        },
        {
          text: "{}（空对象）",
          correct: false,
          explanation: "对象永远是真的，空的也一样",
        },
      ],
    },
    {
      question: "typeof null 的结果是？",
      options: [
        {
          text: '"object"',
          correct: true,
          explanation: "这是 JavaScript 早期的遗留问题；判断 null 要用 === null",
        },
        { text: '"null"', correct: false, explanation: 'typeof 不会返回 "null"' },
        { text: '"undefined"', correct: false, explanation: "这是 typeof undefined 的结果" },
        { text: '"none"', correct: false, explanation: "None 是 Python 的写法" },
      ],
    },
    {
      question: "下面哪种情况得到的是 undefined 而不是 null？",
      options: [
        {
          text: "访问对象上不存在的属性",
          correct: true,
          explanation: "undefined 表示「没有赋值」：不存在的属性、没初始化的变量、没有返回值的函数",
        },
        {
          text: "代码里显式写出的空值 null",
          correct: false,
          explanation: "null 就是它自己，是代码里显式写出来的",
        },
        {
          text: "用 const 声明一个变量",
          correct: false,
          explanation: "const 只决定能不能重新赋值，与空值无关",
        },
        {
          text: "数组的长度为 0",
          correct: false,
          explanation: "空数组的 length 是数字 0，不是 undefined",
        },
      ],
    },
  ],
  controlFlow: [
    {
      question: "Python 的 elif 在 TypeScript 中写作？",
      options: [
        { text: "else if", correct: true, explanation: "TypeScript 使用 else if，需要空格" },
        { text: "elif", correct: false, explanation: "Python 语法，TypeScript 不支持" },
        { text: "elseif", correct: false, explanation: "语法错误，需要空格分开" },
        { text: "case", correct: false, explanation: "case 用于 switch 语句" },
      ],
    },
    {
      question: "switch 的 case 执行后，若未 return 或 throw，通常用什么阻止继续执行后续 case？",
      options: [
        { text: "break 语句", correct: true, explanation: "缺少 break 会发生穿透（fall-through）" },
        {
          text: "return 语句",
          correct: false,
          explanation: "return 用于函数返回，不是 switch 必需",
        },
        {
          text: "continue 语句",
          correct: false,
          explanation: "continue 用于循环，不适用于 switch",
        },
        { text: "不需要任何语句", correct: false, explanation: "会导致穿透到下一个 case" },
      ],
    },
    {
      question: "Python 的 for item in list 对应 TypeScript 的？",
      options: [
        {
          text: "for (const item of list)",
          correct: true,
          explanation: "for...of 遍历值，for...in 遍历键",
        },
        {
          text: "for (const item in list)",
          correct: false,
          explanation: "for...in 遍历索引/键，不是值",
        },
        {
          text: "for (let i = 0; i < list.length; i++)",
          correct: false,
          explanation: "传统 for 循环，可工作但更繁琐",
        },
        {
          text: "list.forEach(item => {})",
          correct: false,
          explanation: "forEach 是数组方法，不是语句",
        },
      ],
    },
    {
      question: "Python 的 for i in range(5) 对应 TypeScript 的？",
      options: [
        {
          text: "for (let i = 0; i < 5; i++)",
          correct: true,
          explanation: "TypeScript 没有内置 range，使用传统 for 循环",
        },
        { text: "for (const i in 5)", correct: false, explanation: "语法错误，in 需要对象" },
        {
          text: "for (let i = 1; i <= 5; i++)",
          correct: false,
          explanation: "range(5) 是 0-4，不是 1-5",
        },
        { text: "range(5).forEach()", correct: false, explanation: "TypeScript 没有 range 函数" },
      ],
    },
    {
      question: "TypeScript 中 while 和 do...while 的区别？",
      options: [
        {
          text: "do...while 至少执行一次",
          correct: true,
          explanation: "do...while 先执行后判断，while 先判断后执行",
        },
        { text: "while 执行更快", correct: false, explanation: "性能差异可忽略" },
        { text: "没有区别", correct: false, explanation: "执行顺序不同" },
        { text: "do...while 不需要条件", correct: false, explanation: "两者都需要条件表达式" },
      ],
    },
    {
      question: "【预测输出】循环里的 continue 与 break",
      questionType: "prediction",
      codeSnippets: {
        typescript: `let result = "";
for (const n of [1, 2, 3, 4]) {
  if (n === 2) continue;
  if (n === 4) break;
  result += n;
}
console.log(result);`,
      },
      options: [
        {
          expected: "13",
          text: "13",
          correct: true,
          explanation: "continue 跳过 2，break 在 4 处结束循环，只有 1 和 3 被接到 result 上",
        },
        {
          expected: "134",
          text: "134",
          correct: false,
          explanation: "遇到 break 循环立即结束，4 不会被处理",
        },
        {
          expected: "1",
          text: "1",
          correct: false,
          explanation: "continue 只跳过当前这一轮，循环会继续处理后面的 3",
        },
        {
          expected: "123",
          text: "123",
          correct: false,
          explanation: "2 被 continue 跳过，不会接到 result 上",
        },
      ],
    },
    {
      question: "【预测输出】|| 与 ?? 的兜底规则",
      questionType: "prediction",
      codeSnippets: {
        typescript: `const name = "";
const count: number | undefined = 0;
console.log(name || "anon", count ?? -1, count || -1);`,
      },
      options: [
        {
          expected: "anon 0 -1",
          text: "anon 0 -1",
          correct: true,
          explanation:
            "|| 把空字符串和 0 都当成假值，换成兜底值；?? 只认 null 与 undefined，count 是 0 时保留 0",
        },
        {
          expected: "anon -1 -1",
          text: "anon -1 -1",
          correct: false,
          explanation: "?? 只在值为 null 或 undefined 时才取兜底值，0 会保留",
        },
        {
          expected: "anon 0 0",
          text: "anon 0 0",
          correct: false,
          explanation: "0 是假值，count || -1 得到 -1",
        },
        {
          expected: "0 -1",
          text: "0 -1",
          correct: false,
          explanation: 'name 是空字符串，属于假值，name || "anon" 得到 anon',
        },
      ],
    },
    {
      question: "【预测输出】循环里创建的闭包",
      questionType: "prediction",
      codeSnippets: {
        typescript: `const calls: (() => number)[] = [];
for (let i = 0; i < 3; i++) {
  calls.push(() => i);
}
console.log(calls.map((call) => call()));`,
      },
      options: [
        {
          expected: "[ 0, 1, 2 ]",
          text: "[ 0, 1, 2 ]",
          correct: true,
          explanation: "let 每一轮循环都创建新的变量 i，三个闭包各自记住当轮的值",
        },
        {
          expected: "[ 3, 3, 3 ]",
          text: "[ 3, 3, 3 ]",
          correct: false,
          explanation: "这是 var 的结果：整个循环只有一个 i，调用时它已经是 3",
        },
        {
          expected: "[ 2, 2, 2 ]",
          text: "[ 2, 2, 2 ]",
          correct: false,
          explanation: "这是 Python 的结果：闭包按名字查找变量，调用时 i 已经是 2",
        },
        {
          expected: "[ 0, 1, 2, 3 ]",
          text: "[ 0, 1, 2, 3 ]",
          correct: false,
          explanation: "循环条件是 i < 3，闭包只有三个",
        },
      ],
    },
    {
      question: "对数组执行 for (const i in scores)，i 是什么？",
      options: [
        {
          text: "字符串类型的下标",
          correct: true,
          explanation:
            "for...in 遍历的是键，数组的键是下标，类型是 string；拿它当下标会被编译器拦下（TS7015）",
        },
        {
          text: "数字类型的下标",
          correct: false,
          explanation: "类型是 string，所以 i + 1 是字符串拼接",
        },
        {
          text: "数组的元素",
          correct: false,
          explanation: "遍历元素要用 for...of",
        },
        {
          text: "undefined",
          correct: false,
          explanation: "数组是对象，for...in 能遍历出它的可枚举属性，也就是下标",
        },
      ],
    },
    {
      question: "给联合类型的每个成员都写了 case 之后，怎样让编译器检查有没有漏掉分支？",
      options: [
        {
          text: "在 default 里写 const check: never = value",
          correct: true,
          explanation:
            "分支写全时 value 在 default 里的类型是 never，赋值成立；漏掉成员时类型不是 never，赋值报 TS2322",
        },
        {
          text: "在 default 里判断 value 是否等于 undefined",
          correct: false,
          explanation: "漏掉的成员不是 undefined，这个判断发现不了问题",
        },
        {
          text: "在 default 里抛出异常",
          correct: false,
          explanation: "要到运行时才会发现漏了分支，编译期没有检查",
        },
        {
          text: "把 switch 的条件写成 switch (true)",
          correct: false,
          explanation: "这只是一种按条件分支的写法，与穷尽检查无关",
        },
      ],
    },
    {
      question: "Python 的 for ... else 在 TypeScript 里通常怎么实现？",
      options: [
        {
          text: "用 find、some 等数组方法，或在循环后检查标志变量",
          correct: true,
          explanation:
            "TypeScript 没有循环的 else；find 找不到时得到 undefined，相当于走进 else 分支",
        },
        {
          text: "写作 for (...) { } else { }",
          correct: false,
          explanation: "语法错误，JavaScript 的循环没有 else 子句",
        },
        {
          text: "在 while 后面加 else",
          correct: false,
          explanation: "while 同样没有 else 子句",
        },
        {
          text: "改用 do...while",
          correct: false,
          explanation: "do...while 只保证循环体至少执行一次，与 else 无关",
        },
      ],
    },
    {
      question: "const items: number[] = [] 时，if (items) 的结果是什么？",
      options: [
        {
          text: "恒为真，空数组是真值",
          correct: true,
          explanation:
            'JavaScript 的假值只有 false、0、""、null、undefined、NaN，数组和对象都是真值；Python 的空列表是假值',
        },
        {
          text: "为假，空数组没有元素",
          correct: false,
          explanation: "这是 Python 的规则：bool([]) 是 False",
        },
        {
          text: "编译错误",
          correct: false,
          explanation: "编译器允许在条件里直接使用数组，不会有提示",
        },
        {
          text: "结果是 undefined",
          correct: false,
          explanation: "条件表达式总会得到 true 或 false",
        },
      ],
    },
    {
      question: "forEach 的回调函数里写 break，会发生什么？",
      options: [
        {
          text: "编译错误：break 不能跨越函数边界",
          correct: true,
          explanation:
            "回调是一个函数，break 只能跳出语句；回调里的 return 只结束当前这一次调用，相当于 continue",
        },
        {
          text: "跳出整个循环",
          correct: false,
          explanation: "forEach 没有提前退出的方式，要中途退出得用 for...of",
        },
        {
          text: "跳过当前元素，继续处理后面的",
          correct: false,
          explanation: "这是回调里写 return 的效果，break 本身是编译错误",
        },
        {
          text: "运行时抛出 TypeError",
          correct: false,
          explanation: "这样的代码过不了编译（TS1107），到不了运行时",
        },
      ],
    },
    {
      question: 'const input: unknown = "1" 时，switch (input) 里写了 case 1:，会进入这个分支吗？',
      options: [
        {
          text: "不会：switch 比较时不做类型转换，会走到 default",
          correct: true,
          explanation: "比较规则与 === 相同，字符串 1 不等于数字 1",
        },
        {
          text: "会：switch 会先把两边转成同一种类型",
          correct: false,
          explanation: "switch 不做任何类型转换",
        },
        {
          text: "会进入，并且继续穿透到下一个 case",
          correct: false,
          explanation: "前提不成立：这个 case 不会被匹配",
        },
        {
          text: "编译错误",
          correct: false,
          explanation: "input 是 unknown 时编译器无法判断；类型明确时才会报 TS2678",
        },
      ],
    },
  ],
  // Foundation: 数据结构
  dataStructures: [
    {
      question: "Python 的 list[int] 对应 TypeScript 的？",
      options: [
        { text: "number[]", correct: true, explanation: "TypeScript 数组类型使用 [] 或 Array<T>" },
        { text: "List<number>", correct: false, explanation: "TypeScript 没有 List 类型" },
        { text: "int[]", correct: false, explanation: "TypeScript 没有 int，统一使用 number" },
        { text: "[number]", correct: false, explanation: "这是元组类型，不是数组" },
      ],
    },
    {
      question:
        "计数函数返回普通对象，可用 counts[word] 读取某个字符串键对应的数值。哪个类型符合这个返回约定？",
      options: [
        {
          text: "Record<string, number>",
          correct: true,
          explanation:
            "Record<string, number> 描述普通对象的字符串键和数值。它不校验运行时数据，也不保证数值一定是整数。",
        },
        {
          text: "Map<string, number>",
          correct: false,
          explanation:
            "Map<string, number> 要用 counts.get(word) 取值。若要作为普通 JSON 对象传输，可先用 Object.fromEntries 转换字符串键的 Map。",
        },
        {
          text: "{string: number}",
          correct: false,
          explanation: "语法合法，但要求有一个名为 string 的字段，不能据此用任意字符串访问。",
        },
        {
          text: "Dictionary<string, number>",
          correct: false,
          explanation: "这里没有自定义 Dictionary，TypeScript 也没有同名内置泛型。",
        },
      ],
    },
    {
      question: "Python 的 set[int] 对应 TypeScript 的？",
      options: [
        { text: "Set<number>", correct: true, explanation: "Set 是 ES6 内置类型" },
        { text: "number[]", correct: false, explanation: "数组允许重复，集合不允许" },
        {
          text: "Record<number, boolean>",
          correct: false,
          explanation: "可以用对象模拟，但 Set 更标准",
        },
        { text: "Unique<number>", correct: false, explanation: "TypeScript 没有 Unique 类型" },
      ],
    },
    {
      question: "Python 的 tuple[int, str] 对应 TypeScript 的？",
      options: [
        {
          text: "[number, string]",
          correct: true,
          explanation: "TypeScript 元组使用固定长度数组类型",
        },
        { text: "(number, string)", correct: false, explanation: "语法错误，元组用方括号" },
        {
          text: "Tuple<number, string>",
          correct: false,
          explanation: "TypeScript 没有 Tuple 泛型",
        },
        { text: "{0: number, 1: string}", correct: false, explanation: "对象类型，不是元组" },
      ],
    },
    {
      question: "Python 的 None 对应 TypeScript 的？",
      options: [
        {
          text: "null 或 undefined",
          correct: true,
          explanation: "TypeScript 有 null 和 undefined 两种空值",
        },
        { text: "只有 null", correct: false, explanation: "TypeScript 同时有 undefined" },
        { text: "只有 undefined", correct: false, explanation: "TypeScript 同时有 null" },
        { text: "None", correct: false, explanation: "Python 语法，TypeScript 不支持" },
      ],
    },
  ],
  // Foundation: 函数基础
  functionsBasics: [
    {
      question: "Python 的 def func(): 对应 TypeScript 的？",
      options: [
        {
          text: "function func(): void {}",
          correct: true,
          explanation: "TypeScript 函数需要函数体 {}",
        },
        { text: "def func(): void", correct: false, explanation: "def 是 Python 语法" },
        { text: "func(): void", correct: false, explanation: "缺少 function 关键字" },
        { text: "void func() {}", correct: false, explanation: "返回类型在参数列表之后" },
      ],
    },
    {
      question: "Python 的 lambda x: x + 1 对应 TypeScript 的？",
      options: [
        {
          text: "(x) => x + 1",
          correct: true,
          explanation: "箭头函数是 TypeScript 的 lambda 表达式",
        },
        { text: "lambda x: x + 1", correct: false, explanation: "Python 语法" },
        {
          text: "function(x) { return x + 1 }",
          correct: false,
          explanation: "普通函数，不是箭头函数",
        },
        { text: "x => x + 1", correct: false, explanation: "单参数可省略括号，但建议保留" },
      ],
    },
    {
      question: "Python 的 def func(x=10): 对应 TypeScript 的？",
      options: [
        {
          text: "function func(x = 10) {}",
          correct: true,
          explanation: "TypeScript 默认参数语法与 Python 类似",
        },
        {
          text: "function func(x: 10) {}",
          correct: false,
          explanation: "这是类型字面量，不是默认值",
        },
        {
          text: "function func(x?: number = 10) {}",
          correct: false,
          explanation: "可选参数不能有默认值",
        },
        {
          text: "function func(x ?? 10) {}",
          correct: false,
          explanation: "?? 是 nullish coalescing 运算符",
        },
      ],
    },
    {
      question: "Python 的 *args 对应 TypeScript 的？",
      options: [
        {
          text: "...args: number[]",
          correct: true,
          explanation: "TypeScript 使用展开运算符 ... 表示剩余参数",
        },
        { text: "*args: number[]", correct: false, explanation: "Python 语法" },
        { text: "args: ...number", correct: false, explanation: "语法错误，展开符在类型前" },
        { text: "args?: number[]", correct: false, explanation: "可选参数，不是剩余参数" },
      ],
    },
    {
      question: "Python 的 **kwargs 对应 TypeScript 的？",
      options: [
        {
          text: "options?: Record<string, unknown>",
          correct: true,
          explanation: "TypeScript 用对象类型接收关键字参数",
        },
        { text: "**kwargs: object", correct: false, explanation: "Python 语法" },
        {
          text: "...kwargs: object",
          correct: false,
          explanation: "展开语法用于数组/对象，不是参数收集",
        },
        { text: "kwargs: Dict", correct: false, explanation: "TypeScript 没有 Dict 类型" },
      ],
    },
  ],
  // Foundation: 类与对象
  classesObjects: [
    {
      question: "Python 的 class Person: 对应 TypeScript 的？",
      options: [
        { text: "class Person {}", correct: true, explanation: "TypeScript 类定义需要花括号" },
        { text: "class Person:", correct: false, explanation: "Python 语法" },
        { text: "Person class {}", correct: false, explanation: "关键字顺序错误" },
        { text: "def class Person:", correct: false, explanation: "Python 不使用 def 定义类" },
      ],
    },
    {
      question: "Python 的 __init__(self) 对应 TypeScript 的？",
      options: [
        { text: "constructor()", correct: true, explanation: "TypeScript 使用 constructor 关键字" },
        { text: "__init__()", correct: false, explanation: "Python 语法" },
        { text: "init()", correct: false, explanation: "没有 init 关键字" },
        { text: "new()", correct: false, explanation: "没有 new 方法" },
      ],
    },
    {
      question: "Python 的 self.name 对应 TypeScript 的？",
      options: [
        { text: "this.name", correct: true, explanation: "TypeScript 使用 this 引用实例" },
        { text: "self.name", correct: false, explanation: "Python 语法" },
        { text: "name", correct: false, explanation: "需要 this 前缀" },
        { text: "@name", correct: false, explanation: "@ 用于装饰器" },
      ],
    },
    {
      question: "Python 的 class Child(Parent): 对应 TypeScript 的？",
      options: [
        {
          text: "class Child extends Parent {}",
          correct: true,
          explanation: "TypeScript 使用 extends 继承",
        },
        { text: "class Child(Parent) {}", correct: false, explanation: "Python 语法" },
        { text: "class Child : Parent {}", correct: false, explanation: "语法错误" },
        {
          text: "class Child inherits Parent {}",
          correct: false,
          explanation: "没有 inherits 关键字",
        },
      ],
    },
    {
      question: "Python 的 @staticmethod 对应 TypeScript 的？",
      options: [
        { text: "static 关键字", correct: true, explanation: "TypeScript 直接使用 static 关键字" },
        { text: "@staticmethod 装饰器", correct: false, explanation: "Python 语法" },
        { text: "@static", correct: false, explanation: "TypeScript 不使用装饰器定义静态方法" },
        { text: "function static", correct: false, explanation: "语法错误" },
      ],
    },
  ],
  // Migration: 模块
  modules: [
    {
      question: "Python 的 import os 对应 TypeScript 的？",
      options: [
        {
          text: "import * as os from 'os'",
          correct: true,
          explanation: "导入整个模块使用 import * as",
        },
        {
          text: "import os from 'os'",
          correct: false,
          explanation: "这是默认导入，不是命名空间导入",
        },
        { text: "require('os')", correct: false, explanation: "CommonJS 语法，推荐使用 ES 模块" },
        { text: "using os", correct: false, explanation: "TypeScript 没有 using 关键字" },
      ],
    },
    {
      question: "Python 的 from os.path import join 对应 Node.js 的哪种命名导入？",
      options: [
        {
          text: "import { join } from 'node:path'",
          correct: true,
          explanation: "路径拼接函数由 node:path 模块导出；Node.js 的 os 模块不导出 path",
        },
        {
          text: "import { join } from 'node:os'",
          correct: false,
          explanation: "node:os 不导出 join，路径操作属于 node:path",
        },
        { text: "import os.path", correct: false, explanation: "语法错误" },
        { text: "from 'os' import path", correct: false, explanation: "Python 语法顺序" },
      ],
    },
    {
      question: "TypeScript 的 export default 用于？",
      options: [
        { text: "导出模块的默认成员", correct: true, explanation: "每个模块只能有一个默认导出" },
        { text: "导出所有成员", correct: false, explanation: "export * 用于导出所有" },
        { text: "导出常量", correct: false, explanation: "export const 用于命名导出" },
        { text: "导出类型", correct: false, explanation: "export type 用于类型导出" },
      ],
    },
    {
      question: "Python 的 from . import module 对应 TypeScript 的？",
      options: [
        {
          text: "import module from './module'",
          correct: true,
          explanation: "TypeScript 使用 ./ 表示相对路径",
        },
        { text: "import module from '.module'", correct: false, explanation: "路径格式错误" },
        { text: "from './module' import module", correct: false, explanation: "Python 语法顺序" },
        { text: "require('./module')", correct: false, explanation: "CommonJS 语法" },
      ],
    },
    {
      question: "TypeScript 中如何重新导出模块？",
      options: [
        { text: "export * from './module'", correct: true, explanation: "重新导出所有命名成员" },
        { text: "re-export from './module'", correct: false, explanation: "语法错误" },
        { text: "import * from './module'; export *", correct: false, explanation: "语法错误" },
        {
          text: "export all from './module'",
          correct: false,
          explanation: "应该用 export * 而不是 all",
        },
      ],
    },
  ],
  // Migration: 错误处理
  errorHandling: [
    {
      question: "Python 的 try/except 对应 TypeScript 的？",
      options: [
        { text: "try/catch", correct: true, explanation: "TypeScript 使用 catch 捕获异常" },
        { text: "try/except", correct: false, explanation: "Python 语法" },
        { text: "try/error", correct: false, explanation: "语法错误" },
        { text: "catch/throw", correct: false, explanation: "顺序和关键字都错误" },
      ],
    },
    {
      question: "Python 的 raise ValueError() 对应 TypeScript 的？",
      options: [
        {
          text: "throw new Error()",
          correct: true,
          explanation: "TypeScript 使用 throw 抛出 Error 对象",
        },
        { text: "raise new Error()", correct: false, explanation: "Python 使用 raise" },
        {
          text: "throw ValueError()",
          correct: false,
          explanation: "TypeScript 没有 ValueError 类型",
        },
        { text: "error new Error()", correct: false, explanation: "关键字错误" },
      ],
    },
    {
      question:
        "TypeScript 开启 strict 且未覆盖 useUnknownInCatchVariables 时，catch (e) 中 e 的类型是？",
      options: [
        {
          text: "unknown",
          correct: true,
          explanation:
            "strict 默认启用 useUnknownInCatchVariables，需先收窄 unknown 才能访问错误属性",
        },
        { text: "Error", correct: false, explanation: "需要类型断言或类型守卫" },
        { text: "any", correct: false, explanation: "不推荐使用 any，默认是 unknown" },
        { text: "Exception", correct: false, explanation: "TypeScript 没有 Exception 类型" },
      ],
    },
    {
      question: "Python 的 finally 在 TypeScript 中？",
      options: [
        { text: "同样使用 finally", correct: true, explanation: "两种语言的 finally 语法相同" },
        { text: "使用 else", correct: false, explanation: "else 在 TypeScript 中用于条件分支" },
        { text: "使用 cleanup", correct: false, explanation: "没有 cleanup 关键字" },
        { text: "不支持", correct: false, explanation: "TypeScript 支持 finally" },
      ],
    },
    {
      question:
        "对普通对象，仅当自有属性 key 不存在时返回 fallback，并保留 null、undefined、0，应使用？",
      options: [
        {
          text: "Object.hasOwn(obj, 'key') ? obj.key : fallback",
          correct: true,
          explanation:
            "先检查自有属性是否存在，和 Python dict.get 一样保留已存在的空值；?? 会替换 null 和 undefined",
        },
        {
          text: "obj.key || fallback",
          correct: false,
          explanation: "|| 会处理 falsy 值，可能不符合预期",
        },
        { text: "obj.get('key', fallback)", correct: false, explanation: "普通对象没有 get 方法" },
        {
          text: "obj.key ?? fallback",
          correct: false,
          explanation: "?? 会替换已存在的 null 和 undefined，无法区分缺失与空值",
        },
      ],
    },
  ],
  // Migration: 枚举
  // Migration: 生成器与迭代器
  generators: [
    {
      question: "Python 的 def f(): yield x 对应 TypeScript 的哪种写法？",
      options: [
        {
          text: "function* f() { yield x; }",
          correct: true,
          explanation: "function 后面加星号声明生成器函数，调用它得到生成器对象",
        },
        {
          text: "function f() { return x; }",
          correct: false,
          explanation: "这是普通函数，调用时立刻执行并返回一次",
        },
        { text: "yield function f() { x; }", correct: false, explanation: "没有这种语法" },
        {
          text: "def* f() { yield x; }",
          correct: false,
          explanation: "TypeScript 没有 def 关键字",
        },
      ],
    },
    {
      question: "生成器取完所有值之后，再调用 next() 得到什么？",
      options: [
        {
          text: "{ value: undefined, done: true }",
          correct: true,
          explanation: "JavaScript 用 done 表示结束，不抛异常；Python 此时抛出 StopIteration",
        },
        {
          text: "抛出 StopIteration",
          correct: false,
          explanation: "JavaScript 没有 StopIteration",
        },
        {
          text: "{ value: null, done: false }",
          correct: false,
          explanation: "结束时 done 是 true",
        },
        {
          text: "undefined",
          correct: false,
          explanation: "next() 总是返回一个带 value 与 done 的对象",
        },
      ],
    },
    {
      question: "【预测输出】手动驱动生成器：预测以下代码的输出",
      questionType: "prediction",
      codeSnippets: {
        typescript:
          "function* countdown(n: number): Generator<number, void, unknown> {\n  while (n > 0) {\n    yield n;\n    n -= 1;\n  }\n}\n\nconst gen = countdown(2);\nconsole.log(gen.next().value, gen.next().value, gen.next().done);",
      },
      options: [
        {
          expected: "2 1 true",
          text: "2 1 true",
          correct: true,
          explanation: "前两次各取到一个值，第三次生成器已结束，done 为 true",
        },
        {
          expected: "2 1 false",
          text: "2 1 false",
          correct: false,
          explanation: "第三次调用时值已经取完，done 是 true",
        },
        {
          expected: "1 2 true",
          text: "1 2 true",
          correct: false,
          explanation: "countdown 从 2 开始倒数，先产出 2",
        },
        {
          expected: "TypeError",
          text: "抛出 TypeError",
          correct: false,
          explanation: "生成器结束后再调用 next() 不会抛错",
        },
      ],
    },
    {
      question: "【预测输出】生成器带有 return 值时，展开运算符得到什么？",
      questionType: "prediction",
      codeSnippets: {
        typescript:
          'function* withTotal(): Generator<number, string, unknown> {\n  yield 1;\n  yield 2;\n  return "total: 3";\n}\n\nconsole.log([...withTotal()]);',
      },
      options: [
        {
          expected: "[ 1, 2 ]",
          text: "[ 1, 2 ]",
          correct: true,
          explanation:
            "展开与 for...of 只消费 yield 出来的值；return 的值只能从最后一次 next() 的 value 里读取",
        },
        {
          expected: '[ 1, 2, "total: 3" ]',
          text: '[ 1, 2, "total: 3" ]',
          correct: false,
          explanation: "return 值不会成为序列的最后一个元素",
        },
        {
          expected: "total: 3",
          text: "total: 3",
          correct: false,
          explanation: "展开得到的是数组，而不是 return 的值",
        },
        {
          expected: "[ 1, 2, undefined ]",
          text: "[ 1, 2, undefined ]",
          correct: false,
          explanation: "遇到 done: true 就停止，不会多出一个元素",
        },
      ],
    },
    {
      question: "返回类型 Generator<number, string, boolean> 的三个类型参数依次表示？",
      options: [
        {
          text: "yield 产出 number，return 返回 string，next(value) 传入 boolean",
          correct: true,
          explanation:
            "TypeScript 的顺序是「产出、返回、传入」；Python 的 Generator 是「产出、传入、返回」",
        },
        {
          text: "yield 产出 number，send 传入 string，return 返回 boolean",
          correct: false,
          explanation: "这是 Python 的 Generator 注解的顺序",
        },
        {
          text: "参数、返回值、产出值的类型",
          correct: false,
          explanation: "生成器函数的参数类型写在函数签名的括号里，不在这三个类型参数中",
        },
        {
          text: "元素类型、数组长度、索引类型",
          correct: false,
          explanation: "这三个类型参数与数组的长度、索引无关",
        },
      ],
    },
    {
      question: "表达式 const result = yield* inner() 中，result 的值是什么？",
      options: [
        {
          text: "inner 返回的生成器结束时的 return 值",
          correct: true,
          explanation:
            "yield* 把 inner 产出的每个值原样转交，表达式的值是它的返回值，与 Python 的 yield from 一致",
        },
        {
          text: "inner 产出的最后一个值",
          correct: false,
          explanation: "最后一个产出的值同样被转交给外层的消费者",
        },
        {
          text: "一个数组，包含 inner 产出的全部值",
          correct: false,
          explanation: "yield* 不会收集，只是逐个转交",
        },
        {
          text: "undefined",
          correct: false,
          explanation: "只要 inner 有 return 值，表达式就能拿到它",
        },
      ],
    },
    {
      question: "用 for...of 遍历生成器时在循环体里 break，会发生什么？",
      options: [
        {
          text: "调用生成器的 return()，生成器里的 finally 会执行",
          correct: true,
          explanation: "提前退出时 JavaScript 会关闭生成器，所以 finally 是可靠的清理位置",
        },
        {
          text: "生成器保持暂停状态，下次从暂停处继续",
          correct: false,
          explanation: "提前退出会关闭生成器，再次遍历得不到任何值",
        },
        { text: "抛出 StopIteration", correct: false, explanation: "break 不会引发异常" },
        {
          text: "finally 不会执行",
          correct: false,
          explanation: "return() 会让生成器从暂停处继续执行到 finally",
        },
      ],
    },
    {
      question: "【预测输出】同一个生成器遍历两次：预测以下代码的输出",
      questionType: "prediction",
      codeSnippets: {
        typescript:
          "function* oneTwoThree(): Generator<number, void, unknown> {\n  yield 1;\n  yield 2;\n  yield 3;\n}\n\nfunction sum(values: Iterable<number>): number {\n  let total = 0;\n  for (const value of values) {\n    total += value;\n  }\n  return total;\n}\n\nconst numbers = oneTwoThree();\nconsole.log(sum(numbers), sum(numbers));",
      },
      options: [
        {
          expected: "6 0",
          text: "6 0",
          correct: true,
          explanation: "生成器对象只能遍历一次：第一次 sum 把它走完，第二次得到空序列",
        },
        {
          expected: "6 6",
          text: "6 6",
          correct: false,
          explanation: "生成器不会回到开头，第二次遍历是空的",
        },
        {
          expected: "0 6",
          text: "0 6",
          correct: false,
          explanation: "第一次遍历拿到的才是全部三个值",
        },
        {
          expected: "TypeError",
          text: "抛出 TypeError",
          correct: false,
          explanation: "遍历已结束的生成器不会报错，只是没有值",
        },
      ],
    },
    {
      question: "【预测输出】调用了生成器函数却没有迭代：预测以下代码的输出",
      questionType: "prediction",
      codeSnippets: {
        typescript:
          'function* load(id: number): Generator<number, void, unknown> {\n  console.log("loading");\n  yield id;\n}\n\nload(1);\nconsole.log("after call");',
      },
      options: [
        {
          expected: "after call",
          text: "after call",
          correct: true,
          explanation: "调用生成器函数只创建生成器对象，函数体要等到第一次 next() 才执行",
        },
        {
          expected: "loading, then after call",
          text: "先输出 loading，再输出 after call",
          correct: false,
          explanation: "没有迭代生成器，函数体里的 console.log 不会执行",
        },
        {
          expected: "loading",
          text: "只输出 loading",
          correct: false,
          explanation: "load(1) 不会执行函数体",
        },
        {
          expected: "TypeError",
          text: "抛出 TypeError",
          correct: false,
          explanation: "创建生成器对象是完全合法的操作",
        },
      ],
    },
    {
      question: "让一个自定义类的实例能被 for...of 遍历，需要实现哪个方法？",
      options: [
        {
          text: "[Symbol.iterator]()",
          correct: true,
          explanation: "它对应 Python 的 __iter__，返回一个迭代器；用生成器方法实现最省事",
        },
        {
          text: "iterator()",
          correct: false,
          explanation: "方法名必须是 Symbol.iterator 这个符号",
        },
        { text: "__next__()", correct: false, explanation: "这是 Python 的写法" },
        {
          text: "next()",
          correct: false,
          explanation: "next() 是迭代器上的方法；类要先通过 [Symbol.iterator]() 交出迭代器",
        },
      ],
    },
    {
      question: "关于数组方法链与生成器链，下面哪项正确？",
      options: [
        {
          text: "数组方法链是急切的，每一步都遍历完整个数组；生成器链是惰性的，消费时才计算",
          correct: true,
          explanation: "数据可控时用数组方法；序列无穷或只需要前几项时用生成器",
        },
        {
          text: "两者都是惰性的",
          correct: false,
          explanation: "map、filter 会立刻算出中间数组",
        },
        {
          text: "两者都是急切的",
          correct: false,
          explanation: "生成器函数调用后不执行函数体，消费时才逐步计算",
        },
        {
          text: "数组方法链是惰性的，生成器链是急切的",
          correct: false,
          explanation: "说反了",
        },
      ],
    },
    {
      question: "Python 的 async def 里带 yield（用 async for 消费），对应 TypeScript 的哪种写法？",
      options: [
        {
          text: "async function* 里 yield，用 for await...of 消费",
          correct: true,
          explanation:
            "可在 async 函数或支持顶层 await 的模块中用 for await...of 逐项读取，也可调用 next() 获取 Promise",
        },
        {
          text: "function* 里 yield，用 for...of 消费",
          correct: false,
          explanation: "这是同步生成器，取值过程不能 await",
        },
        {
          text: "async function 里 return 一个数组",
          correct: false,
          explanation: "这样必须等全部数据准备好才能返回",
        },
        { text: "function* 里 await", correct: false, explanation: "同步生成器里不能使用 await" },
      ],
    },
  ],
  enums: [
    {
      question: "Python 定义枚举需要导入？",
      options: [
        {
          text: "from enum import Enum",
          correct: true,
          explanation: "Python 枚举需要导入 enum 模块",
        },
        { text: "不需要导入", correct: false, explanation: "Python 枚举不是内置类型" },
        { text: "import Enum", correct: false, explanation: "需要从 enum 模块导入" },
        { text: "from typing import Enum", correct: false, explanation: "Enum 在 enum 模块中" },
      ],
    },
    {
      question: "TypeScript 定义枚举使用？",
      options: [
        {
          text: "enum Status { Active, Inactive }",
          correct: true,
          explanation: "TypeScript 枚举是内置特性",
        },
        { text: "class Status extends Enum", correct: false, explanation: "TypeScript 不需要继承" },
        {
          text: "const Status = { Active: 0, Inactive: 1 }",
          correct: false,
          explanation: "这是对象常量，不是枚举",
        },
        {
          text: "type Status = 'Active' | 'Inactive'",
          correct: false,
          explanation: "这是联合类型，不是枚举",
        },
      ],
    },
    {
      question: "TypeScript 枚举默认值是？",
      options: [
        { text: "从 0 开始的数字", correct: true, explanation: "数字枚举默认从 0 递增" },
        { text: "字符串", correct: false, explanation: "需要显式定义为字符串枚举" },
        { text: "undefined", correct: false, explanation: "枚举成员有默认值" },
        { text: "null", correct: false, explanation: "枚举成员有默认值" },
      ],
    },
    {
      question: "推荐使用 TypeScript 枚举还是联合类型？",
      options: [
        {
          text: "联合类型更轻量，推荐优先使用",
          correct: true,
          explanation: "联合类型编译后更简洁",
        },
        { text: "枚举功能更强，总是推荐使用", correct: false, explanation: "枚举会生成额外代码" },
        { text: "两者完全等价", correct: false, explanation: "编译产物和用法有差异" },
        { text: "取决于个人喜好", correct: false, explanation: "有明确的最佳实践建议" },
      ],
    },
    {
      question: "使用 tsc 且未开启 preserveConstEnums 时，const enum 有什么特点？",
      options: [
        {
          text: "编译时内联，不生成运行时代码",
          correct: true,
          explanation: "const enum 在编译时被替换为实际值",
        },
        { text: "运行时性能更好", correct: false, explanation: "const enum 不生成运行时代码" },
        { text: "可以动态修改", correct: false, explanation: "const enum 是编译时常量" },
        { text: "必须手动指定值", correct: false, explanation: "可以自动分配" },
      ],
    },
  ],
  // Migration: 字符串与正则
  stringsRegex: [
    {
      question: 'Python 的 f"Hello {name}" 对应 TypeScript 的？',
      options: [
        {
          text: "`Hello ${name}`",
          correct: true,
          explanation: "TypeScript 使用模板字面量，用反引号",
        },
        { text: '"Hello " + name', correct: false, explanation: "字符串拼接，不是模板字面量" },
        { text: 'f"Hello {name}"', correct: false, explanation: "Python 语法" },
        { text: '"Hello ${name}"', correct: false, explanation: "需要反引号才能使用插值" },
      ],
    },
    {
      question: "Python 的 len(s) 对应 TypeScript 的？",
      options: [
        { text: "s.length", correct: true, explanation: "TypeScript 字符串有 length 属性" },
        { text: "len(s)", correct: false, explanation: "TypeScript 没有 len 函数" },
        { text: "s.size()", correct: false, explanation: "size 用于 Set/Map" },
        { text: "s.count", correct: false, explanation: "没有 count 属性" },
      ],
    },
    {
      question: "Python 的 s.split(',') 对应 TypeScript 的？",
      options: [
        { text: "s.split(',')", correct: true, explanation: "两者语法相同" },
        { text: "s.split(',').toList()", correct: false, explanation: "split 直接返回数组" },
        { text: "s.explode(',')", correct: false, explanation: "PHP 语法" },
        { text: "split(s, ',')", correct: false, explanation: "TypeScript 字符串方法是成员方法" },
      ],
    },
    {
      question: "Python 的 s.strip() 对应 TypeScript 的？",
      options: [
        { text: "s.trim()", correct: true, explanation: "TypeScript 使用 trim 去除首尾空白" },
        { text: "s.strip()", correct: false, explanation: "Python 方法名" },
        { text: "s.removeWhitespace()", correct: false, explanation: "没有这个方法" },
        { text: "strip(s)", correct: false, explanation: "字符串方法是成员方法" },
      ],
    },
    {
      question: "TypeScript 正则表达式字面量使用什么符号？",
      options: [
        { text: "/pattern/", correct: true, explanation: "JavaScript/TypeScript 使用斜杠定义正则" },
        { text: 'r"pattern"', correct: false, explanation: "Python 原始字符串语法" },
        { text: '"pattern"', correct: false, explanation: "普通字符串，不是正则" },
        { text: "'pattern'", correct: false, explanation: "普通字符串，不是正则" },
      ],
    },
  ],
  // Advanced: 泛型
  generics: [
    {
      question: "Python 的 Generic[T] 对应 TypeScript 的？",
      options: [
        { text: "<T>", correct: true, explanation: "TypeScript 使用尖括号定义泛型参数" },
        { text: "Generic<T>", correct: false, explanation: "Python 语法" },
        { text: "(T)", correct: false, explanation: "语法错误" },
        { text: "[T]", correct: false, explanation: "数组类型语法" },
      ],
    },
    {
      question: "TypeScript 泛型函数定义正确的是？",
      options: [
        {
          text: "function identity<T>(arg: T): T",
          correct: true,
          explanation: "泛型参数放在函数名后",
        },
        { text: "function identity(arg: T): T", correct: false, explanation: "缺少泛型参数声明" },
        {
          text: "function<T> identity(arg: T): T",
          correct: false,
          explanation: "泛型参数位置错误",
        },
        { text: "function identity(arg: <T>): T", correct: false, explanation: "语法错误" },
      ],
    },
    {
      question: "TypeScript 中 T extends U 表示？",
      options: [
        { text: "T 必须是 U 的子类型", correct: true, explanation: "泛型约束限制类型参数范围" },
        { text: "T 继承 U", correct: false, explanation: "这不是类继承语法" },
        { text: "T 等于 U", correct: false, explanation: "extends 表示约束，不是相等" },
        { text: "T 包含 U", correct: false, explanation: "extends 用于类型约束" },
      ],
    },
    {
      question: "TypeScript 的 Array<T> 等价于？",
      options: [
        { text: "T[]", correct: true, explanation: "两种写法等价，T[] 更简洁" },
        { text: "[T]", correct: false, explanation: "这是元组类型" },
        { text: "List<T>", correct: false, explanation: "TypeScript 没有 List 类型" },
        { text: "{T}", correct: false, explanation: "语法错误" },
      ],
    },
    {
      question: "泛型默认值如何设置？T = string",
      options: [
        {
          text: "function func<T = string>()",
          correct: true,
          explanation: "TypeScript 支持泛型默认类型",
        },
        {
          text: "function func<T: string>()",
          correct: false,
          explanation: "冒号用于类型注解，不是默认值",
        },
        { text: "function func<T ? string>()", correct: false, explanation: "语法错误" },
        {
          text: "function func<T | string>()",
          correct: false,
          explanation: "这是联合类型，不是默认值",
        },
      ],
    },
    {
      question: "下面哪个函数的类型参数是多余的，去掉换成联合类型后签名没有任何损失？",
      options: [
        {
          text: "function fmt<T extends string | number>(value: T): string",
          correct: true,
          explanation:
            "T 只在参数位置出现一次，返回值是 string，用不到实参的类型；写成 value: string | number 完全等价",
        },
        {
          text: "function first<T>(items: T[]): T",
          correct: false,
          explanation: "返回类型就是 T，实参的类型必须被带到输出，类型参数不可省",
        },
        {
          text: "function pick<T, K extends keyof T>(obj: T, key: K): T[K]",
          correct: false,
          explanation: "返回类型 T[K] 依赖两个类型参数，类型参数不可省",
        },
        {
          text: "function wrap<T>(value: T): { value: T }",
          correct: false,
          explanation: "返回值里 value 属性的类型是 T，类型参数不可省",
        },
      ],
    },
    {
      question: "类型擦除之后，下面哪段代码仍能通过编译？",
      options: [
        {
          text: "function make<T>(): T { return new T(); }",
          correct: false,
          explanation: "T 只是类型，编译后不存在，不能当作构造函数来实例化",
        },
        {
          text: "function is<T>(value: unknown): boolean { return value instanceof T; }",
          correct: false,
          explanation: "instanceof 需要右值，而 T 不是值；会报“T only refers to a type”",
        },
        {
          text: "function is<T>(value: unknown, ctor: new () => T): boolean { return value instanceof ctor; }",
          correct: true,
          explanation: "构造函数作为普通参数（值）传进来，运行时才有东西可供 instanceof 判断",
        },
        {
          text: "function name<T>(): string { return typeof T; }",
          correct: false,
          explanation: "typeof 也需要值；类型参数在运行时不存在",
        },
      ],
    },
    {
      question:
        '对于 function get<T, K extends keyof T>(obj: T, key: K): T[K]，调用 get({ id: 1, name: "Ada" }, "name") 的返回类型是？',
      options: [
        {
          text: "string",
          correct: true,
          explanation: 'K 推断为字面量类型 "name"，T[K] 随之解析为 name 属性的类型 string',
        },
        {
          text: "T[K]",
          correct: false,
          explanation: "T[K] 是类型层面的表达式，调用时会被解析成具体类型，不会原样留在结果里",
        },
        {
          text: "string | number",
          correct: false,
          explanation: '只有键本身是联合类型（如 "id" | "name"）时，T[K] 才会是联合',
        },
        {
          text: "unknown",
          correct: false,
          explanation: "有 K extends keyof T 的约束，返回类型是精确的属性类型，不需要 unknown 兜底",
        },
      ],
    },
    {
      question:
        "已知 class Dog extends Animal，变量 dogs 的类型是 Dog[]。对于 const animals: Animal[] = dogs，下面哪项正确？",
      options: [
        {
          text: "编译通过；但往 animals 里 push(new Animal()) 会污染 dogs，之后调用 dogs[i].bark() 可能在运行时崩溃",
          correct: true,
          explanation:
            "数组按协变处理，Dog[] 可以赋给 Animal[]；这是 TypeScript 有意保留的不安全点",
        },
        {
          text: "编译报错：数组是不变的，Dog[] 不能赋给 Animal[]",
          correct: false,
          explanation: "这是 Python 的规则（list 不变）；TypeScript 的数组是协变的，赋值合法",
        },
        {
          text: "编译通过且完全安全，编译器会跟踪每个元素的真实类型",
          correct: false,
          explanation: "类型检查只看静态类型，不会跟踪数组里单个元素的真实类型",
        },
        {
          text: "只有关闭 strict 才能编译通过",
          correct: false,
          explanation: "数组协变与 strict 无关，strict 模式下同样合法；改用 readonly Dog[] 才安全",
        },
      ],
    },
    {
      question: 'Python 的 TypeVar("T", covariant=True) 在 TypeScript 里的对应写法是？',
      options: [
        {
          text: "没有对应的声明语法：TypeScript 按成员结构自动推导可变性",
          correct: true,
          explanation:
            "TypeScript 不要求（也不提供）带强制力的可变性声明；是否允许赋值由成员的结构决定",
        },
        {
          text: "interface Box<out T>——与 Python 的声明完全等价",
          correct: false,
          explanation:
            "in / out 标注只是给编译器的提示，不改变检查规则，也不会像 Python 检查器那样拒绝不安全的用法",
        },
        {
          text: "type Box<covariant T> = ...",
          correct: false,
          explanation: "没有 covariant 关键字；可变性标注用的是 out / in",
        },
        {
          text: "function feed<T extends covariant Animal>()",
          correct: false,
          explanation: "extends 后面只能是类型约束，不能写可变性修饰",
        },
      ],
    },
  ],
  // Advanced: 类型守卫
  typeGuards: [
    {
      question: "【预测输出】预测以下 TypeScript 代码的输出",
      questionType: "prediction",
      codeSnippets: {
        typescript:
          'function show(value: unknown): string {\n  if (typeof value === "object") {\n    return "object";\n  }\n  return typeof value === "string" ? value.toUpperCase() : "other";\n}\n\nconsole.log(show(null), show("ts"));',
      },
      options: [
        {
          expected: "object TS",
          text: "object TS",
          correct: true,
          explanation:
            'typeof null 的结果是 "object"（JavaScript 早期实现留下的行为），所以 null 进了第一个分支。判断对象时要补上 value !== null',
        },
        {
          expected: "other TS",
          text: "other TS",
          correct: false,
          explanation:
            '这是按 Python 的直觉（None 有独立的 NoneType）得到的结果；JavaScript 里 typeof null 恰恰是 "object"',
        },
        {
          expected: "null TS",
          text: "null TS",
          correct: false,
          explanation: 'typeof 不会返回 "null"，空值会被归到 "object"',
        },
        {
          expected: "TypeError",
          text: "运行时抛出 TypeError",
          correct: false,
          explanation:
            "两个分支都没有读取 null 的属性，不会抛错；出错的是判断本身，它把 null 当成了对象",
        },
      ],
    },
    {
      question: "【预测输出】判断列表是否有元素：Python 与 TypeScript 代码分别输出什么？",
      questionType: "prediction",
      codeSnippets: {
        python: 'items = []\nprint("有元素" if items else "空")',
        typescript: 'const items: number[] = [];\nconsole.log(items ? "有元素" : "空");',
      },
      options: [
        {
          expected: "Python: 空; TypeScript: 有元素",
          text: "Python: 空; TypeScript: 有元素",
          correct: true,
          explanation:
            "Python 把空容器当假值；JavaScript 的假值只有 false、0、空字符串、null、undefined、NaN，空数组是真值",
        },
        {
          expected: "Python: 空；TypeScript: 空",
          text: "Python: 空；TypeScript: 空",
          correct: false,
          explanation: "照搬 Python 的直觉会得到这个答案，但 [] 在 JavaScript 里是真值",
        },
        {
          expected: "Python: 有元素；TypeScript: 有元素",
          text: "Python: 有元素；TypeScript: 有元素",
          correct: false,
          explanation: "Python 的空列表是假值，输出的是「空」",
        },
        {
          expected: "都会抛出 TypeError",
          text: "两边都抛出 TypeError",
          correct: false,
          explanation: "空数组是合法的值，两段代码都能正常运行",
        },
      ],
    },
    {
      question:
        "isString 的返回类型写成 boolean 时，upper 函数里的 value.toUpperCase() 为什么报错？",
      codeSnippets: {
        typescript:
          'function isString(value: unknown): boolean {\n  return typeof value === "string";\n}\n\nfunction upper(value: unknown): string {\n  if (isString(value)) {\n    return value.toUpperCase();\n  }\n  return "";\n}',
      },
      options: [
        {
          text: "boolean 只表达真假，没有把「value 是 string」这个信息带回来；返回类型要写成 value is string",
          correct: true,
          explanation:
            "类型谓词告诉编译器：函数返回 true 时，实参可以当成 string。函数体一个字都不用改",
        },
        {
          text: "value 的类型是 unknown，无论怎么判断都不能调用它的方法",
          correct: false,
          explanation:
            "经过编译器认得的判断（typeof、instanceof、类型谓词等）之后，unknown 会被收窄成具体类型",
        },
        {
          text: "函数体只有一行 return，编译器要求守卫函数至少包含一个 if",
          correct: false,
          explanation: "编译器不看函数体，只看签名",
        },
        {
          text: "问题出在函数体用了 typeof，换成 instanceof 就能通过编译",
          correct: false,
          explanation: "问题在返回类型，不在函数体；instanceof 也不能用来判断字符串这样的原始值",
        },
      ],
    },
    {
      question: "关于类型谓词 function isNumber(value: unknown): value is number，下面哪项正确？",
      options: [
        {
          text: '编译器只检查签名、不核对函数体：函数体写成 typeof value === "string" 也照样编译通过',
          correct: true,
          explanation:
            "谓词是一份「相信我」的声明。写反的谓词比没有谓词更危险，所以谓词要保持简短、便于人工核对",
        },
        {
          text: "编译器会分析函数体，发现与声明不符就报错",
          correct: false,
          explanation: "编译器不核对函数体；运行时的判断结果不会自动进入类型系统",
        },
        {
          text: "调用谓词时，运行时会执行一次由编译器生成的类型检查",
          correct: false,
          explanation: "类型在编译后擦除，运行时执行的只是函数体里写的代码",
        },
        {
          text: "谓词只在 strict 模式下生效，关闭 strict 后退化为 boolean",
          correct: false,
          explanation: "谓词与 strict 无关，任何模式下都按签名收窄",
        },
      ],
    },
    {
      question: "断言函数 assertIsString(value: unknown): asserts value is string 的特点是？",
      options: [
        {
          text: "不成立时抛错；调用之后的代码里 value 被收窄为 string，调用处不需要写 if",
          correct: true,
          explanation: "断言函数表达「不成立就是程序错误」，适合拦截不该出现的输入",
        },
        {
          text: "返回 boolean，必须配合 if 使用，两个分支各做处理",
          correct: false,
          explanation: "这是类型谓词（x is T）的用法",
        },
        {
          text: "与类型断言 value as string 完全等价，都不做运行时检查",
          correct: false,
          explanation: "as 什么也不检查；断言函数的函数体是真实的运行时检查，不成立会抛错",
        },
        {
          text: "只能接收类类型的参数，不能用于 string 这样的原始类型",
          correct: false,
          explanation: "参数类型是 unknown，任何值都可以传入",
        },
      ],
    },
    {
      question: "default 分支里 const exhaustive: never = status 这一行的作用是？",
      codeSnippets: {
        typescript:
          'function label(status: "idle" | "loading" | "done"): string {\n  switch (status) {\n    case "idle":\n      return "未开始";\n    case "loading":\n      return "加载中";\n    case "done":\n      return "已完成";\n    default: {\n      const exhaustive: never = status;\n      return exhaustive;\n    }\n  }\n}',
      },
      options: [
        {
          text: "所有成员都被处理时 status 在 default 里是 never，赋值成立；将来新增成员却漏写 case 时，这个赋值会编译报错",
          correct: true,
          explanation:
            "这叫穷尽检查。Python 里对应的是 mypy 配合 assert_never；TypeScript 把这件事交给了编译器本身",
        },
        {
          text: "把 status 转换成 never 类型，在运行时清空这个变量",
          correct: false,
          explanation: "never 只是类型，运行时不存在，也不会改动任何值",
        },
        {
          text: "告诉编译器跳过 default 分支的检查，相当于 any",
          correct: false,
          explanation: "恰恰相反：never 不接受任何值，漏掉成员时赋值立刻报错",
        },
        {
          text: "default 分支现在执行不到，属于死代码，可以删掉",
          correct: false,
          explanation: "删掉之后，新增成员却漏写 case 时不再有人报错；这个分支就是留给那种情况用的",
        },
      ],
    },
    {
      question: "这段代码里，哪一行会报编译错误？",
      codeSnippets: {
        typescript:
          'function demo(): void {\n  const fixed: string | undefined = "ts";\n  let later: string | undefined = "ts";\n  if (fixed && later) {\n    [1].forEach(() => {\n      console.log(fixed.length); // (1)\n      console.log(later.length); // (2)\n    });\n    later = undefined; // (3)\n  }\n}',
      },
      options: [
        {
          text: "(2)：later 在闭包创建之后被重新赋值，闭包里的收窄随之作废",
          correct: true,
          explanation:
            "TypeScript 5.4 起，let 变量只要在闭包创建之后没有再被赋值，闭包里就保留收窄；一旦之后再赋值，就回到声明的类型 string | undefined",
        },
        {
          text: "(1)：回调里的收窄一律丢失，fixed 也不例外",
          correct: false,
          explanation: "const 变量不可能被重新赋值，收窄在回调里保留",
        },
        {
          text: "(3)：不能把 undefined 赋给 string | undefined 类型的变量",
          correct: false,
          explanation: "声明的类型本来就包含 undefined，这一行没有问题",
        },
        {
          text: "都能通过编译：两个变量在 if 里都被收窄成 string",
          correct: false,
          explanation: "fixed 没问题，later 因为之后的重新赋值而失去收窄",
        },
      ],
    },
    {
      question: "回调里读取 settings.timeout 报错「possibly undefined」。下面哪种改法能通过编译？",
      codeSnippets: {
        typescript:
          "const settings = { timeout: 500 as number | undefined };\n\nfunction demo(): void {\n  if (settings.timeout !== undefined) {\n    [1].forEach(() => console.log(settings.timeout.toFixed(0)));\n  }\n}",
      },
      options: [
        {
          text: "判断之后先把值取到 const 局部变量：const timeout = settings.timeout; 回调里改用 timeout",
          correct: true,
          explanation:
            "属性的收窄不会带进回调（属性随时可能被别的代码改写），const 局部变量则会保留",
        },
        {
          text: "把 settings 的声明从 const 改成 let",
          correct: false,
          explanation: "settings 本来就是 const，问题出在被收窄的是它的属性，不是变量本身",
        },
        {
          text: "把箭头函数改成 function 关键字定义的回调",
          correct: false,
          explanation: "编译器对两种写法的回调一视同仁",
        },
        {
          text: "把判断改成 if (settings.timeout)",
          correct: false,
          explanation: "真值收窄同样是对属性的收窄，照样不会带进回调",
        },
      ],
    },
    {
      question:
        "Money 类的实例经过 JSON.stringify 再 JSON.parse 之后，想让代码可靠地认出「这是 Money」，应该怎么做？",
      options: [
        {
          text: "改用可辨识联合（带 kind 这类标签字段），或者用检查字段的类型谓词",
          correct: true,
          explanation:
            "序列化之后原型链丢失，instanceof Money 的结果是 false；标签字段随数据一起序列化，到哪里都认得出",
        },
        {
          text: "继续用 restored instanceof Money，结果仍然是 true",
          correct: false,
          explanation: "JSON.parse 得到的是普通对象，原型链上没有 Money",
        },
        {
          text: "先写 restored as Money，再判断 instanceof",
          correct: false,
          explanation: "as 只影响编译期的类型，运行时什么也不做",
        },
        {
          text: '用 typeof restored === "Money"',
          correct: false,
          explanation: 'typeof 只返回 "object"、"string" 等固定的几种字符串，不会返回类名',
        },
      ],
    },
    {
      question: "这段代码的结果是？",
      codeSnippets: {
        typescript:
          "interface Settings {\n  timeout: number | undefined;\n}\n\nfunction reset(settings: Settings): void {\n  settings.timeout = undefined;\n}\n\nfunction demo(settings: Settings): void {\n  if (settings.timeout !== undefined) {\n    reset(settings);\n    console.log(settings.timeout.toFixed(0));\n  }\n}\n\ndemo({ timeout: 500 });",
      },
      options: [
        {
          text: "编译通过，运行时抛出 TypeError",
          correct: true,
          explanation:
            "属性的收窄不会被函数调用打断：编译器不知道 reset 改了 timeout，仍然认为它是 number。收窄是编译期的推断，运行时没有任何东西被锁住",
        },
        {
          text: "编译报错：调用 reset 之后 settings.timeout 的收窄失效",
          correct: false,
          explanation: "编译器不会因为一次函数调用就丢弃属性的收窄，这正是不安全的地方",
        },
        {
          text: "编译通过，输出 500",
          correct: false,
          explanation: "reset 把 timeout 改成了 undefined，在 undefined 上调用 toFixed 会抛错",
        },
        {
          text: "编译通过，输出 undefined",
          correct: false,
          explanation: "undefined.toFixed(0) 不是输出，而是抛出 TypeError",
        },
      ],
    },
    {
      question: 'Python 的 hasattr(animal, "bark") 与 TypeScript 的 "bark" in pet 相比，哪项正确？',
      options: [
        {
          text: '"bark" in pet 成立后联合类型被收窄；hasattr 之后 mypy 不收窄变量，只是把属性访问当成 Any 放行',
          correct: true,
          explanation:
            "hasattr 之后参数个数传错了 mypy 也不报错；想要「检查器也认」的写法，用 isinstance 或 Protocol",
        },
        {
          text: "两者都会让检查器把变量收窄成具体类型",
          correct: false,
          explanation: "mypy 不会根据 hasattr 收窄；变量仍是声明时的类型",
        },
        {
          text: '"bark" in pet 只是运行时检查，不参与类型收窄',
          correct: false,
          explanation: "TypeScript 的 in 是编译器认得的判断，成立即收窄",
        },
        {
          text: "hasattr 之后 mypy 会把变量收窄成任意可能的子类",
          correct: false,
          explanation: "mypy 不会猜测是哪个子类，变量类型保持不变",
        },
      ],
    },
    {
      question:
        "Python 的 TypeGuard（3.10）与 TypeIs（3.13）的区别，对应 TypeScript 里的哪种情况？",
      options: [
        {
          text: "TypeGuard 只收窄 True 分支；TypeIs 还会在 False 分支排除该类型，行为与 TypeScript 的类型谓词一致",
          correct: true,
          explanation:
            "类型谓词 x is T 同样是 True 分支收窄、False 分支从联合类型里排除 T。三者也都不核对函数体",
        },
        {
          text: "TypeGuard 与 TypeIs 完全等价，只是引入的版本不同",
          correct: false,
          explanation: "False 分支的处理不同：TypeGuard 不排除，TypeIs 排除",
        },
        {
          text: "TypeGuard 对应 TypeScript 的断言函数 asserts",
          correct: false,
          explanation: "TypeGuard 返回布尔值、不抛错，更接近类型谓词；断言函数不成立时会抛出异常",
        },
        {
          text: "TypeIs 在运行时执行真实的类型检查，类型谓词只是编译期标记",
          correct: false,
          explanation: "三者都只是签名上的声明，运行时执行的都是函数体里写的代码",
        },
      ],
    },
  ],
  // Advanced: 工具类型
  utilityTypes: [
    {
      question: "Partial<T> 的作用是？",
      options: [
        { text: "将 T 的所有属性变为可选", correct: true, explanation: "Partial 表示部分属性" },
        { text: "将 T 的所有属性变为必选", correct: false, explanation: "Required<T> 做相反操作" },
        { text: "删除 T 的所有属性", correct: false, explanation: "不会删除属性" },
        { text: "复制 T 的所有属性", correct: false, explanation: "不是复制操作" },
      ],
    },
    {
      question: "Pick<T, K> 的作用是？",
      options: [
        { text: "从 T 中选取指定属性 K", correct: true, explanation: "Pick<User, 'name' | 'age'>" },
        { text: "从 T 中排除指定属性 K", correct: false, explanation: "Omit<T, K> 用于排除" },
        { text: "合并 T 和 K", correct: false, explanation: "合并使用 & 或 Object.assign" },
        { text: "替换 T 中的属性 K", correct: false, explanation: "不是替换操作" },
      ],
    },
    {
      question: "Omit<T, K> 与 Pick 的关系？",
      options: [
        { text: "Omit 是 Pick 的反向操作", correct: true, explanation: "Omit 排除，Pick 选取" },
        { text: "两者功能相同", correct: false, explanation: "功能相反" },
        { text: "Omit 是 Pick 的别名", correct: false, explanation: "不是别名" },
        { text: "两者无关联", correct: false, explanation: "有明确的反向关系" },
      ],
    },
    {
      question: "Record<K, V> 的作用是？",
      options: [
        {
          text: "创建键为 K 类型、值为 V 类型的对象类型",
          correct: true,
          explanation: "Record<string, number>",
        },
        { text: "记录类型信息", correct: false, explanation: "不是记录操作" },
        { text: "创建数组类型", correct: false, explanation: "数组使用 T[] 或 Array<T>" },
        { text: "创建元组类型", correct: false, explanation: "元组使用 [T, U]" },
      ],
    },
    {
      question: "ReturnType<T> 用于获取？",
      options: [
        { text: "函数 T 的返回值类型", correct: true, explanation: "ReturnType<typeof fn>" },
        { text: "函数 T 的参数类型", correct: false, explanation: "Parameters<T> 获取参数类型" },
        { text: "类型 T 的所有属性", correct: false, explanation: "keyof T 获取属性键" },
        { text: "函数 T 的函数名", correct: false, explanation: "不是获取函数名" },
      ],
    },
  ],
  // Advanced: 类型编程
  typeProgramming: [
    {
      question: "对于 interface User { id: number; name: string }，keyof User 的结果是？",
      options: [
        {
          text: '"id" | "name"',
          correct: true,
          explanation: "keyof 取出对象类型的所有键，组成字符串字面量的联合类型",
        },
        {
          text: '("id" | "name")[]',
          correct: false,
          explanation: "keyof 的结果是联合类型，不是数组",
        },
        {
          text: "number | string",
          correct: false,
          explanation: "这是值类型的联合，对应的是 User[keyof User]；keyof 取的是键",
        },
        {
          text: "string",
          correct: false,
          explanation: "键名是字面量类型，不会被拓宽成 string",
        },
      ],
    },
    {
      question: 'const obj = { theme: "dark" } 没有 as const，(typeof obj)["theme"] 的类型是？',
      options: [
        {
          text: "string",
          correct: true,
          explanation:
            '对象字面量的值会被拓宽："dark" 变成 string。加上 as const 才能保留字面量类型 "dark"',
        },
        { text: '"dark"', correct: false, explanation: "没有 as const 时字面量会被拓宽成 string" },
        {
          text: "unknown",
          correct: false,
          explanation: "typeof 总能取到精确的结构，只是值类型被拓宽了，不会是 unknown",
        },
        {
          text: "undefined",
          correct: false,
          explanation: "属性存在且有值，不会是 undefined",
        },
      ],
    },
    {
      question: "映射类型 { [K in keyof T]?: T[K] } 等价于哪个内置工具类型？",
      options: [
        {
          text: "Partial<T>",
          correct: true,
          explanation: "给每个属性加 ?，也就是全部变为可选，正是 Partial 的定义",
        },
        {
          text: "Required<T>",
          correct: false,
          explanation: "Required 的写法是 { [K in keyof T]-?: T[K] }，-? 是去掉可选",
        },
        {
          text: "Readonly<T>",
          correct: false,
          explanation: "Readonly 的写法是 { readonly [K in keyof T]: T[K] }",
        },
        {
          text: "Pick<T, K>",
          correct: false,
          explanation: "Pick 是 { [P in K]: T[P] }，挑出部分键，不改变可选性",
        },
      ],
    },
    {
      question: 'type R<T> = T extends string ? "s" : "n"，那么 R<string | number> 的结果是？',
      options: [
        {
          text: '"s" | "n"',
          correct: true,
          explanation:
            'T 是裸类型参数，联合类型会被拆开逐个代入：string 得到 "s"，number 得到 "n"，再合并',
        },
        {
          text: '"n"',
          correct: false,
          explanation:
            '把联合当整体判断（string | number 不能赋给 string）才会得到 "n"，但裸 T 会分布',
        },
        {
          text: '"s"',
          correct: false,
          explanation: "number 不满足 extends string，不会全部得到 s",
        },
        {
          text: "never",
          correct: false,
          explanation: "只有空联合 never 被分布时才会得到 never；这里有成员可以代入",
        },
      ],
    },
    {
      question: "想让联合类型作为整体参与条件判断、不被逐个成员分布，应该怎么写？",
      options: [
        {
          text: "[T] extends [string] ? A : B",
          correct: true,
          explanation: "把 T 包进元组，条件左侧就不再是裸的类型参数，分布被阻止",
        },
        {
          text: "T extends [string] ? A : B",
          correct: false,
          explanation: "这改变了判断内容，T 仍然是裸的",
        },
        {
          text: "T extends string ? A : never",
          correct: false,
          explanation: "结果分支写成 never 不影响是否分布",
        },
        {
          text: "keyof T extends string ? A : B",
          correct: false,
          explanation: "判断对象变成了 keyof T，语义完全不同",
        },
      ],
    },
    {
      question: "type IsNever<T> = T extends never ? true : false，IsNever<never> 的结果是？",
      options: [
        {
          text: "never",
          correct: true,
          explanation:
            "never 是空联合，分布时没有成员可代入，整个表达式的结果就是 never，两个分支都走不到",
        },
        {
          text: "true",
          correct: false,
          explanation: "写成 [T] extends [never] 才能得到 true；裸写法不会进入 true 分支",
        },
        { text: "false", correct: false, explanation: "两个分支都走不到，结果不是 false" },
        { text: "编译报错", correct: false, explanation: "写法是合法的，只是结果不如预期" },
      ],
    },
    {
      question: "映射类型 { [K in keyof T as T[K] extends string ? K : never]: T[K] } 的作用是？",
      options: [
        {
          text: "只保留值类型为 string 的键",
          correct: true,
          explanation: "不满足条件的键被映射成 never，映射成 never 的键会被丢弃",
        },
        {
          text: "只保留键名本身是 string 类型的键",
          correct: false,
          explanation: "判断的是值类型 T[K]，不是键；排除非字符串键用的是 keyof T & string",
        },
        {
          text: "把所有属性的值都变成 string",
          correct: false,
          explanation: "值类型 T[K] 原样保留，没有发生转换",
        },
        {
          text: "删除所有值类型为 string 的键",
          correct: false,
          explanation: "条件写反了；删除的写法是 T[K] extends string ? never : K",
        },
      ],
    },
    {
      question: "下面四行都与模板字面量类型有关，哪一行能通过编译？",
      options: [
        {
          text: 'type Handler = `on${Capitalize<"click">}`',
          correct: true,
          explanation:
            '占位符里是字符串字面量联合，Capitalize 是内置的大小写工具，结果为 "onClick"',
        },
        {
          text: "type List = `${string[]}`",
          correct: false,
          explanation:
            "占位符只能是 string、number、bigint、boolean、null、undefined，数组类型不行",
        },
        {
          text: 'type Upper = UPPERCASE<"abc">',
          correct: false,
          explanation:
            "内置类型叫 Uppercase，大小写必须一致；UPPERCASE 是运行时函数 String.prototype.toUpperCase 的联想",
        },
        {
          text: 'type Len = `${"abc"}`.length',
          correct: false,
          explanation: "模板字面量类型是类型，不能像值那样取属性；需要长度得用递归类型去数",
        },
      ],
    },
    {
      question: "关于 infer，下面哪项说法是正确的？",
      options: [
        {
          text: "只能出现在条件类型的 extends 右侧",
          correct: true,
          explanation: "infer 用来标出「要取出的位置」，写在别的位置会报错",
        },
        {
          text: "可以出现在任意类型表达式中，用来声明新的类型变量",
          correct: false,
          explanation: "声明类型变量用的是类型参数 <T>；infer 只在条件类型的 extends 右侧有意义",
        },
        {
          text: "只能用在映射类型的键位置",
          correct: false,
          explanation: "映射类型用的是 in 与 as，不是 infer",
        },
        {
          text: "只能出现在函数的参数位置",
          correct: false,
          explanation: "参数、返回值、数组元素、Promise 内部都可以，位置很灵活",
        },
      ],
    },
    {
      question: "模板字面量类型适合用来做什么？",
      options: [
        {
          text: "约束编译期已知的字符串字面量联合，例如事件名、CSS 属性名、API 路径",
          correct: true,
          explanation: "它只在类型层面做字面量的拼接与解析，取值范围必须是编译期已知的",
        },
        {
          text: "校验运行时用户输入的任意字符串",
          correct: false,
          explanation: "运行时输入的类型只是 string，类型运算猜不出内容；校验要靠类型守卫或校验库",
        },
        {
          text: "在运行时拼接字符串",
          correct: false,
          explanation: "类型在编译后被擦除，运行时拼字符串用模板字符串",
        },
        {
          text: "把字符串自动转换成 number 类型的值",
          correct: false,
          explanation: "类型运算只影响类型，不会转换运行时的值",
        },
      ],
    },
  ],
  // Advanced: 声明与配置
  declarationsConfig: [
    {
      question: "tsconfig.json 的作用是？",
      options: [
        {
          text: "配置 TypeScript 编译选项",
          correct: true,
          explanation: "指定编译选项、文件包含等",
        },
        { text: "配置 Node.js 运行时", correct: false, explanation: "Node.js 使用 package.json" },
        { text: "配置包管理器", correct: false, explanation: "npm/yarn 使用 package.json" },
        { text: "配置测试框架", correct: false, explanation: "测试框架有自己的配置文件" },
      ],
    },
    {
      question: "interface 和 type 的主要区别？",
      options: [
        {
          text: "interface 支持同名声明合并，type 别名不能同名重声明",
          correct: true,
          explanation:
            "对象形状的 type 别名同样可以被类 implements；声明合并是 interface 的一项区别",
        },
        { text: "type 功能更强大", correct: false, explanation: "各有优劣" },
        { text: "没有区别", correct: false, explanation: "有语义和功能差异" },
        {
          text: "interface 不能定义对象",
          correct: false,
          explanation: "interface 主要用于定义对象类型",
        },
      ],
    },
    {
      question: ".d.ts 文件的作用是？",
      options: [
        {
          text: "声明类型信息，无运行时代码",
          correct: true,
          explanation: "用于为 JS 库提供类型定义",
        },
        { text: "包含 TypeScript 源码", correct: false, explanation: ".ts 文件包含源码" },
        { text: "编译后的 JavaScript", correct: false, explanation: ".js 是编译产物" },
        { text: "配置文件", correct: false, explanation: "配置使用 .json 文件" },
      ],
    },
    {
      question: "strict 模式开启后？",
      options: [
        {
          text: "启用所有严格类型检查选项",
          correct: true,
          explanation: "包括 strictNullChecks, noImplicitAny 等",
        },
        { text: "代码运行更快", correct: false, explanation: "strict 是编译时选项" },
        { text: "禁用类型检查", correct: false, explanation: "相反，启用更严格的检查" },
        { text: "只检查 null 和 undefined", correct: false, explanation: "包含更多检查" },
      ],
    },
    {
      question: "declaration 选项的作用是？",
      options: [
        { text: "生成 .d.ts 声明文件", correct: true, explanation: "用于发布库时提供类型定义" },
        { text: "声明全局变量", correct: false, explanation: "与全局变量无关" },
        { text: "声明模块", correct: false, explanation: "与模块声明无关" },
        { text: "启用严格模式", correct: false, explanation: "strict 启用严格模式" },
      ],
    },
  ],
  // Advanced: 装饰器
  decorators: [
    {
      question: "TypeScript 5+ 中，experimentalDecorators: true 选择的是哪种装饰器模式？",
      options: [
        {
          text: "旧版实验性装饰器模式",
          correct: true,
          explanation:
            "TypeScript 5+ 默认支持新版装饰器；experimentalDecorators 启用旧版语义，两种模式的签名和元数据支持不同",
        },
        {
          text: "新版装饰器模式",
          correct: false,
          explanation: "新版模式不需要启用 experimentalDecorators",
        },
        { text: "禁用所有装饰器", correct: false, explanation: "该选项用于启用旧版模式" },
        { text: "仅启用类装饰器", correct: false, explanation: "旧版模式也支持成员和参数装饰器" },
      ],
    },
    {
      question: "Python 的 @dataclass 对应 TypeScript 需要？",
      options: [
        {
          text: "第三方库或自定义装饰器",
          correct: true,
          explanation: "TypeScript 没有内置 dataclass",
        },
        { text: "内置装饰器", correct: false, explanation: "没有内置 dataclass 装饰器" },
        { text: "不支持", correct: false, explanation: "可以通过装饰器实现" },
        { text: "使用 class 关键字替代", correct: false, explanation: "普通类没有 dataclass 功能" },
      ],
    },
    {
      question: "启用 experimentalDecorators 的旧版 TypeScript 装饰器可以应用于？",
      options: [
        { text: "类、方法、属性、参数", correct: true, explanation: "支持多种装饰器类型" },
        { text: "只有类", correct: false, explanation: "不仅限于类" },
        { text: "只有方法", correct: false, explanation: "支持多种" },
        { text: "只有属性", correct: false, explanation: "支持多种" },
      ],
    },
    {
      question: "旧版 TypeScript 方法装饰器接收的参数不包括？",
      options: [
        { text: "函数返回值", correct: true, explanation: "装饰器接收 target, key, descriptor" },
        { text: "目标对象", correct: false, explanation: "第一个参数是目标对象" },
        { text: "属性名", correct: false, explanation: "第二个参数是属性名" },
        { text: "属性描述符", correct: false, explanation: "第三个参数是描述符" },
      ],
    },
    {
      question: "Python 函数装饰器与旧版 TypeScript 方法装饰器的典型实现区别是？",
      options: [
        {
          text: "Python 装饰器是函数包装，TS 装饰器修改描述符",
          correct: true,
          explanation: "实现机制不同",
        },
        { text: "功能完全相同", correct: false, explanation: "实现和应用方式不同" },
        { text: "Python 功能更强", correct: false, explanation: "各有特点" },
        { text: "TypeScript 功能更强", correct: false, explanation: "各有特点" },
      ],
    },
  ],
  // Advanced: 设计模式
  designPatterns: [
    {
      question: "Python 单例模式使用 __new__，TypeScript 推荐使用？",
      options: [
        {
          text: "私有构造函数 + 静态实例",
          correct: true,
          explanation: "TypeScript 类的单例实现方式",
        },
        { text: "__new__ 方法", correct: false, explanation: "Python 语法" },
        { text: "全局变量", correct: false, explanation: "不推荐使用全局变量" },
        { text: "module 模式", correct: false, explanation: "模块级单例是另一种方式" },
      ],
    },
    {
      question: "工厂模式在 TypeScript 中的优势？",
      options: [
        { text: "类型安全的对象创建", correct: true, explanation: "利用泛型实现类型推断" },
        { text: "运行更快", correct: false, explanation: "设计模式与性能无关" },
        { text: "代码更短", correct: false, explanation: "可能增加代码量" },
        { text: "不需要接口", correct: false, explanation: "接口是工厂模式的重要组成部分" },
      ],
    },
    {
      question: "观察者模式在 TypeScript 中常用什么实现？",
      options: [
        { text: "EventEmitter 或 RxJS Subject", correct: true, explanation: "事件或响应式编程库" },
        { text: "内置 Observer 类", correct: false, explanation: "TypeScript 没有内置 Observer" },
        { text: "只有回调函数", correct: false, explanation: "回调是基础，但有更好的抽象" },
        { text: "Promise", correct: false, explanation: "Promise 用于一次性异步操作" },
      ],
    },
    {
      question: "依赖注入在 TypeScript 中常用的库是？",
      options: [
        { text: "Inversify 或 tsyringe", correct: true, explanation: "TypeScript DI 框架" },
        { text: "内置 DI", correct: false, explanation: "TypeScript 没有内置 DI" },
        { text: "unittest.mock", correct: false, explanation: "Python 测试库" },
        { text: "pytest fixtures", correct: false, explanation: "Python 测试框架功能" },
      ],
    },
    {
      question: "策略模式在 TypeScript 中如何实现类型安全？",
      options: [
        {
          text: "使用接口定义策略类型",
          correct: true,
          explanation: "interface Strategy { execute(): void }",
        },
        { text: "使用 any 类型", correct: false, explanation: "不推荐使用 any" },
        { text: "不需要类型", correct: false, explanation: "TypeScript 的优势是类型安全" },
        { text: "使用函数重载", correct: false, explanation: "重载用于函数签名，不是策略模式" },
      ],
    },
  ],
  // Advanced: 日期时间
  datetime: [
    {
      question: "Python 的 datetime.now() 对应 TypeScript 的？",
      options: [
        { text: "new Date()", correct: true, explanation: "Date 对象获取当前时间" },
        { text: "Date.now()", correct: false, explanation: "Date.now() 返回时间戳数字" },
        { text: "datetime.now()", correct: false, explanation: "Python 语法" },
        { text: "currentTime()", correct: false, explanation: "没有这个内置函数" },
      ],
    },
    {
      question: "TypeScript Date 对象的月份范围是？",
      options: [
        { text: "0-11", correct: true, explanation: "JavaScript Date 月份从 0 开始" },
        { text: "1-12", correct: false, explanation: "这是 Python datetime 的范围" },
        { text: "0-12", correct: false, explanation: "超出范围" },
        { text: "取决于时区", correct: false, explanation: "与时区无关" },
      ],
    },
    {
      question: "推荐在 TypeScript 中使用的日期库是？",
      options: [
        { text: "date-fns 或 dayjs", correct: true, explanation: "现代、轻量、类型友好" },
        { text: "moment.js", correct: false, explanation: "Moment.js 已进入维护模式" },
        {
          text: "原生 Date 就够了",
          correct: false,
          explanation: "原生 Date API 不友好，推荐使用库",
        },
        { text: "datetime", correct: false, explanation: "Python 模块" },
      ],
    },
    {
      question: "Python 的 datetime.strftime('%Y-%m-%d') 对应 date-fns 的？",
      options: [
        {
          text: "format(date, 'yyyy-MM-dd')",
          correct: true,
          explanation: "date-fns 使用不同的格式字符串",
        },
        { text: "format(date, '%Y-%m-%d')", correct: false, explanation: "date-fns 不使用 % 格式" },
        { text: "date.toString()", correct: false, explanation: "toString 格式不可控" },
        { text: "strftime(date, '%Y-%m-%d')", correct: false, explanation: "Python 函数名" },
      ],
    },
    {
      question: "TypeScript 中处理时区推荐使用？",
      options: [
        { text: "Luxon 或 date-fns-tz", correct: true, explanation: "时区处理需要专门的库" },
        { text: "原生 Date", correct: false, explanation: "原生 Date 时区支持有限" },
        { text: "不需要处理", correct: false, explanation: "国际化应用必须处理时区" },
        { text: "手动计算偏移", correct: false, explanation: "容易出错，推荐使用库" },
      ],
    },
  ],
  // Advanced: Node.js 基础
  nodejsBasics: [
    {
      question: "Python 的 os.path.join 对应 Node.js 的？",
      options: [
        { text: "path.join()", correct: true, explanation: "Node.js path 模块处理路径" },
        { text: "fs.join()", correct: false, explanation: "fs 模块处理文件系统操作" },
        { text: "os.join()", correct: false, explanation: "Node.js 没有 os.join" },
        { text: "join()", correct: false, explanation: "需要导入 path 模块" },
      ],
    },
    {
      question: "Python 的 open() 读取文件对应 Node.js 的？",
      options: [
        {
          text: "fs.readFile() 或 fs.readFileSync()",
          correct: true,
          explanation: "Node.js 区分同步和异步",
        },
        { text: "open()", correct: false, explanation: "Node.js 没有 open 函数" },
        { text: "file.read()", correct: false, explanation: "不是标准 API" },
        { text: "read()", correct: false, explanation: "需要 fs 模块前缀" },
      ],
    },
    {
      question: "Node.js 中推荐使用同步还是异步文件操作？",
      options: [
        {
          text: "异步，避免阻塞事件循环",
          correct: true,
          explanation: "Node.js 单线程，异步更高效",
        },
        { text: "同步，代码更简单", correct: false, explanation: "同步会阻塞整个进程" },
        { text: "都可以", correct: false, explanation: "有明确的最佳实践" },
        { text: "取决于文件大小", correct: false, explanation: "异步总是更好的选择" },
      ],
    },
    {
      question: "Python 的 pathlib.Path 对应 Node.js 的？",
      options: [
        {
          text: "path 模块，但功能较简单",
          correct: true,
          explanation: "Node.js path 模块是纯函数",
        },
        { text: "完全相同", correct: false, explanation: "pathlib 是面向对象的" },
        { text: "fs 模块", correct: false, explanation: "fs 是文件系统操作" },
        { text: "Node.js 没有对应", correct: false, explanation: "path 模块提供类似功能" },
      ],
    },
    {
      question:
        "Python 用 Path(__file__).resolve().parent 获取脚本目录，Node.js CommonJS 中对应什么？",
      options: [
        {
          text: "__dirname",
          correct: true,
          explanation:
            "__dirname 是 CommonJS 模块目录；Python 没有内置 __dirname，ESM 需使用 import.meta 或 fileURLToPath",
        },
        { text: "os.cwd()", correct: false, explanation: "Python 是 os.getcwd()" },
        { text: "process.cwd()", correct: false, explanation: "process.cwd() 是当前工作目录" },
        { text: "path.dirname()", correct: false, explanation: "path.dirname 需要参数" },
      ],
    },
  ],
};

/** 取某个测验的题目；quizId 不存在时返回空数组，由调用方降级处理 */
export function questionsFor(quizId: string): QuizQuestion[] {
  return QUIZZES[quizId] ?? [];
}

/** 全部测验 id，按字母序 */
export function quizIds(): string[] {
  return Object.keys(QUIZZES).sort();
}
