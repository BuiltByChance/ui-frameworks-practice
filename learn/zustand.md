# Zustand 的 set 到底替换了哪一层数据

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/04-state/README.md)　·　[独立练习](../practice/04-state/README.md#try-f0309)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[状态管理](state-management.md)

我们这次想让数量和「修改数量的方法」住在同一个地方。调用方不需要记一串动作名称，能直接写 `cart.getState().add()`。为了看清数据发生的变化，第一步使用 Zustand 的 vanilla 入口。这里 vanilla 指可以独立于界面框架使用。

## 先读一遍动作，再拆开连续的括号

复制 `practice/04-state`，在副本目录用 Node.js 24 运行 `npm install`。保存下面内容为 `small.mjs`，执行 `node small.mjs`。

```js
import { createStore } from 'zustand/vanilla';

const cart = createStore((set) => ({
  count: 0,
  price: 30,
  add: () => set(s => ({ count: Math.min(2, s.count + 1) })),
  clear: () => set({ count: 0 })
}));

const first = cart.getState();
const stop = cart.subscribe((now, before) => {
  console.log('变化', before.count, now.count, now.count * now.price);
});
first.add();
first.add();
console.log('两次读取', first.count, cart.getState().count);
stop();
cart.getState().clear();
console.log('清空后', cart.getState().count, cart.getState().price);
```

`createStore` 接收负责准备初始内容的函数。Zustand 将更新用的 set 交给这个函数。`(set) => ({ ... })` 的圆括号里放对象，表示直接返回它。返回的内容里既有数字，也有两个函数。add 和 clear 就是可以调用的操作。

读不惯箭头嵌套时，可以将 add 那一项改写成以下普通函数。保留最后的逗号，后面还有 clear。

```js
add: function () {
  set(function (s) {
    const next = Math.min(2, s.count + 1);
    return { count: next };
  });
},
```

外层函数被使用者调用。内层函数交给 set。Zustand 提供当时的状态 s，函数算出想改变的部分。第一次看到 count 为 0，送回 `{ count: 1 }`。默认 set 会把这一层的键与原状态合并。price、add、clear 都保留。clear 知道目标是 0，所以可以直接传对象。

## 快照是一份当时的结果

subscribe 注册的函数先收到新状态 now，再收到旧状态 before。第一次加一，打印「变化 0 1 30」，第二次打印「变化 1 2 60」。

first 是最开始 `getState()` 返回的那一份对象。`first.add()` 能成功两次，因为这个函数通过 set 获取新状态。`first.count` 却仍然是原来的 0。再调用一次 `cart.getState()` 才拿到现有的 2。因此第三行会出现「两次读取 0 2」。stop 取消订阅后，清空仍会生效，最后打印「清空后 0 30」。

在 React 中也可以用 Zustand 的 create 创建供组件使用的 Hook，再用类似 `useCart(s => s.count)` 选择需要的部分，让组件随选中值变化。直接把启动时 getState 的值放进一份普通变量，不会令 React 自动订阅它。先掌握本例两个时刻的差别，再看 UI 绑定就容易了。

## 「只合并一层」会让什么消失

把下面几行追加到文件末尾再运行。它创建另一份独立的小例子。

```js
const ticket = createStore(() => ({
  row: { count: 1, price: 30 },
  currency: 'CNY'
}));
ticket.setState({ row: { count: 2 } });
console.log(ticket.getState().row.price, ticket.getState().currency);
```

输出 `undefined CNY`。外层有 row 和 currency。setState 合并外层时，收到的整个新 row 替换了旧 row。它不会进入里面寻找缺少的 price。原有 currency 留在外层，因此继续存在。

将刚才的 setState 那一行直接替换掉。要从新启动的程序开始运行，已经丢掉的价格不能靠复制空值找回。

```js
ticket.setState(s => ({ row: { ...s.row, count: 2 } }));
```

`...s.row` 先把旧行的字段展开，然后写入 count，后写的同名字段覆盖先写的。这次得到 `30 CNY`。如果把展开写在新 count 后面，数量又会被旧值 1 覆盖。遇到更深对象，对每一层要更新的路径都要处理好复制和覆盖关系。

<details>
<summary>预测　接着前面两次 add，在 stop 前再加一次。为什么可能打印「变化 2 2 60」？</summary>

当前写法始终返回一份新的局部对象，即使 count 仍为 2，合并后 store 仍产生新对象。订阅整个 store 能收到通知。只关心数量的逻辑可以先比较 `now.count === before.count` 后跳过。也可把内层改成 `s => s.count >= 2 ? s : { count: s.count + 1 }`，到上限时直接交回同一份状态。

</details>

[独立 store 的 API](https://zustand.docs.pmnd.rs/reference/apis/create-store)　·　[不可变更新与合并](https://zustand.docs.pmnd.rs/learn/guides/immutable-state-and-merging)

## 换个情况，自己判断

Zustand 初值为 { cart: { adult: 1, child: 2 }, theme: "light" }。用默认合并执行 set({ cart: { adult: 3 } })，之后怎样？

- **A**　theme 一定和 child 一起消失
- **B**　theme 仍在，cart.child 不再存在
- **C**　theme 和 child 都自动按原值保留

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 默认只浅合并最外一层。整个 cart 被新的对象替换，想保留 child 要在内部也复制已有字段。

**如果你选了 A**　没有指定整个状态替换。外层未提供的 theme 仍会保留。

**如果你选了 C**　这把浅合并当成了递归合并，嵌套对象的旧字段不会逐个自动补回。

</details>

---

**继续动手**　[同一个订阅测试，四种状态管理方案](../practice/04-state/README.md)　·　[独立完成一道变式](../practice/04-state/README.md#try-f0309)

**原始资料**　[zustand.docs.pmnd.rs](https://zustand.docs.pmnd.rs/learn/getting-started/introduction)

[← Vuex](vuex.md)　·　[专题目录](README.md)　·　[前端国际化 →](internationalization.md)
