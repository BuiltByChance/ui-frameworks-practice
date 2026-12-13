# React 怎样把一次点击变成下一张画面

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-react/README.md)　·　[独立练习](../practice/01-react/README.md#try-f0302)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)

[先猜结果，再一步步核对](walk.md#walk-render)

**需要时回看**　[HTML](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/html.md)　·　[JavaScript](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/javascript.md)　·　[DOM](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/dom.md)

假设你在做订票页面。第一次写程序，可以先把下面的表当成一道算术题来读。看到英文名字时，先用中文给它标注意思。n 是数量，price 是单价，limit 是上限。先从发生一次点击开始。

一张订票页上，用户能看到三个地方的数字或提示。

```text
已选 1 张       [ 再选一张 ]
合计 30 元
还有 1 张可选
```

点一次按钮后，数量应变成 2，合计变成 60，提示变成「已选满」，按钮也要禁用。先回答一个问题。**程序究竟需要记住几个随点击变化的数字？**

一个。票价和上限固定，只要记住用户选了几张，其他信息都能算出来。

| 记住的数量 | 数量文字 | 合计怎样算 | 剩余怎样算 | 按钮禁用吗 |
| ---: | --- | --- | --- | --- |
| 0 | 已选 0 张 | 30 × 0 = 0 | 2 − 0 = 2 | 否 |
| 1 | 已选 1 张 | 30 × 1 = 30 | 2 − 1 = 1 | 否 |
| 2 | 已选 2 张 | 30 × 2 = 60 | 2 − 2 = 0 | 是 |

假如你能把表格的任意一行写成一段函数，就已经能开始学 React 了。React 是一个 JavaScript 界面库。你写函数，说明**给定这些数据，页面这一块应该长什么样**。React 在需要时调用函数，把结果落实到浏览器页面上。

## 先不用 React，亲自处理一次更新

把下段内容保存为 `plain.html`，双击打开。初始数量是 1。补上最后一行缺少的动作，让数量和金额一直对应。

```html
<!doctype html>
<meta charset="utf-8">
<button id="more">再选一张</button>
<p id="qty">已选 1 张</p>
<p id="money">合计 30 元</p>
<script>
  let n = 1;
  const more = document.querySelector('#more');
  more.addEventListener('click', () => {
    n = n + 1;
    document.querySelector('#qty').textContent = '已选 ' + n + ' 张';
    more.disabled = n >= 2;
    // 还漏掉了什么？
  });
</script>
```

`let n = 1` 为当前数量取了一个名字。`document.querySelector` 按选择器找到页面上的元素。`addEventListener` 登记了一段在点击时才运行的代码。点击后变量确实变成 2，浏览器却仍显示 30 元。浏览器并不知道页面里这句中文和变量 n 有关系。

把下面一行写到注释处，刷新后重试。

```js
document.querySelector('#money').textContent = '合计 ' + (30 * n) + ' 元';
```

这里的 `*` 做乘法，圆括号让我们先算出 30 乘数量。两个加号把前面的「合计 」、数字和最后的「 元」拼成一句话。`#money` 中的井号是按 id 找元素的写法。`textContent` 就是这块元素里的文字。保存文件并刷新，第一次点击应从 30 元变成 60 元。

这就能工作。如果又加一个「减一张」、一个「重置」、一个从服务器恢复选择的入口，就得确保它们都更新同样的地方。一个自然的改法是把「按照 n 更新所有显示」单独写成一个函数，每次改完 n 都调用。React 沿着这个思路多做两件事。它帮我们保管每个组件实例的记忆，也负责协调何时重新计算和修改哪些页面节点。

## 先写静态画面，看懂 JSX

在本仓库 `practice/01-react` 的**练习副本**里工作。保留原目录以便对照。用 Node.js 24，在副本目录运行 `npm install` 和 `npm run dev`。打开终端显示的本机地址，通常是 `http://127.0.0.1:8351/`。将副本的 `main.jsx` 换成以下全部内容。

```jsx
import React from 'react';
import { createRoot } from 'react-dom/client';

function Ticket({ price }) {
  const n = 1;
  return (
    <section>
      <p>已选 {n} 张</p>
      <p>合计 {price * n} 元</p>
      <button>再选一张</button>
    </section>
  );
}

const host = document.querySelector('#app');
createRoot(host).render(<Ticket price={30} />);
```

先拆开两条 import。import 表示从别的模块引入功能。`'react'` 是安装在这个项目里的包名，`React` 是在当前文件中使用的名字。`{ createRoot }` 这对花括号表示按名字导入该功能，`'react-dom/client'` 是它来自的入口。第一行与第二行的花括号和 JSX 中算金额时的花括号各有自己的语法位置。

先从最后两行往回读。

1. 打开 `index.html`，找到 `<div id="app"></div>`。它是浏览器里真实存在的空容器。`createRoot(host)` 告诉 React 要管理哪块区域。`render(...)` 提出第一次显示请求。
2. `<Ticket price={30} />` 表示希望此处放一个 Ticket 组件。**组件**是可以组合的界面单位。这里用一个名字以大写开头的 JavaScript 函数定义它。小写的 `section`、`p` 和 `button` 指浏览器元素。
3. `price` 是调用这块界面的地方交进来的输入。React 将输入放在一个对象中，这个对象称为 props。`function Ticket({ price })` 是从参数对象里直接取出 price 的简写。写成 `function Ticket(props)`，内部再写 `const price = props.price` 也可以。
4. 函数返回的这段尖括号语法叫 JSX。项目里的构建工具把它转换成普通 JavaScript 调用。花括号里放的是此刻要计算的表达式。`{price * n}` 先算出 30，最后才有页面上的「合计 30 元」。双击 JSX 文件不能完成这步转换。

**现在做一个只改一处的实验。** 把底部的 30 改成 45。数量应保持 1，金额变成 45。再把 `{price * n}` 改成没有花括号的 `price * n`，画面上会直接出现这串文字。改回来再继续。此时按钮没有点击处理函数，所以点它没有反应。

## 为什么普通变量记不住交互

假设你把组件里的 `const n = 1` 改成 `let n = 1`，再给按钮加上 `onClick={() => { n = n + 1; console.log(n); }}`。反复点同一按钮，控制台可能依次打印 2、3、4，页面却依旧显示 1。

这是两件不同的事。

- 点击执行了先前登记的函数。这个函数还能读写定义它时的局部变量，所以日志在变。给变量赋值并没有向 React 请求新画面。
- 即使由于别的原因 React 又调用了 Ticket，函数开头的 `let n = 1` 也会再执行。上一次调用的局部变量没有自动交到这次调用里。

因此这份记忆既要能跨函数调用保留，改变它时还要能发起界面更新。React 为组件提供了 `useState`。

## 让第一张票真正能加减

再次**整体替换** `main.jsx`。先不要加入任何其他文件。

```jsx
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

function Ticket({ price, limit }) {
  const [n, setN] = useState(1);
  const left = limit - n;

  function add() {
    setN(old => Math.min(limit, old + 1));
  }

  return (
    <section>
      <p>已选 {n} 张，合计 {price * n} 元</p>
      <p>{left === 0 ? '已选满' : '还有 ' + left + ' 张可选'}</p>
      <button onClick={add} disabled={left === 0}>再选一张</button>
      <button onClick={() => setN(old => Math.max(0, old - 1))}
              disabled={n === 0}>减一张</button>
    </section>
  );
}

createRoot(document.querySelector('#app')).render(
  <Ticket price={30} limit={2} />
);
```

`useState(1)` 是一次对 React 的请求，意思是这块组件有一份状态，第一次出现时从 1 开始。它返回有两项的数组。`const [n, setN] = ...` 把第一项命名为 n，即**本次函数调用读到的值**，第二项命名为 setN，即**提交更新的函数**。这个名字可以换，成对命名方便看懂。

`old => Math.min(limit, old + 1)` 是你交给 React 的一条计算规则。把上一项数量代入 old，加一后与上限取较小值。减号那行用较大值把下限守在 0。`条件 ? 甲 : 乙` 是一个表达式，条件成立就选甲，否则选乙。`disabled` 收到 true 时，浏览器会把原生按钮禁用。

`onClick={add}` 把函数本身交出去，等点击再调用。写成 `onClick={add()}` 会在计算画面时就执行 add，函数里又请求新画面，可能陷入重复渲染。这个差别与 `const f = add` 和 `const value = add()` 相同。

### 从点击到文字变化，按时间走一遍

| 时刻 | 谁在做事 | 手里有什么 | 页面上是什么 |
| --- | --- | --- | --- |
| 第一次执行 Ticket | React 调组件 | n = 1，left = 1 | 首次提交后显示 30 元 |
| 点击加号 | 浏览器触发已登记的处理函数 | add 交出一条更新规则 | 当前处理函数里的 n 仍是 1 |
| 准备下一张画面 | React 处理更新并再次执行组件 | 新调用得到 n = 2，left = 0 | 新结果描述了 60 元和禁用状态 |
| 提交 | React 更新受影响的页面节点 | 旧描述和新描述已有差异 | 金额 60 元，按钮禁用 |
| 绘制 | 浏览器把更新后的页面画出来 | 元素和样式 | 用户看到变化 |

这里的**渲染**指 React 调用组件计算结果。**提交**指把需要的变化应用到真实页面。某个组件又执行了，并不要求每个节点都重建。开发时 React 还可能额外调用组件来检查程序，不能把函数执行次数直接当成购买次数。

## 用一个会猜错的实验理解「快照」

把 limit 改为 6，刷新回到初始数量 1。先把 add 换成版本甲。

```jsx
function add() {
  setN(n + 1);
  setN(n + 1);
  console.log('这次点击读到', n);
}
```

一次点击后，日志为 1，画面为 2。两个 `n + 1` 读的都是定义这个处理函数时的那份 n，都是 `1 + 1`。排进队列的是「设为 2」「设为 2」。在这次事件处理中，n 的值不会被 setN 原地改写。这就是快照的含义。

再试版本乙，刷新到 1 才点按钮。

```jsx
function add() {
  setN(old => Math.min(limit, old + 1));
  setN(old => Math.min(limit, old + 1));
  console.log('这次点击读到', n);
}
```

这次日志仍是 1，画面为 3。第一条规则拿到 1，算出 2。第二条规则拿到上条产生的 2，算出 3。想用上一次的结果继续计算，传更新函数最清楚。想无条件恢复到 1，直接 `setN(1)` 即可。两种写法都能表达合理意图。

## 什么时候状态该交给父组件

在原来只放一个 Ticket 的位置放两个 Ticket，用一个 `<main>` 把它们包起来。两个组件都调用同一个函数，但拥有各自的数量。点第一张，第二张不会跟着动。这适合独立的计数器。

现在需求变成「只能买三张票，两种票价共享名额，下方显示总价」。如果数量还各自藏在两个 Ticket 里，第一张很难知道第二张用了多少名额，总价也没地方统一读取。找出同时包含两行和合计的最近一层，把数量移到那里。这个动作叫**状态提升**。

第三次整体替换 `main.jsx`。把下面代码当作两份责任来读。Row 负责描述一行如何显示、怎样报告点击。Order 保管两行数量并决定是否接受变化。

```jsx
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

function Row({ label, count, canAdd, onStep }) {
  return (
    <p>
      {label} {count} 张
      <button disabled={!canAdd} onClick={() => onStep(1)}>加</button>
      <button disabled={count === 0} onClick={() => onStep(-1)}>减</button>
    </p>
  );
}

function Order() {
  const [qty, setQty] = useState({ adult: 1, child: 0 });
  const used = qty.adult + qty.child;
  const total = qty.adult * 30 + qty.child * 15;

  function change(kind, delta) {
    setQty(old => {
      const next = old[kind] + delta;
      const nextUsed = old.adult + old.child + delta;
      if (next < 0 || nextUsed > 3) return old;
      return { ...old, [kind]: next };
    });
  }

  return (
    <main>
      <Row label="成人" count={qty.adult} canAdd={used < 3}
           onStep={delta => change('adult', delta)} />
      <Row label="儿童" count={qty.child} canAdd={used < 3}
           onStep={delta => change('child', delta)} />
      <output>合计 {total} 元</output>
      <button onClick={() => setQty({ adult: 1, child: 0 })}>重置</button>
    </main>
  );
}

createRoot(document.querySelector('#app')).render(<Order />);
```

先读三个还没见过的符号。`!canAdd` 把真假翻转，如果不允许加，disabled 就为真。`next < 0 || nextUsed > 3` 中两条竖线表示「或者」，只要任一条件为真，就直接返回旧选择。`delta` 是这次要改变的量，点加传 1，点减传负数 −1。

只追儿童加号。Row 把 1 交给 `onStep`。第二行接到的函数把 1 和字符串 `'child'` 一起交给 change。`old[kind]` 于是读取 `old.child`。`{ ...old, [kind]: next }` 先把已有字段复制到新对象，再把 child 替成新数量。原对象仍表示上一次的选择。下一次 Order 执行时，两行和总价一起读到新选择。

总价由两项数量和价格完全决定。不必另外存一份 total，再等另一个函数替它同步。只有与外部系统的同步才进一步考虑 Effect，例如订阅需要在退出页面时解除的实时库存通知。算这道乘法不需要 Effect。

## 合上成品，换一个要求

先走「儿童加两次 → 成人减一次 → 成人加一次 → 重置」。每步说出两行各多少张、总价、哪些按钮不能点。再把需求改成「儿童票不能多于成人票」。只在儿童按钮上加一个判断够吗？

<details>
<summary>先把预测写出来，再查看计算与改法</summary>

原版从 (1, 0) 的 30 元出发。儿童加一次到 (1, 1) 共 45 元，再加到 (1, 2) 共 60 元，两行加号都禁用。成人减一次到 (0, 2) 共 30 元，两个加号恢复，成人减号禁用。加回成人回到 60 元。重置回 (1, 0)，儿童减号禁用。

新规则也影响成人的减号。例如 (1, 1) 时减掉唯一成人就会留下一个没有陪同的儿童。先构造下一份对象，再检查 `candidate.child <= candidate.adult`、总数不超过 3 且每项非负。可把这套判断写成纯函数，同时给按钮和状态更新使用。给 (1, 1) 减成人、(1, 1) 加儿童、(2, 0) 加儿童各写一条测试。

</details>

回到购物车工程的 `main.jsx`，现在把 Ticket 换成 Line，把 Order 换成 Cart。多出来的 `rows.map` 用于从数组生成任意多行，`key={r.id}` 帮助 React 在增删和换序时辨认同一行。先找到唯一记住数量的地方，再找每次点击的去向。能说清这两处，比背下整份 JSX 更有用。

深入阅读 [第一个组件](https://react.dev/learn/your-first-component)、[状态如何留在组件里](https://react.dev/learn/state-a-components-memory)、[状态快照](https://react.dev/learn/state-as-a-snapshot)、[更新队列](https://react.dev/learn/queueing-a-series-of-state-updates)、[共享状态](https://react.dev/learn/sharing-state-between-components) 和 [什么时候不需要 Effect](https://react.dev/learn/you-might-not-need-an-effect)。

## 换个情况，自己判断

当前 n 是 1。按钮的一次点击中连续执行两句 setN(n + 1)，不设上限。处理完队列后，新画面里的 n 是几？

- **A**　3
- **B**　1
- **C**　2

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 两次表达式都读同一次渲染中的 1，交给 React 的都是替换为 2。想连续加两次，可连续传两个基于前值的更新函数。

**如果你选了 A**　把第一次 setN 想成原地改写了当前 n。它只是提交请求，下面那行仍然看见旧快照。

**如果你选了 B**　事件处理函数里 n 当下保持 1，下一次渲染会接到排队后的新值。

</details>

---

**继续动手**　[用 React 写出可重置、有库存上限的购物车](../practice/01-react/README.md)　·　[独立完成一道变式](../practice/01-react/README.md#try-f0302)

**原始资料**　[react.dev](https://react.dev/learn/render-and-commit)

[← 前端框架与库](ui-frameworks.md)　·　[专题目录](README.md)　·　[Vue.js →](vue.md)
