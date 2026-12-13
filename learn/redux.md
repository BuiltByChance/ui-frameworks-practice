# Redux 为什么让点击按钮先生成一条动作

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/04-state/README.md)　·　[独立练习](../practice/04-state/README.md#try-f0306)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[状态管理](state-management.md)

半夜有人报告「我只选了两次，为什么又回到一张」。只看当前数字 1 很难知道经过了什么。如果每次变化都能写成「做了什么」「带着什么参数」，就可以按相同规则从起点重演。

Redux 把这件事分成几个角色。store 保存当前状态，action 是描述一次动作的普通对象。dispatch 把动作交出去。reducer 是根据旧状态和动作算出新状态的函数。先不装任何库，亲手做一个这样的函数。

## 一条规则，两个输入

在 `practice/04-state` 的副本中新建 `rule.mjs`，运行 `node rule.mjs`。

```js
function nextCount(previous, action) {
  if (action.type === 'tickets/adjust') {
    return Math.max(0, Math.min(2, previous + action.payload));
  }
  return previous;
}

let count = 0;
for (const step of [1, 1, -1]) {
  const action = { type: 'tickets/adjust', payload: step };
  count = nextCount(count, action);
  console.log(count);
}
```

`type` 是动作的名字，斜线只是名字的一部分。payload 是常用的字段名，表示这次携带的数据。第一圈得到 `{ type: 'tickets/adjust', payload: 1 }`，读为「票数调整，增加一张」。previous 取到 0，0 + 1 在 0 和 2 之间，于是返回 1。循环继续打印 2、1。碰到不认识的 type 时沿用原值。

这个函数没有读浏览器、时钟或网络。把同样的两个输入交给它，应该得到同样的结果，也不去改动传进来的原对象或做外部操作。这种性质叫纯函数。动作能够用来重演变化，前提是起点、顺序和规则也都一致。Redux 不会自动为你永久保留所有动作。

## 用 Redux Toolkit 接管保存和通知

同一目录 package.json 已经列出 @reduxjs/toolkit。在 Node.js 24 下先执行 `npm install`，将下段保存为 `tickets.mjs`，用 `node tickets.mjs` 运行。Redux Toolkit 是官方提供的标准工具集，帮忙生成动作、组合规则和创建 store。

```js
import { configureStore, createSlice } from '@reduxjs/toolkit';

const tickets = createSlice({
  name: 'tickets',
  initialState: { count: 0 },
  reducers: {
    adjust(state, action) {
      const wanted = state.count + action.payload;
      state.count = Math.max(0, Math.min(2, wanted));
    },
    clear(state) {
      state.count = 0;
    }
  }
});

const store = configureStore({ reducer: { cart: tickets.reducer } });
const selectCount = root => root.cart.count;

const stop = store.subscribe(() => {
  const n = selectCount(store.getState());
  console.log('收到通知', n, n * 30);
});

const first = tickets.actions.adjust(1);
console.log('发出前', first.type, first.payload, selectCount(store.getState()));
store.dispatch(first);
store.dispatch(tickets.actions.adjust(1));
store.dispatch(tickets.actions.adjust(1));
store.dispatch(tickets.actions.adjust(-1));
stop();
store.dispatch(tickets.actions.clear());
console.log('最后', selectCount(store.getState()));
```

## 先分清三种名字

`createSlice` 定义一块业务的初始状态和处理动作的规则。`name: 'tickets'` 与规则名 adjust 组合出动作名称 `tickets/adjust`。`initialState` 是还没发生购买时的起点。`reducers` 中的 `adjust(state, action) { … }` 是对象里声明方法的简写，库在处理匹配动作时调用它。

`configureStore` 将这块规则放在根对象的 cart 键下。这里故意给它和 name 不同的名字，帮助区分动作的命名与数据的存放路径。

| 代码 | 得到什么 |
| --- | --- |
| `tickets.actions.adjust(1)` | 一条动作描述，尚未改动 store |
| `store.getState()` | 当前完整状态，起初为 `{ cart: { count: 0 } }` |
| `root => root.cart.count` | 交给它完整状态，它取出其中的数量。这种读取函数叫 selector |
| `store.dispatch(first)` | 交给 store 处理，执行相应规则并通知订阅者 |

先看控制台第一行，动作带着数字 1，但状态还是 0。dispatch 之后才进入规则。三次加一和一次减一依次打印 `1 30`、`2 60`、`2 60`、`1 30`。第三次加一没有改变数量，普通 store 订阅者在这次 dispatch 后仍得到通知。只想在数量变化时运行一段昂贵的工作，可以缓存上次 selectCount 的结果再比较。stop 取消订阅，清空动作仍被处理，所以最后是 0。

## 为什么上面可以直接写 state.count

在 createSlice 生成的更新逻辑里，工具通过 Immer 把可修改的草稿交给这段规则，再据此生成下一份不可变结果。你可以写成对草稿赋值的形式。在普通手写 reducer 里则要自己创建新对象。例如原来是 `{ count: 1, price: 30 }`，可以返回 `{ ...old, count: 2 }`，保留 price。不要直接修改 `store.getState()` 读回的对象。

改变规则时先确定 payload 的单位。`adjust(2)` 是要求增加两张，当前规则会把超过上限的结果截到 2。若业务希望超量时整笔拒绝，处理方式就不同。动作只描述请求，规则决定接不接受。

<details>
<summary>独立改写　现在已选 1 张，又要求加 2 张。怎样改成整笔拒绝，并验证清空还有效？</summary>

保留 wanted 的计算，把下一句改成 `if (wanted >= 0 && wanted <= 2) state.count = wanted;`。两次 dispatch 分别带 1、2，第二次 wanted 为 3，条件为假，数量仍是 1。继续派发 clear，变为 0。订阅次数无法说明业务是否接受，断言要读最终 count。

</details>

[createSlice 的选项](https://redux-toolkit.js.org/api/createSlice)　·　[configureStore](https://redux-toolkit.js.org/api/configureStore)　·　[草稿和不可变更新](https://redux-toolkit.js.org/usage/immer-reducers)　·　[store 的订阅行为](https://redux.js.org/api/store)

## 换个情况，自己判断

Redux 初值为 1，动作 add 携带 2，reset 总是回到 1。按 add、reset、add 依次交出，最后是多少？

- **A**　3
- **B**　1
- **C**　5

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** reducer 逐次接收前一步的状态。过程是 1 → 3 → 1 → 3，动作顺序能解释结果。

**如果你选了 B**　重置确实回到 1，但后面还有一次加 2 的动作。

**如果你选了 C**　这个结果把两次加法都保留下来，却忽略了中途的重置。

</details>

---

**继续动手**　[同一个订阅测试，四种状态管理方案](../practice/04-state/README.md)　·　[独立完成一道变式](../practice/04-state/README.md#try-f0306)

**原始资料**　[redux.js.org](https://redux.js.org/tutorials/essentials/part-1-overview-concepts)

[← 状态管理](state-management.md)　·　[专题目录](README.md)　·　[MobX →](mobx.md)
