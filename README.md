# 前端框架、状态与多语言实战笔记

从一张 30 元的票开始。先让普通按钮能计数，再看各框架如何保存这份数量并更新合计。

**第一次学**　[从保存文件、运行命令开始](learn/basics/README.md)　·　[看懂术语和符号](learn/basics/symbols.md)　·　[逐步看](learn/walk.md)　·　[第 1 篇　前端框架与库究竟替我们做了哪些事](learn/ui-frameworks.md)　·　[全部 16 篇讲解](learn/README.md)

**短路线**　[用一份数量更新三处显示](learn/README.md)　票价和限购数量各改一次，让数量、总价、按钮状态始终一致。

给图书购物车定下同一份验收条件。上限不能突破、金额不能滞后、重置必须还原、切换语言不能改变数据。先选一门框架完整实现，再对照另外两个版本，最后抽出共享状态并接入组件库。

**准备**　Node.js 24、npm 和桌面浏览器。前 3 章、5 和 6 章在各自目录执行安装和开发命令。第 4 章无需浏览器。第 7 章是单独隔离的 Vue 2 历史项目。不要把全部依赖放在同一个目录安装。

[下载源码与笔记 ZIP](https://github.com/BuiltByChance/ui-frameworks-practice/archive/refs/heads/main.zip)　·　[首次运行指南](https://github.com/BuiltByChance/web-protocols-review/blob/main/GETTING_STARTED.md)　·　[按词查找](practice/index.md)　·　[闭卷自测](practice/quiz.md)　·　[离线阅读](https://github.com/BuiltByChance/ui-frameworks-practice/raw/refs/heads/main/workshop.html)　·　[18 个专题总目录](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)

**7 章 · 16 个条目 · 16 道分项练习与对应解法 · 1 道改错挑战 · 1 项综合验收**

## 按技术从头看

先看讲解中的例子，做篇末情境题，对照三种说法的理由。再合上答案自己改一个条件，到配套实作对照源码。

**01　用 React 写出可重置、有库存上限的购物车**

[前端框架与库](learn/ui-frameworks.md)　·　[React](learn/react.md)

**02　用 Vue 3 单文件组件维护同一份清单**

[Vue.js](learn/vue.md)

**03　用 Angular 的信号与模板控制流重建购物车**

[Angular](learn/angular.md)

**04　同一个订阅测试，四种状态管理方案**

[状态管理](learn/state-management.md)　·　[Redux](learn/redux.md)　·　[MobX](learn/mobx.md)　·　[Vuex](learn/vuex.md)　·　[Zustand](learn/zustand.md)

**05　切换语言时保留数量与币种**

[前端国际化](learn/internationalization.md)　·　[i18next](learn/i18next.md)　·　[react-intl](learn/react-intl.md)

**06　用两套组件库实现同一个防重复提交按钮**

[前端组件库](learn/ui-components.md)　·　[Ant Design](learn/ant-design.md)　·　[Material-UI](learn/mui.md)

**07　在 Vue 2 旧项目中维护 Element UI**

[Element UI](learn/element-ui.md)

## 第一次动手

从仓库下载 ZIP 并解压。准备 Node.js 24 与 npm，进入 [practice/04-state](practice/04-state/README.md)。

`npm install --ignore-scripts`，再执行 `npm test`

**通过条件**　四份实现都给出 0 → 1 → 2 → 1，退订后不再记录。

## 改错挑战

**[减掉一本以后，包邮提示还停留在上次](practice/challenge/README.md)**　把库存、数量和金额的关系写成无副作用的状态转换，接回任一框架的购物车。

在 `practice/challenge` 中先运行检查，观察失败再改代码。初始版本故意保留问题。Node.js 24。已验证初始实现触发失败，参考实现通过同一套 4 项检查。

## 用不同框架实现同一组购物车交互并验证状态变化

各章以对应的章节文件夹为工作目录。先预测结果，再运行示例。完成章末的改写任务后，用下方综合练习检验自己能否脱离原代码。

| 章节 | 完成时能验证什么 | 验证范围 |
| --- | --- | --- |
| [01　用 React 写出可重置、有库存上限的购物车](practice/01-react/README.md) | 能拆出一行商品组件，让两个兄弟组件共享总价，连续点击也不会超卖或出现负数。 | 实测 |
| [02　用 Vue 3 单文件组件维护同一份清单](practice/02-vue/README.md) | 能从 createApp 装配父子组件，用 props、emit、ref 和 computed 建立单向的交互路径。 | 实测 |
| [03　用 Angular 的信号与模板控制流重建购物车](practice/03-angular/README.md) | 独立注册根组件，使用 signal、computed、属性绑定和事件绑定，能解释一次按钮点击为何改变合计。 | 实测 |
| [04　同一个订阅测试，四种状态管理方案](practice/04-state/README.md) | 在不依赖 UI 的情况下创建状态、更新数量、计算派生值、订阅变化并释放监听。 | 实测 |
| [05　切换语言时保留数量与币种](practice/05-locales/README.md) | 能为两种语言组织资源、处理复数和金额，让显示规则变化而订单数值保持稳定。 | 实测 |
| [06　用两套组件库实现同一个防重复提交按钮](practice/06-components/README.md) | 通过统一状态驱动不同的组件 API，配置主题，检查键盘、禁用态与等待反馈。 | 实测 |
| [07　在 Vue 2 旧项目中维护 Element UI](practice/07-element/README.md) | 定位 Element UI 的加载顺序和双向绑定，修复异步提交读到新数量的问题。 | 实测 |

## 独立验收

在任选一种框架的版本里做「满 30 元包邮」。不允许新增可独立写入的免运费开关。只保留行状态，购物车顶部显示中文或英文的差额提示。

| 动作 | 总价 | 应出现的提示 |
| --- | --- | --- |
| 初始 | 12 元 | 还差 18 元 |
| 手册加一本 | 24 元 | 还差 6 元 |
| 练习册加一本 | 29 元 | 还差 1 元 |
| 再加一本 | 34 元 | 已包邮 |
| 手册减一本 | 22 元 | 还差 8 元 |

<details>
<summary>核对设计</summary>

从整数分计算 `Math.max(0,3000-total)`。React 可在渲染时直接计算，Vue 使用 computed，Angular 使用依赖 total 的 computed。将差额数字传给翻译消息，切换语言只换展示。用第 4 章的选择器思路复查每个入口。再补总价恰为 3000 分的边界测试，不能等到大于门槛才免运费。

</details>

## 怎样核对

每章开头注明实际验证的环境和边界。章内可展开概念回顾和原始资料。示例使用练习数据，真实系统还需根据版本、权限、容量与部署环境核对。

**离线复习**　解压后打开 `workshop.html`，点「入门 → 动手改代码」试运行简单的网页。可以在代码旁查语法、选择情境题答案并查看理由、在本机记录进度。首次装依赖和查阅外部资料可能需要网络。

## 接着练

[06　样式、动效与数据可视化](https://github.com/BuiltByChance/css-dataviz-practice)　·　[07　页面渲染、发布与跨端开发](https://github.com/BuiltByChance/rendering-platforms-practice)

[跨专题总目录](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)　·　[双窗口综合项目](https://github.com/BuiltByChance/web-protocols-review/blob/main/practice/project/README.md)
