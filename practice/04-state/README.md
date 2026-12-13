# 04　同一个订阅测试，四种状态管理方案

[← 上一章](../03-angular/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-04)　·　[下一章 →](../05-locales/README.md)

**验收目标**　在不依赖 UI 的情况下创建状态、更新数量、计算派生值、订阅变化并释放监听。

**实测**　Node.js 24 运行 Redux Toolkit 2、MobX 6、Vuex 4、Zustand 5，逐一检查轨迹、边界和取消订阅

<details>
<summary>本章文件 · 7 份</summary>

- [check.mjs](check.mjs)
- [mobx.mjs](mobx.mjs)
- [package.json](package.json)
- [redux.mjs](redux.mjs)
- [spec.mjs](spec.mjs)
- [vuex.mjs](vuex.mjs)
- [zustand.mjs](zustand.mjs)

</details>

## 从一个会失败的断言开始

<a id="learn-f0305"></a>

**先读懂这一步**　[状态管理](../../learn/state-management.md)

<details>
<summary>先修回顾与原始资料 · 状态管理</summary>

**状态管理（State Management）**　状态管理决定谁持有原始数据、谁可以修改、变化后如何通知使用者。共享数据可上移到最近的公共父组件。

[react.dev](https://react.dev/learn/sharing-state-between-components)　·　[独立练习](#try-f0305)

</details>

如果只有父子组件共享数量，前面三章已经够用。现在要让同一份数量同时驱动详情页、角标和侧栏，并让这些视图独立挂载与退出。把数量提取到共享状态后，最小契约是「读取当前值、派发修改、订阅、取消订阅」。只保存一份可写的 count，让金额从 count 推导。

本章运行 `npm install --ignore-scripts`、`npm test`。也可以用 `node redux.mjs` 等分别执行。测试先读取初值，订阅后依次加一、加一、减一。每个实现应输出 `0 → 1 → 2 → 1`。取消后状态继续变化，旧监听器不能再收到通知。额外验证负数与超出库存的输入。

**[spec.mjs](spec.mjs)**

```js
import assert from 'node:assert/strict';

export function verify(label,read,change,watch){
  const trace = [read()];
  const stop=watch(()=>trace.push(read()));
  change(1); change(1); change(-1);
  assert.deepEqual(trace,[0,1,2,1]);
  stop();
  change(-1);
  assert.equal(read(),0);
  assert.equal(trace.length,4);
  change(-1);assert.equal(read(),0);
  change(8);assert.equal(read(),2);
  console.log(label,trace.join(' → '),'unsubscribed and bounded');
}
export const clamp=n=>Math.max(0,Math.min(2,n));
```

只对确实改变数量的三次操作比较轨迹。重复设置相同值时，不同库对「收到一次动作」「状态对象已换」「选中的字段发生改变」有不同通知规则，所以不要把所有 subscribe 等同于按值变化回调。

## Redux 让修改变成可检查的动作

<a id="learn-f0306"></a>

**先读懂这一步**　[Redux](../../learn/redux.md)

<details>
<summary>先修回顾与原始资料 · Redux</summary>

**Redux**　Redux 用 action 描述发生的事件，store 把旧状态和 action 交给 reducer 算出新状态，视图通过选择器读取数据。

[redux.js.org](https://redux.js.org/tutorials/essentials/part-1-overview-concepts)　·　[独立练习](#try-f0306)

</details>

**[redux.mjs](redux.mjs)**

```js
import {configureStore,createSlice} from '@reduxjs/toolkit';
import {verify,clamp} from './spec.mjs';

const cart=createSlice({
  name:'cart', initialState:{count:0},
  reducers:{adjust(state,action){ state.count=clamp(state.count+action.payload); }}
});
const store=configureStore({reducer:{cart:cart.reducer}});
const selectCount=state=>state.cart.count;
verify('Redux',()=>selectCount(store.getState()),
  n=>store.dispatch(cart.actions.adjust(n)),
  fn=>store.subscribe(fn));
```

createSlice 同时定义初始数据、reducer 与动作创建器。`cart.actions.adjust(1)` 产生带 type 和 payload 的普通对象。dispatch 交给 store。根 reducer 挂载在 cart 键下，选择器从 state.cart.count 读取。切片里的修改作用于 Immer 草稿，不能照搬成直接修改 store.getState()。React 项目通常用 Provider 提供 store，组件只选择需要的字段。想定位意外变化，可以先记录派发的 action 和前后值。

## MobX 跟踪读取过的值

<a id="learn-f0307"></a>

**先读懂这一步**　[MobX](../../learn/mobx.md)

<details>
<summary>先修回顾与原始资料 · MobX</summary>

**MobX**　MobX 让数据可观察，在受追踪的函数同步执行时记录实际读取的属性。属性发生变化后，相应计算或观察者会重新运行。

[mobx.js.org](https://mobx.js.org/understanding-reactivity.html)　·　[独立练习](#try-f0307)

</details>

**[mobx.mjs](mobx.mjs)**

```js
import {makeAutoObservable,reaction} from 'mobx';
import {verify,clamp} from './spec.mjs';

class Cart {
  count=0;
  constructor(){ makeAutoObservable(this); }
  adjust(n){this.count=clamp(this.count+n);}
  get cents(){return this.count*1200;}
}
const cart=new Cart();
verify('MobX',()=>cart.count,n=>cart.adjust(n),
  fn=>reaction(()=>cart.cents,fn));
```

makeAutoObservable 把字段、方法和 getter 分别纳入可观察状态、动作和派生计算的模型。reaction 的第一个函数读取金额，第二个函数在金额改变后执行。这里未开启 fireImmediately，所以初值由测试主动读取。若把跟踪函数改成 `() => 1`，它不读取任何可变化字段，监听就不再更新。返回的 disposer 要随页面卸载一起调用。回调传给其他组件时保留实例 this，示例通过箭头函数调用实例方法。

## Vuex 把异步请求和同步修改拆开

<a id="learn-f0308"></a>

**先读懂这一步**　[Vuex](../../learn/vuex.md)

<details>
<summary>先修回顾与原始资料 · Vuex</summary>

**Vuex**　Vuex 为 Vue 应用集中管理共享状态，用 getter 提取派生值，通过提交 mutation 改变状态，action 可以组织异步流程。

[vuex.vuejs.org](https://vuex.vuejs.org/)　·　[独立练习](#try-f0308)

</details>

**[vuex.mjs](vuex.mjs)**

```js
import {createStore} from 'vuex';
import {verify,clamp} from './spec.mjs';

const store=createStore({
  state:()=>({count:0}),strict:true,
  getters:{cents:s=>s.count*1200},
  mutations:{adjust(s,n){s.count=clamp(s.count+n)}},
  actions:{addAfterQuote:async ({commit},getQuote)=>{
    if(await getQuote())commit('adjust',1);
  }}
});
verify('Vuex',()=>store.state.count,n=>store.commit('adjust',n),
  fn=>store.subscribe(fn));
```

在 Vue 3 里可把 store 交给 `app.use(store)`。组件从 state 或 getters 读取，`commit` 调用同步 mutation，`dispatch` 调用可异步的 action。模拟报价通过后再入购物车，可先在 verify 前单独执行 `await store.dispatch('addAfterQuote', async () => true)`。此时初值已是 1，原测试会失败。为用例创建独立 store 或恢复初值。严格模式会帮助发现 mutation 外修改。学习旧项目时要区分 Vuex 4 与 Vue 2 常用的 Vuex 3。

## Zustand 控制订阅范围

<a id="learn-f0309"></a>

**先读懂这一步**　[Zustand](../../learn/zustand.md)

<details>
<summary>先修回顾与原始资料 · Zustand</summary>

**Zustand**　Zustand 用 store 保存数据和更新方法。React 组件通过选择器订阅需要的状态片段，更新时按所选结果的变化决定是否重新渲染。

[zustand.docs.pmnd.rs](https://zustand.docs.pmnd.rs/learn/getting-started/introduction)　·　[独立练习](#try-f0309)

</details>

**[zustand.mjs](zustand.mjs)**

```js
import {createStore} from 'zustand/vanilla';
import {verify,clamp} from './spec.mjs';

const store=createStore(set=>({
  count:0,
  adjust:n=>set(s=>({count:clamp(s.count+n)}))
}));
verify('Zustand',()=>store.getState().count,
  n=>store.getState().adjust(n),
  fn=>store.subscribe(fn));
```

这里使用独立于 React 的 vanilla API。初始化器返回数据与方法，set 的函数参数接收当前状态，默认只做一层合并。把购物车嵌套到对象时要显式拷贝保留的字段。原生 subscribe 接收整个状态更新。在 React 使用 `useStore(store,s=>s.count)` 可只读取数字。需要在组件外按字段订阅时检查 subscribeWithSelector 中间件的用法，不要直接把普通 subscribe 当作同一接口。

## 独立任务

记录用户点击记录的主题色，不改变数量。让「金额更新」监听只在金额变化时执行。对比四个 store 改主题后的轨迹。

<details>
<summary>参考路线</summary>

把测试中的 watch 包一层，闭包保存前一次金额 next，通知时重新选择金额，只有两次不相等才执行实际回调。Redux 和 Vuex 的普通订阅可能会收到本次动作，Zustand 的整体订阅可能会收到新的状态对象，MobX reaction 只读取金额时主题不会触发它。再次调用 stop 后更新金额，应没有额外回调。

</details>

[Redux Toolkit 切片](https://redux-toolkit.js.org/api/createSlice) · [MobX reaction](https://mobx.js.org/reactions.html) · [Vuex mutations](https://vuex.vuejs.org/guide/mutations.html) · [Zustand 原生 store](https://zustand.docs.pmnd.rs/reference/apis/create-store)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0305"></a>

### 状态管理（State Management）

四个状态实现都要满足同一个订阅契约。写一条能同时发现越界和未解除订阅的测试。

<details>
<summary>核对做法与结果</summary>

初值为 0，按 +1、+1、−1 得到 0 → 1 → 2 → 1。退订后再减 1，实际值回到 0，记录长度仍为 4。额外减和大步增加都在 0 到 2 以内。

[回看讲解](#learn-f0305)

</details>

<a id="try-f0306"></a>

### Redux

给 Redux Toolkit 的 cart 切片增加 reset。保留重置前的状态引用，检查旧状态会不会也被改成零。

<details>
<summary>核对做法与结果</summary>

把 reset 放入 reducers 并 dispatch 生成的 action。通过 selector 检查新状态为零，旧状态的 count 不变。切片内部的草稿更新受 Immer 管理，在外部不能照样直接修改。

[回看讲解](#learn-f0306)

</details>

<a id="try-f0307"></a>

### MobX

在 MobX 的 reaction 中只读取 cents。达到上限后再加一次，回调还应追加一笔吗？

<details>
<summary>核对做法与结果</summary>

派生值仍为 2400，reaction 默认比较选出值，值未变时不会产生新的金额变化。比较直接订阅所有写入和只跟踪金额的区别，调用 disposer 后再变动也不能收到回调。

[回看讲解](#learn-f0307)

</details>

<a id="try-f0308"></a>

### Vuex

让 Vuex 的 addAfterQuote 分别得到 false 和 true，证明被拒绝的报价不改变数量。

<details>
<summary>核对做法与结果</summary>

从零初值开始，分别 await 两次 dispatch。只有返回 true 时调用同步 mutation，数量应为 0 → 0 → 1，派生金额为 1200。测试时不要沿用前一组已经达上限的状态。

[回看讲解](#learn-f0308)

</details>

<a id="try-f0309"></a>

### Zustand

在 Zustand 的 vanilla store 添加清空操作。清空之后再次增加，确认其他 action 仍存在。

<details>
<summary>核对做法与结果</summary>

让 set 只更新 count，保留已有方法。用 getState() 在操作后重新读取，确认数量从正值归零后还能加一。比较整体订阅与组件只选择 count 时的更新范围。

[回看讲解](#learn-f0309)

</details>

---

[← 上一章](../03-angular/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-04)　·　[下一章 →](../05-locales/README.md)
