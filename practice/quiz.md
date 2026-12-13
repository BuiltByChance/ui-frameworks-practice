# 前端框架、状态与多语言 · 自测

[回到专题首页](../README.md)　·　[按词找练习](index.md)

先回答，再展开核对。能解释原理后，回到对应小节，改动一个输入或条件，预测并检查结果。

[改错挑战 · 减掉一本以后，包邮提示还停留在上次](challenge/README.md)

<a id="quiz-01"></a>

## [01　用 React 写出可重置、有库存上限的购物车](01-react/README.md)

**1**　只比较组件模板的长短，会漏掉哪些选型条件？

<details>
<summary>展开核对</summary>

**[前端框架与库（UI Frameworks & Libraries）](01-react/README.md#learn-f0301)**　组件把界面拆成可组合的单元。库可聚焦视图更新，框架还可能为依赖注入、表单与路由等问题提供统一约定。

一个商品卡片组件接收价格和名称，点击时向父组件报告商品编号。列表页面复用它来显示多条记录。

评估选型时还需看团队要自行集成哪些能力、组件的复用范围和升级成本。

[用具体任务验证](01-react/README.md#try-f0301)

</details>

**2**　一次重新渲染是否意味着页面上每个 DOM 节点都会被替换？

<details>
<summary>展开核对</summary>

**[React](01-react/README.md#learn-f0302)**　React 用组件根据输入和状态计算界面。状态更新可以触发重新渲染，提交阶段才把必要的差异反映到 DOM。

购物车数量增加后，父组件和子组件可能重新执行，但如果标题内容未变，原来的标题节点可继续复用。

渲染可能发生多次。把付款请求放进渲染函数会让请求次数脱离用户的点击次数。

[用具体任务验证](01-react/README.md#try-f0302)

</details>

<a id="quiz-02"></a>

## [02　用 Vue 3 单文件组件维护同一份清单](02-vue/README.md)

**3**　数据已经改变，为什么立即测量到的元素宽度仍可能是旧值？

<details>
<summary>展开核对</summary>

**[Vue.js（Vue）](02-vue/README.md#learn-f0303)**　Vue 用响应式数据配合模板描述视图。组件渲染时会追踪读取的响应式值，值变化后框架安排更新相关视图。

在脚本里定义 `const count = ref(1)`，执行 `count.value++`，直接在模板中使用的顶层 `count` 会显示 2。

多次修改会批量更新 DOM。若要读取更新后的元素尺寸，可在修改后等待 `nextTick()`。

[用具体任务验证](02-vue/README.md#try-f0303)

</details>

<a id="quiz-03"></a>

## [03　用 Angular 的信号与模板控制流重建购物车](03-angular/README.md)

**4**　要把总价从 30 改成 45，应该写入哪个信号？

<details>
<summary>展开核对</summary>

**[Angular](03-angular/README.md#learn-f0304)**　Angular 将界面组织为组件。信号用函数调用读取当前值，`computed` 会追踪计算过程中实际读取的信号，按需计算派生值。

设 `qty = signal(2)`，用 `computed(() => qty() * 15)` 计算总价。执行 `qty.set(3)` 后再读取总价会得到 45。

计算信号只读，应更新源信号。分支变化还可能改变下一次要追踪的依赖。

[用具体任务验证](03-angular/README.md#try-f0304)

</details>

<a id="quiz-04"></a>

## [04　同一个订阅测试，四种状态管理方案](04-state/README.md)

**5**　删除商品后角标偶尔不变，如何从数据结构上避免这种问题？

<details>
<summary>展开核对</summary>

**[状态管理（State Management）](04-state/README.md#learn-f0305)**　状态管理决定谁持有原始数据、谁可以修改、变化后如何通知使用者。共享数据可上移到最近的公共父组件。

列表和角标都读取同一份购物车明细，件数由明细求和。删除商品时只改明细，两处显示随之变化。

把能计算出的总数再存一份，容易漏掉某条更新路径。仅组件自己用的状态通常可以留在本地。

[用具体任务验证](04-state/README.md#try-f0305)

</details>

**6**　为什么只给 reducer 提供相同的旧状态和事件就应该得到相同的结果？

<details>
<summary>展开核对</summary>

**[Redux](04-state/README.md#learn-f0306)**　Redux 用 action 描述发生的事件，store 把旧状态和 action 交给 reducer 算出新状态，视图通过选择器读取数据。

点击加入购物车后派发包含商品编号的事件，reducer 更新数量，角标选择器再从商品明细求和。

reducer 应保持纯粹。请求服务器或读写外部存储等副作用应放在中间件等合适位置。

[用具体任务验证](04-state/README.md#try-f0306)

</details>

**7**　为什么把属性读数提前到 autorun 外面后界面就不再更新？

<details>
<summary>展开核对</summary>

**[MobX](04-state/README.md#learn-f0307)**　MobX 让数据可观察，在受追踪的函数同步执行时记录实际读取的属性。属性发生变化后，相应计算或观察者会重新运行。

在 `autorun` 内部读取 `cart.total` 会建立关联。如果在外面先复制成一个数字，内部只读该数字，就没有这个关联。

在定时器回调中才访问属性，也可能错过当前追踪过程。排查时要找出属性究竟在哪里被读取。

[用具体任务验证](04-state/README.md#try-f0307)

</details>

**8**　库存请求应放在 action 还是 mutation 里？为什么？

<details>
<summary>展开核对</summary>

**[Vuex](04-state/README.md#learn-f0308)**　Vuex 为 Vue 应用集中管理共享状态，用 getter 提取派生值，通过提交 mutation 改变状态，action 可以组织异步流程。

用 action 请求库存，成功后提交同步 mutation 写入结果，多个页面就能读到一致的可售数量。

维护旧项目时仍需理解 Vuex。官方建议新项目优先考虑 Pinia，迁移前要评估已有模块和插件。

[用具体任务验证](04-state/README.md#try-f0308)

</details>

**9**　只想显示商品件数，为什么优先选择一个数字而非整个 store？

<details>
<summary>展开核对</summary>

**[Zustand](04-state/README.md#learn-f0309)**　Zustand 用 store 保存数据和更新方法。React 组件通过选择器订阅需要的状态片段，更新时按所选结果的变化决定是否重新渲染。

角标只选取 `state.count`，修改商店里的主题色时，选中的数量没变，就不会因此触发角标更新。

订阅整个 store 会扩大更新范围。每次都新建一个结果对象也会改变引用，需要留意比较方式。

[用具体任务验证](04-state/README.md#try-f0309)

</details>

<a id="quiz-05"></a>

## [05　切换语言时保留数量与币种](05-locales/README.md)

**10**　切换界面语言后，为什么订单排序和总价应该保持一致？

<details>
<summary>展开核对</summary>

**[前端国际化（i18n）](05-locales/README.md#learn-f0310)**　国际化把界面语言、地区习惯和业务数据分开。除了翻译文本，日期、货币、数字分组及复数形式也要根据区域处理。

同一个数值 `1234.5` 经 `Intl.NumberFormat` 格式化，在美国英语中可显示为 `1,234.5`，在德语中为 `1.234,5`。

格式化后的字符串适合展示。计算和排序应保留原始数值，避免按某种地区的分隔符误读。

[用具体任务验证](05-locales/README.md#try-f0310)

</details>

**11**　为什么资源里已经有复数文案，传入名为 quantity 的参数却没有选中它？

<details>
<summary>展开核对</summary>

**[i18next](05-locales/README.md#learn-f0311)**　i18next 用翻译键查找语言资源，并依据语言规则选择复数分支。传入的数量参数需要命名为 `count`。

在英语资源中准备 `item_one` 和 `item_other`。调用 `t('item', { count: 2 })` 时会选中后者。

不同语言的复数类别数量不同。自行判断数量是否大于 1 难以覆盖所有语言规则。

[用具体任务验证](05-locales/README.md#try-f0311)

</details>

**12**　一条含用户名和数量的消息，为什么适合整句翻译后再插入变量？

<details>
<summary>展开核对</summary>

**[react-intl（React Intl）](05-locales/README.md#learn-f0312)**　React Intl 属于 FormatJS，借助 `IntlProvider` 传递语言环境和消息表，组件再根据消息标识和变量格式化内容。

用 `FormattedMessage` 显示包含商品名和数量的整句提示，用 `FormattedNumber` 按选定币种显示金额。

不同语言的词序可能相反。把一句话拆成几个固定顺序的片段，会限制译者调整语序。

[用具体任务验证](05-locales/README.md#try-f0312)

</details>

<a id="quiz-06"></a>

## [06　用两套组件库实现同一个防重复提交按钮](06-components/README.md)

**13**　挑选表单组件库时，哪些问题必须通过交互原型才能看清？

<details>
<summary>展开核对</summary>

**[前端组件库（UI Component Library）](06-components/README.md#learn-f0411)**　组件库将视觉规则与行为封装成有输入、事件和组合方式的组件。选型时要核对技术框架、交互需求、可访问性和主题能力。

试做一个含必填校验、禁用、键盘操作和提交失败提示的表单，比单看组件截图更能检验适配程度。

引入组件库后，业务规则、服务端验证和复杂场景的可用性仍要由应用负责。

[用具体任务验证](06-components/README.md#try-f0411)

</details>

**14**　编辑已有用户时，为什么异步数据回来后只改输入框默认值可能无效？

<details>
<summary>展开核对</summary>

**[Ant Design（antd）](06-components/README.md#learn-f0412)**　Ant Design 的 React 表单组件用字段名连接控件和表单状态，并通过规则描述字段校验。表单实例可用于读取或更新字段。

给 `Form.Item` 指定 `name="email"` 和必填规则，提交空值时可在字段附近显示提示。

命名字段由表单接管值。初始化可用 `initialValues`，异步取得数据后可用 `setFieldsValue` 更新。

[用具体任务验证](06-components/README.md#try-f0412)

</details>

**15**　改了调色板，为什么只有部分按钮变色？

<details>
<summary>展开核对</summary>

**[Material-UI（现称 Material UI，MUI）](06-components/README.md#learn-f0413)**　Material UI 是面向 React 的组件库。通过 `createTheme` 配置调色板、字体和组件默认规则，再由 `ThemeProvider` 向子树提供主题。

给管理区配置不同的主色，使用主题主色的按钮会随之变化，页面其他区域仍可使用另一套主题。

直接写死颜色的自定义样式可能绕开主题。排查时先确认组件位于哪个提供者下，再检查颜色来源。

[用具体任务验证](06-components/README.md#try-f0413)

</details>

<a id="quiz-07"></a>

## [07　在 Vue 2 旧项目中维护 Element UI](07-element/README.md)

**16**　看到 Vue 2 项目导入 element-ui，为什么不能照抄 Element Plus 的示例？

<details>
<summary>展开核对</summary>

**[Element UI](07-element/README.md#learn-f0414)**　Element UI 是面向 Vue 2 的组件库，常用于已有管理后台。使用 Vue 3 时可评估同一生态中的 Element Plus。

维护历史表格页面，先核对 `vue` 与 `element-ui` 的依赖版本，再按对应文档检查列定义、插槽和分页事件。

迁移到 Vue 3 涉及组件包、注册方式和接口兼容性。应选包含表单验证与弹窗的页面做回归验证。

[用具体任务验证](07-element/README.md#try-f0414)

</details>
