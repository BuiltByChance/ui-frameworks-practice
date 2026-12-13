# MobX 在哪一步知道金额用到了数量

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/04-state/README.md)　·　[独立练习](../practice/04-state/README.md#try-f0307)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[状态管理](state-management.md)

手机上有两个显示。一个显示「合计 30 元」，另一个显示「成人票」。改票名时合计无需重算。改数量时金额要跟着变。要不要自己写一份「哪些变量影响哪些显示」的表？MobX 可以在程序运行时，根据计算过程**实际读过哪些可观察属性**建立这种联系。

## 先做一张会自己算钱的票

在 `practice/04-state` 的副本用 Node.js 24 运行 `npm install`，新建 `watch.mjs`，运行 `node watch.mjs`。我们用终端里的打印代替金额显示。

```js
import { makeAutoObservable, reaction } from 'mobx';

class Ticket {
  name = '成人';
  count = 1;
  price = 30;

  constructor() {
    makeAutoObservable(this);
  }

  get amount() {
    return this.price * this.count;
  }

  rename(text) {
    this.name = text;
  }

  add() {
    this.count = Math.min(2, this.count + 1);
  }

  changePrice(value) {
    this.price = value;
  }
}

const t = new Ticket();
console.log('起点', t.amount);
const stop = reaction(
  () => t.amount,
  (now, before) => console.log('变化', before, '到', now)
);

t.rename('标准票');
t.add();
t.add();
t.changePrice(25);
stop();
t.changePrice(20);
console.log('终点', t.amount);
```

`class Ticket` 定义一类对象的组成。name、count、price 是每张票自己保存的字段。`new Ticket()` 按这个定义创建一份对象，创建时会执行 constructor，这个特殊方法叫构造函数。`this` 代表正在创建或正在调用方法的那一份票。

`get amount()` 定义一个读取属性时运行的函数，叫取值器。外面写 `t.amount` 就会按需取得结果。不要再加 `()`，否则相当于把 30 当函数去调用。与它对照，rename 是普通方法，`t.rename('标准票')` 中的圆括号把新名字交给 text。

`makeAutoObservable(this)` 请 MobX 根据成员的写法推断用途。在这个简单类中，一般字段成为可观察的数据，取值器成为派生计算，修改用的普通方法能够作为动作执行。动作可以包住一组相关修改，让观察者看到这组变化结束后的结果。

## 理解 reaction 的两个参数

将上面的 reaction 按逗号拆开。第一个函数没有参数，返回我们真正关心的东西。它执行时读取 amount，金额计算又去读 price 和 count。第二个函数在跟踪结果发生变化时做事，这里打印新旧金额。默认第一次运行第一个函数是为了取得起点，不调用第二个函数。需要一开始也执行第二个函数，可在两个函数之后补第三项 `{ fireImmediately: true }`。

| 动作 | 哪些值变了 | 观察金额会打印什么 |
| --- | --- | --- |
| 创建订阅 | 记下金额 30 | 默认不输出 |
| 改名 | name | 金额没读名字，不输出 |
| 第一次加票 | count 从 1 到 2 | 变化 30 到 60 |
| 第二次加票 | 达上限，count 仍为 2 | 不输出 |
| 改单价 | price 变成 25 | 变化 60 到 50 |
| 调 stop 后改价 | price 变成 20 | 不再订阅。最后手动读取为 40 |

这里能区分两步。第一步是依赖变化让某项计算需要重新检查。第二步是结果变化才调用相应效果。比如仅跟踪 `() => t.amount >= 20`，30、60、50 都达到标准，第二个函数就不会为这些变化打印。

## 让它失去联系，再找回来

把 `const saved = t.amount;` 放在 reaction 的上一行，把第一个函数改成 `() => saved`，重新运行。中间两次「变化」都消失了。saved 是读出来的一份数字 30。MobX 在运行跟踪函数时只看到一个普通数字，没看到从 t 读属性的动作。把读取放回第一个函数就恢复。类似地，把关键读取挪到后来才执行的定时器里，也不会被本次同步执行追踪。

如果已经会把 count 和 price 放入函数，这里最重要的新知识就是**读取发生的时间和位置**。配套的 mobx.mjs 还把金额单位换成分。它通过 reaction 记录一次变化，在离开页面或不再需要时调用 stop，以免一直做无用的工作。

<details>
<summary>动手改　想同时跟踪名字和金额，第一次改名时应该出现什么？</summary>

把第一个函数换为 `() => t.name + ' ' + t.amount`。第一次运行的旧结果是「成人 30」，改名后变为「标准票 30」。两次总价相同，但字符串已经不同。下一次加票从「标准票 30」变成「标准票 60」。这次是第一个函数主动读了 name。

</details>

[自动推断可观察属性](https://mobx.js.org/observable-state.html)　·　[动作如何合并一组更新](https://mobx.js.org/actions.html)　·　[reaction 与取消观察](https://mobx.js.org/reactions.html)

## 换个情况，自己判断

MobX 的 autorun 同步读取 cart.total，total 的计算读取可观察的 qty 与 price。现在只改了它从没读取的备注，且没有其他影响。会因这项修改重新运行吗？

- **A**　会，因为读取 total 就等于读取对象的全部字段
- **B**　不会，备注不在所追踪的依赖里
- **C**　会，只要同一对象有任何字段被改

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 自动追踪看的是同步执行读取了哪些可观察数据。只改无关备注不会使这条计算失效。

**如果你选了 A**　计算只读取了数量和价格，备注不参与总额。

**如果你选了 C**　把对象整体当成了一个订阅目标，本题追踪的是实际读取的属性和计算。

</details>

---

**继续动手**　[同一个订阅测试，四种状态管理方案](../practice/04-state/README.md)　·　[独立完成一道变式](../practice/04-state/README.md#try-f0307)

**原始资料**　[mobx.js.org](https://mobx.js.org/understanding-reactivity.html)

[← Redux](redux.md)　·　[专题目录](README.md)　·　[Vuex →](vuex.md)
