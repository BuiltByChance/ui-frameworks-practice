# 04　同一个订阅测试，四种状态管理方案

[← 上一章](../03-angular/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-04)　·　[下一章 →](../05-locales/README.md)

**验收目标**　在不依赖 UI 的情况下创建状态、更新数量、计算派生值、订阅变化并释放监听。

**实测**　Node.js 24 运行 Redux Toolkit 2、MobX 6、Vuex 4、Zustand 5，逐一检查轨迹、边界和取消订阅

## 从一个会失败的断言开始

<a id="learn-f0305"></a>

<details>
<summary>先修回顾与原始资料 · 状态管理</summary>

**状态管理（State Management）**　状态管理决定谁持有原始数据、谁可以修改、变化后如何通知使用者。共享数据可上移到最近的公共父组件。

[react.dev](https://react.dev/learn/sharing-state-between-components)

</details>

如果只有父子组件共享数量，前面三章已经够用。现在要让同一份数量同时驱动详情页、角标和侧栏，并让这些视图独立挂载与退出。把数量提取到共享状态后，最小契约是「读取当前值、派发修改、订阅、取消订阅」。只保存一份可写的 count，让金额从 count 推导。

本章运行 `npm install --ignore-scripts`、`npm test`。也可以用 `node redux.mjs` 等分别执行。测试先读取初值，订阅后依次加一、加一、减一。每个实现应输出 `0 → 1 → 2 → 1`；取消后状态继续变化，旧监听器不能再收到通知。额外验证负数与超出库存的输入。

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

<details>
<summary>先修回顾与原始资料 · Redux</summary>

**Redux**　Redux 用 action 描述发生的事件，store 把旧状态和 action 交给 reducer 算出新状态，视图通过选择器读取数据。

[redux.js.org](https://redux.js.org/tutorials/essentials/part-1-overview-concepts)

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

createSlice 同时定义初始数据、reducer 与动作创建器。`cart.actions.adjust(1)` 产生带 type 和 payload 的普通对象；dispatch 交给 store；根 reducer 挂载在 cart 键下，选择器从 state.cart.count 读取。切片里的修改作用于 Immer 草稿，不能照搬成直接修改 store.getState()。React 项目通常用 Provider 提供 store，组件只选择需要的字段。想定位意外变化，可以先记录派发的 action 和前后值。

## MobX 跟踪读取过的值

<a id="learn-f0307"></a>

<details>
<summary>先修回顾与原始资料 · MobX</summary>

**MobX**　MobX 让数据可观察，在受追踪的函数同步执行时记录实际读取的属性。属性发生变化后，相应计算或观察者会重新运行。

[mobx.js.org](https://mobx.js.org/understanding-reactivity.html)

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

<details>
<summary>先修回顾与原始资料 · Vuex</summary>

**Vuex**　Vuex 为 Vue 应用集中管理共享状态，用 getter 提取派生值，通过提交 mutation 改变状态，action 可以组织异步流程。

[vuex.vuejs.org](https://vuex.vuejs.org/)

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

在 Vue 3 里可把 store 交给 `app.use(store)`。组件从 state 或 getters 读取，`commit` 调用同步 mutation，`dispatch` 调用可异步的 action。模拟报价通过后再入购物车，可先把这一行放在 verify 前做单独实验：`await store.dispatch('addAfterQuote', async () => true)`。此时初值已是 1，原测试会失败；为用例创建独立 store 或恢复初值。严格模式会帮助发现 mutation 外修改。学习旧项目时要区分 Vuex 4 与 Vue 2 常用的 Vuex 3。

## Zustand 控制订阅范围

<a id="learn-f0309"></a>

<details>
<summary>先修回顾与原始资料 · Zustand</summary>

**Zustand**　Zustand 用 store 保存数据和更新方法。React 组件通过选择器订阅需要的状态片段，更新时按所选结果的变化决定是否重新渲染。

[zustand.docs.pmnd.rs](https://zustand.docs.pmnd.rs/learn/getting-started/introduction)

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

这里使用独立于 React 的 vanilla API。初始化器返回数据与方法，set 的函数参数接收当前状态，默认只做一层合并。把购物车嵌套到对象时要显式拷贝保留的字段。原生 subscribe 接收整个状态更新；在 React 使用 `useStore(store,s=>s.count)` 可只读取数字。需要在组件外按字段订阅时检查 subscribeWithSelector 中间件的用法，不要直接把普通 subscribe 当作同一接口。

## 独立任务

记录用户点击记录的主题色，不改变数量。让「金额更新」监听只在金额变化时执行。对比四个 store 改主题后的轨迹。

<details>
<summary>参考路线</summary>

把测试中的 watch 包一层，闭包保存前一次金额 next，通知时重新选择金额，只有两次不相等才执行实际回调。Redux 和 Vuex 的普通订阅可能会收到本次动作，Zustand 的整体订阅可能会收到新的状态对象，MobX reaction 只读取金额时主题不会触发它。再次调用 stop 后更新金额，应没有额外回调。

</details>

[Redux Toolkit 切片](https://redux-toolkit.js.org/api/createSlice) · [MobX reaction](https://mobx.js.org/reactions.html) · [Vuex mutations](https://vuex.vuejs.org/guide/mutations.html) · [Zustand 原生 store](https://zustand.docs.pmnd.rs/reference/apis/create-store)

---

[← 上一章](../03-angular/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-04)　·　[下一章 →](../05-locales/README.md)
