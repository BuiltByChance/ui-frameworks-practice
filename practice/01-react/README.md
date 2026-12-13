# 01　用 React 写出可重置、有库存上限的购物车

从未写过代码，先走 [这 8 节基础课](../../learn/basics/README.md)。从保存文件、打开终端，到看懂变量、函数、数组、HTML、npm 和 JSX。

第一次接触 React，从 [这篇入门讲解](../../learn/react.md) 开始。React 怎样把一次点击变成下一张画面？先用普通变量复现问题，再一步步写出可操作的订票页。

[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-vue/README.md)

**验收目标**　能拆出一行商品组件，让两个兄弟组件共享总价，连续点击也不会超卖或出现负数。

**实测**　React 19、Vite 7、Chrome。构建后通过数量上限、下限、合计与重置测试

<details>
<summary>本章文件 · 4 份</summary>

- [cart.css](cart.css)
- [index.html](index.html)
- [main.jsx](main.jsx)
- [package.json](package.json)

</details>

## 用可以复用的验收用例定义组件边界

<a id="learn-f0301"></a><a id="learn-f0302"></a>

<details>
<summary>先修回顾与原始资料 · 前端框架与库 / React</summary>

**前端框架与库（UI Frameworks & Libraries）**　组件把界面拆成可组合的单元。库可聚焦视图更新，框架还可能为依赖注入、表单与路由等问题提供统一约定。

[MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/Introduction)　·　[独立练习](#try-f0301)

**React**　React 用组件根据输入和状态计算界面。状态更新可以触发重新渲染，提交阶段才把必要的差异反映到 DOM。

[react.dev](https://react.dev/learn/render-and-commit)　·　[独立练习](#try-f0302)

</details>

本章与接下来两章使用同一份产品规格和一套操作序列。Node.js 24 下执行 `npm install`、`npm run dev`，打开 `http://127.0.0.1:8351/`。已有完整成品，建议先按下方三步独立重建 main.jsx，再读参考代码。

1. 先写不动的页面。让 Cart 接收两本书的数组，每行 Line 接收单本书。每本书有 id、name、price、stock 和 qty，其中 price 的单位是分。只要能不能继续加减和总价都能算出来，就不用把它们另存为状态。
2. 从一行的加减按钮产生「这本书增加或减少 1」的意图。两个按钮都知道 id，只有父组件拥有整张清单。因此让父组件管理 rows，行组件通过回调告诉它要改什么。
3. 父组件依据上一版数组产生下一版数组。先把下限设为 0，上限设为库存，再渲染总价与按钮状态。

**[main.jsx](main.jsx)**

```jsx
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import './cart.css';

const initial=[
  {id:'a',name:'设计手册',price:1200,stock:2,qty:1},
  {id:'b',name:'练习册',price:500,stock:3,qty:0}
];

function Line({item,onChange}){
  return <article>
    <strong>{item.name}</strong>
    <button aria-label={'减少'+item.name} disabled={!item.qty}
      onClick={()=>onChange(item.id,-1)}>−</button>
    <span>{item.qty}</span>
    <button aria-label={'增加'+item.name} disabled={item.qty>=item.stock}
      onClick={()=>onChange(item.id,1)}>+</button>
  </article>;
}

function Cart(){
  const [rows,setRows]=useState(initial);
  const total=rows.reduce((s,r)=>s+r.qty*r.price,0);
  function change(id,delta){
    setRows(previous=>previous.map(r=>r.id===id
      ? {...r,qty:Math.max(0,Math.min(r.stock,r.qty+delta))}
      : r));
  }
  return <main>
    <h1>购书清单</h1>
    {rows.map(r=><Line key={r.id} item={r} onChange={change}/>)}
    <output>合计 {(total/100).toFixed(2)} 元</output>
    <button onClick={()=>setRows(initial)}>重置</button>
  </main>;
}
createRoot(document.querySelector('#app')).render(<Cart/>);
```

## 盯住一次点击

`createRoot` 把 React 树挂到 [index.html](index.html) 的根容器。JSX 中大括号放表达式，行组件首字母大写，`onClick` 接收函数。若写成 `onClick={onChange(item.id,1)}`，函数会在渲染时立即执行。按钮属性 `disabled` 控制交互，更新函数里的边界计算保护数据，两层各有职责。

`useState` 返回这次渲染的状态快照和更新函数。在 change 里读取上一版值，要用函数式更新。`map` 遍历时仅对匹配对象用展开语法产生新对象，其余保持引用。这样不会把作为重置基准的 initial 改坏。React 根据组件类型和稳定 key 跟踪一行的身份。重排时用数组位置作为 key，局部输入状态可能跑到另一行。

| 顺序 | 点击操作 | 应看到 |
| --- | --- | --- |
| 1 | 首次打开 | 手册 1，练习册 0，12.00 元，练习册的减号禁用 |
| 2 | 手册加一次 | 24.00 元，手册加号禁用 |
| 3 | 练习册加三次 | 39.00 元，练习册加号禁用 |
| 4 | 手册减两次 | 15.00 元，手册减号禁用 |
| 5 | 重置 | 12.00 元，所有按钮恢复初始状态 |

运行 `npm run build` 后再用 `npm run preview` 复测。观察余额是否每次都与行数据一致。如果按钮已变化而合计滞后，找是否另存了 total，或用事件处理函数闭包里的旧 rows 计算下一版金额。

## 独立任务

增加「练习册加两本」按钮。先清零，连续两次触发这个按钮。要求数量从 0 到 2 再到 3。尝试在一个点击处理器内连续调用两次 change，推断为什么直接读外面的 rows 可能只增加了一本。

<details>
<summary>参考思路</summary>

在 Cart 内加入 `<button onClick={() => change('b',2)}>练习册加两本</button>`。原有 clamp 已限制值。若用两次 `change('b',1)`，两个函数式更新会依次取得上一项计算结果。若两次都用同一个渲染快照计算并覆盖，则两次会提出相同的新值。还可加 `disabled` 以明确反映售罄状态。真实扣库存仍交给服务端的原子写入。

</details>

[React 思考方式](https://react.dev/learn/thinking-in-react) · [共享状态](https://react.dev/learn/sharing-state-between-components) · [更新数组](https://react.dev/learn/updating-arrays-in-state)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0301"></a>

### 前端框架与库（UI Frameworks & Libraries）

用购物车说明哪些行为由自己写、哪些由框架协调。用同一组点击验收两个实现。

<details>
<summary>核对做法与结果</summary>

把库存约束、金额规则和重置初值写成与框架无关的用例。框架负责把状态映射到 UI 并安排更新。初始 12 元，增加一本练习册变 17 元，重置回 12 元。

[回看讲解](#learn-f0301)

</details>

<a id="try-f0302"></a>

### React

React 中给练习册增加一个「加两本」按钮。一次点击连续调用两次 change，再连续点到库存上限。

<details>
<summary>核对做法与结果</summary>

用 `setRows(prev => prev.map(...))` 让后一更新读取前一结果，只复制受影响的行。第一次变 2 本，第二次限在 3 本。总价由 rows 求出，重置后初值未被污染。

[回看讲解](#learn-f0302)

</details>

---

[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-vue/README.md)
