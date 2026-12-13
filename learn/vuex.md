# Vuex 为什么先 dispatch，等报价回来再 commit

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/04-state/README.md)　·　[独立练习](../practice/04-state/README.md#try-f0308)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Promise、then、await 和错误处理](basics/async.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)

**需要时回看**　[状态管理](state-management.md)　·　[Vue.js](vue.md)

旧项目里有个需求。点击「再买一张」后，先问售票处还有没有票。确认有，才能让顶部数量、金额和按钮一起更新。等待答案和修改已确认数量是两件可以分开的事。

Vuex 是 Vue 生态中的集中状态管理库。本篇用 Vuex 4 和 Vue 3 读常见项目。Vue 官方现在为新应用默认推荐 Pinia。维护 Vuex 项目时，先读懂它的整套写法，再根据项目情况决定是否迁移。

## 先完成不用等待的部分

把 `practice/04-state` 复制到练习目录。在副本用 Node.js 24 执行 `npm install`。将下面代码保存为 `booking.mjs`，执行 `node booking.mjs`。这次无需先启动 Vue 页面。

```js
import { createStore } from 'vuex';

const store = createStore({
  strict: true,
  state: () => ({ count: 0 }),
  getters: {
    amount(state) {
      return state.count * 30;
    }
  },
  mutations: {
    add(state, step) {
      state.count = Math.min(2, state.count + step);
    }
  },
  actions: {
    async ask({ commit }, check) {
      const ok = await check();
      if (ok) commit('add', 1);
      return ok;
    }
  }
});

const stop = store.subscribe((mutation, state) => {
  console.log('提交', mutation.type, mutation.payload, state.count);
});
store.commit('add', 1);
console.log('合计', store.getters.amount);
```

先只读 state、getters、mutations 三块。`state: () => ({ count: 0 })` 是一个函数，每次调用返回一份新的初始数据。箭头后的圆括号告诉 JavaScript，里面的花括号是要返回的对象。`store.state.count` 取得已确认数量。

getters 里给「怎样从状态求金额」取了名字。Vuex 提供 state 参数，外部用 `store.getters.amount` 读取结果。mutations 里集中写同步修改规则，名字叫 add。`store.commit('add', 1)` 查找这个名字，把当前状态和数字 1 交给对应处理函数。这里只约定 step 为正整数。`Math.min` 把结果限制到最多两张。

`subscribe` 让我们看到每次提交后的情况。第一个参数记录提交的名称和附带值，第二个参数是更新后的状态。终端应先显示 `提交 add 1 1`，再显示 `合计 30`。`strict: true` 适合本例调试，它能帮忙发现绕开 mutation 的直接修改。并不负责检查输入是不是正整数。

## 再接上等待的部分

将下段**追加到同一文件末尾**，重新运行。两个返回真假值的异步函数代替售票处的答复，这样每次都能得到同样的结果。

```js
const refused = await store.dispatch('ask', async () => false);
console.log('第一次', refused, store.state.count);
const approved = await store.dispatch('ask', async () => true);
console.log('第二次', approved, store.state.count);
stop();
```

dispatch 按名字启动 action。`async ask({ commit }, check)` 中的第一项是 Vuex 提供的上下文对象，用花括号取出 commit 这个功能。第二项是 dispatch 交过来的参数，这次是一段能返回答复的函数。`async () => false` 目前只定义如何得到一次拒绝。运行到 `check()` 才真正请求这次答复。

async 表示函数的调用结果用 Promise 表示。await 会在这段异步操作内等待结果，再把得到的真假值交给 ok。此时其他界面操作仍可能继续。最外层也用 await，确保打印时这一次 ask 已经处理完。

| 走到哪一步 | 是否提交 add | 数量 | 还有哪些输出 |
| --- | --- | ---: | --- |
| 前段直接购买 | 是 | 1 | 合计 30 |
| 收到 false | 否 | 1 | 第一次 false 1 |
| 收到 true | 是 | 2 | 第二次 true 2 |

在 mutation 里塞一个定时器，commit 返回时可能还没真正改值，订阅和调试记录都难以反映这次操作何时发生。把等待放在 action，真正改值集中在同步的 mutation，提交前后就容易对照了。若等待抛出错误，`await store.dispatch(…)` 也会失败，界面需要捕获错误并让用户能重试。

## 再检查一处容易遗漏的业务条件

本例 ask 返回的 ok 只说明售票处同意。若本地已经两张，答复仍为 true，add 会把 3 限制为 2。当前程序没有保证「返回 true 一定新增了一张」。如果界面要显示真的买到了，还要考虑上限、重复点击，以及真实服务端最终确认的结果。

<details>
<summary>改写　让本地演示在满两张时返回 false，并且不要多出一次提交记录。</summary>

把 action 的参数改成 `async ask({ commit, state }, check)`。在收到结果后写 `if (!ok || state.count >= 2) return false;`，否则执行 `commit('add', 1); return true;`。竖线对表示任一条件成立即可。将一次同意请求复制到 stop 前，第三次应返回 false。判断放在 await 之后，能看到等待期间其他操作留下的最新数量。真实余票仍应由售票服务确认。

</details>

[同步修改](https://vuex.vuejs.org/guide/mutations.html)　·　[异步 action](https://vuex.vuejs.org/guide/actions.html)　·　[派生读取](https://vuex.vuejs.org/guide/getters.html)

## 换个情况，自己判断

Vuex 里要先等服务器给出报价，再同步写入新价格。哪条调用关系便于把等待和状态修改分清？

- **A**　通过 action 等报价返回，再 commit 变更
- **B**　把请求放到每次读取的 getter 里顺便改总价
- **C**　直接在 mutation 内等网络完成才改变状态

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** action 可协调异步工作，mutation 负责可追踪的同步状态变更。

**如果你选了 B**　getter 用于从已有状态导出值。读取时发请求并改写状态会引入意料之外的副作用。

**如果你选了 C**　mutation 要同步，异步更新放在它里面会破坏一次提交前后状态的对应关系。

</details>

---

**继续动手**　[同一个订阅测试，四种状态管理方案](../practice/04-state/README.md)　·　[独立完成一道变式](../practice/04-state/README.md#try-f0308)

**原始资料**　[vuex.vuejs.org](https://vuex.vuejs.org/)

[← MobX](mobx.md)　·　[专题目录](README.md)　·　[Zustand →](zustand.md)
