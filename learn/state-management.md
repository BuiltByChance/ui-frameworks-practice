# 状态管理从「清空后有两处数字对不上」学起

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/04-state/README.md)　·　[独立练习](../practice/04-state/README.md#try-f0305)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[前端框架与库](ui-frameworks.md)　·　[JavaScript](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/javascript.md)

选票页上有一行数量，页面顶部还有一句「已选几张」。假设同事写了下面的程序。先用纸推一遍，再把代码保存为 `two.mjs`，在那个目录执行 `node two.mjs`。这是一段普通 JavaScript，装好 Node.js 就能运行。先用终端的两列输出代替两处页面文字。

```js
let row = 0;
let header = 0;

function add() {
  row = row + 1;
  header = header + 1;
}

add();
row = 0;
console.log(row, header);
```

第一行和第二行各开一格独立的记忆。调用 add 后两格都是 1。最后只对 row 写入 0，输出 `0 1`。人知道这两个名字本应指同一个购买数量，JavaScript 并不知道。每增加一个修改入口，都有可能漏掉某一格。

**状态**是程序必须记住、会影响接下来行为的信息。**管理状态**包括确定谁保存它、谁可以修改、谁根据它显示内容、修改后怎样让读者看到新值。可以由一个组件负责，也可以交给多个界面共用的一处存储。那处存储常称为 store。

## 先决定哪些真的需要记

假设购买上限 2，票价 30 元。每次点按钮只能加一、减一或清空。

| 信息 | 需要另外保存吗 | 理由 |
| --- | --- | --- |
| 已选数量 count | 需要 | 依赖此前的操作 |
| 单价、上限 | 本例固定为配置 | 用户点加号不会改变票价 |
| 显示金额 | 不需要 | 当前数量乘单价就能得到 |
| 还能否继续加 | 不需要 | 比较数量和上限即可 |
| 申请是否正在处理 | 接入后台后可能需要 | 同样的数量，既可能已确认也可能还在等待 |

能从当前信息算出的结果叫派生值。漏掉等待状态会让程序无法区别「尚未提交」和「已点过，正在等」。多存一份金额则多了同步的责任。

## 再做一个小到能读懂的 store

在同一目录新建 `own.mjs`，运行 `node own.mjs`。给自己三个工具。read 取值，change 提出变化，watch 登记想在变化时运行的函数。

```js
function createCart() {
  let count = 0;
  const listeners = new Set();

  function read() {
    return count;
  }

  function change(step) {
    const next = Math.max(0, Math.min(2, count + step));
    if (next === count) return;
    count = next;
    for (const notify of listeners) notify(count);
  }

  function watch(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return { read, change, watch };
}

const cart = createCart();
const stop = cart.watch(n => console.log('页头', n, '合计', n * 30));
console.log('初始', cart.read());
cart.change(1);
cart.change(1);
cart.change(1);
stop();
cart.change(-1);
console.log('最后', cart.read());
```

先找到中间的 `return { read, change, watch }`。它将三个函数作为同名属性放在对象里交出去。`cart.change(1)` 就能找到 change 并把 1 交给参数 step。count 在 createCart 里面声明，外面拿不到那个局部名字。三个函数还能记住创建它们时所在的那一份 count，这种关系叫**闭包**。再调一次 createCart 就会有一辆独立的车。

`new Set()` 创建一个集合。watch 收到函数 fn，把它加入集合。这叫订阅。返回的 `() => listeners.delete(fn)` 是另一个函数，等将来调用它时才从集合移除 fn。我们把它命名为 stop。这里 stop 后的小括号是关键，单独写 stop 并不会执行。

change 先计算下一步。以 2 加 1 为例，里面的 min 先从 2 和 3 里取 2，外面的 max 再从 0 和 2 里取 2。若计算结果与当前值相同，`return;` 提前结束。本例选择只在值变了时通知。`for … of` 每次取集合里的一个函数，`notify(count)` 把最新数字交给它。

```text
初始 0
页头 1 合计 30
页头 2 合计 60
最后 1
```

第三次加一已经碰到上限。随后 stop 移除了打印函数，减一仍把数字改成 1。取消订阅只表示这位读者不再接收消息。

## 什么时候留在组件里

某个输入框是否展开，只有它自己关心，放在组件里即可。父组件下面两行要共同受「最多两张」约束，可以把数量放在它们共同的父组件，数据分别向下传，点击请求向上传。多页共享、变化入口很多或需要统一追踪时，再考虑独立 store。刷新后要恢复，还要设计保存和读取，内存中的 store 会随页面重新启动而重建。

后面四篇用同一条操作序列检查 Redux、MobX、Vuex 和 Zustand。别假设每个库通知的条件都等于我们这里的 `next === count`。分别观察「发出动作」「值改变」「收到通知」三件事。

<details>
<summary>迁移题　两位读者各自借书，为什么两次调用同一个 cart.change 会互相影响？</summary>

两次调用用的是同一个对象，内部只有一份 count。写 `const a = createCart(); const b = createCart();`，再执行 `a.change(1)`。此时 `a.read()` 为 1，`b.read()` 为 0。想要共享的界面拿同一个实例，想隔离的数据要按对应范围创建实例。

</details>

[状态结构如何避免重复](https://react.dev/learn/choosing-the-state-structure)　·　[JavaScript 闭包](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)

## 换个情况，自己判断

购物车的两行各有 1 件，价钱分别 30 和 15。清空后行都没了，总价仍为 45。哪种改动能减少这类遗漏？

- **A**　增加第三份总价副本交给角标单独保存
- **B**　保留行数据，每次从当前行计算总价
- **C**　只在页面第一次显示时计算一次总价

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 在总价完全由行决定时，移除重复保存的一份总价，就少了一处必须同步的状态。

**如果你选了 A**　每多一个独立副本，都要新增一条更新路径，清空时更容易遗漏。

**如果你选了 C**　行数据会继续变化，第一次的计算结果没理由自动跟着变。

</details>

---

**继续动手**　[同一个订阅测试，四种状态管理方案](../practice/04-state/README.md)　·　[独立完成一道变式](../practice/04-state/README.md#try-f0305)

**原始资料**　[react.dev](https://react.dev/learn/sharing-state-between-components)

[← Angular](angular.md)　·　[专题目录](README.md)　·　[Redux →](redux.md)
