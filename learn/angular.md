# Angular 里一对括号怎样把按钮、数据和页面接起来

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/03-angular/README.md)　·　[独立练习](../practice/03-angular/README.md#try-f0304)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[TypeScript 类型、联合、泛型与可选值](basics/types.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[Node.js、npm、模块和 import](basics/modules.md)

**需要时回看**　[前端框架与库](ui-frameworks.md)　·　[TypeScript](https://github.com/BuiltByChance/frontend-engineering-review/blob/main/learn/typescript.md)

我们要做的事是从一张 30 元的票开始。多选一次变成两张，达到上限，按重置又回到一张。这一页可以先画成三个框。

```text
按钮  ──点击──→  执行动作，修改记住的数量
                       ↓
文字和按钮属性  ←──  读数量，算出金额和能否再买
```

Angular 是用 TypeScript 等技术开发应用的框架。它让你用**组件**把数据、行为和屏幕上的一块区域联系起来。我们先只认识一个组件。数据和动作写在一个类里，界面写在模板里。这里的类可以理解成规定「每份组件要保存什么、能做什么」的定义，实例是按这份定义创建出的具体对象。

## 先让一张静态票出现在页面上

复制本仓库的 `practice/03-angular` 目录作为练习副本。在副本打开终端，用 Node.js 24 运行 `npm install`。安装完成后，将 main.ts 的内容换成以下代码。保存，执行 `npm run check` 检查 TypeScript，再执行 `npm run dev`，在浏览器打开 `http://127.0.0.1:8353/`。

```ts
import '@angular/compiler';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  standalone: true,
  selector: 'book-cart',
  template: `
    <h1>选票</h1>
    <p>{{ n }} 张</p>
    <output>合计 {{ n * 30 }} 元</output>
    <button>多选一张</button>
  `
})
class Cart {
  n = 1;
}

bootstrapApplication(Cart, {
  providers: [provideZonelessChangeDetection()]
}).catch(console.error);
```

预期是「1 张」「合计 30 元」和一个暂时没有反应的按钮。先把 n 改成 2，保存并刷新，可以看到 60 元。改回 1。

从屏幕向代码倒着找。

1. index.html 中的 `<book-cart></book-cart>` 预留了显示区域。这个名字来自配置的 selector。把 selector 单独改成别的名字，会导致启动时找不到对应元素。
2. `class Cart { n = 1; }` 定义 Cart。创建对象时，每份对象有一个起始值为 1 的字段 n。字段是对象里有名字的一项数据。
3. `@Component(…)` 写在类的上方，叫装饰器，给这个类附加 Angular 需要的信息。小括号里的大括号围住一份配置对象。`standalone: true` 表示可以独立使用这个组件。键和值用冒号隔开，各项用逗号隔开。
4. template 两侧看起来像短撇号的符号是反引号，在 TypeScript 里可包住跨行文本。里面的 `{{ n }}` 由 Angular 解释为「读取当前组件实例的 n 放到文字里」，`{{ n * 30 }}` 会先做乘法。这叫插值。
5. `bootstrapApplication` 启动应用，指定 Cart 作为根组件。providers 给应用提供一项变更检测配置，也就是告诉它用哪种方式得知需要更新。本例采用 Angular 20 的无 Zone 配置，后面会用事件和信号明确通知它。`.catch(console.error)` 表示启动失败时把错误写进控制台。

开头三行负责加载这些能力。第一行没有 from，也没有要接收的变量名，导入是为了执行模块的初始化。这里用编译器在运行时处理模板，让整份例子能放在一页。官方 CLI 的完整工程还会在构建期完成更多工作。`npm run check` 在这个小工程里只检查 TypeScript，不能替你发现所有模板错误。

## 再把「按一下」接到数量上

将 main.ts 整个替换为下方版本。先验证两次动作，再研究括号。

```ts
import '@angular/compiler';
import {
  Component, signal, computed, provideZonelessChangeDetection
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  standalone: true,
  selector: 'book-cart',
  template: `
    <p>已选 {{ n() }} 张</p>
    <output>合计 {{ total() }} 元</output>
    <button [disabled]="n() >= 2" (click)="add()">多选一张</button>
    <button (click)="reset()">重置</button>
  `
})
class Cart {
  readonly n = signal(1);
  readonly total = computed(() => this.n() * 30);

  add() {
    this.n.update(old => Math.min(old + 1, 2));
  }

  reset() {
    this.n.set(1);
  }
}

bootstrapApplication(Cart, {
  providers: [provideZonelessChangeDetection()]
}).catch(console.error);
```

**先看类的四个成员。** `signal(1)` 创建一个可以读取和更新的信号。把信号想成自带读写方法、能让使用者知道变化的一格数据。在这里成员 n 保存的是信号本身。`n()` 调用它读取当前的数字。之前 n 是一个普通的数字，所以用法不同。

`readonly` 限制我们把 n 这个字段换成另一个信号，仍能通过原信号的 set 和 update 改内部的值。`this` 指当前这份 Cart 对象。模板直接写 n，类的方法里用 `this.n` 找到它。

`computed` 创建通过计算得到的信号。`() => this.n() * 30` 是一个没有参数的函数。读取 total 时 Angular 可以执行它，记下它用到了哪个信号。依赖未变时可以重用结果。没有保存一份需要手动同步的金额。

add 和 reset 都是方法，也就是对象能调用的函数。知道要回到几张时用 `set(1)`。需要根据旧数量计算时用 update，传入的函数收到旧数字 old，返回新的数字。`Math.min(3, 2)` 返回较小的 2，所以即使其他代码直接调用 add 也不会突破上限。

**再看模板中的三个方向。**

| 写法 | 读法 | 数据往哪里去 |
| --- | --- | --- |
| `{{ total() }}` | 取金额写进文字 | 组件到页面 |
| `[disabled]="n() >= 2"` | 方括号指向要设置的属性，右边算出真或假 | 组件到按钮 |
| `(click)="add()"` | 左边括号里的 click 是事件，右边括号调用方法 | 按钮到组件 |

点击时第一次 update 收到 1，送回 2。模板读过 n，金额计算也读过它。下一次更新画面时，2 × 30 得到 60，2 ≥ 2 成立，按钮禁用。如果用程序模拟点击，等到目标文字出现再做断言。点击刚返回时，新的画面可能尚未写到页面中。点重置后，set 把 1 放回，金额和禁用状态都从这个值再算出来。

试着只把模板里的 `total()` 改成 `total`。后者取到函数对象，页面无法按预期显示金额。再看两个括号各自的作用，改回去。若忘了为事件右侧的 add 加括号，代码只取到方法本身，动作不会发生。

## 从一张变成一列

恢复上一节的可用代码，在 class Cart 的开括号后面加入下面三个成员，原来的先保留。这次每行都要记自己的数量。

```ts
readonly rows = signal([
  { id: 'a', name: '成人票', qty: 1, price: 30 },
  { id: 'b', name: '儿童票', qty: 0, price: 15 }
]);

readonly amount = computed(() =>
  this.rows().reduce((sum, row) => sum + row.qty * row.price, 0)
);

more(id: string) {
  this.rows.update(list => list.map(row =>
    row.id === id ? { ...row, qty: Math.min(2, row.qty + 1) } : row
  ));
}
```

把 template 两个反引号中间的全部内容换成下面一段。

```html
@for (item of rows(); track item.id) {
  <p>
    {{ item.name }} {{ item.qty }} 张
    <button (click)="more(item.id)" [disabled]="item.qty >= 2">加一张</button>
  </p>
} @empty {
  <p>没有票种</p>
}
<output>合计 {{ amount() }} 元</output>
```

`@for` 表示反复显示括号后面那一块。`item of rows()` 每次从数组取一条记录，叫 item。`track item.id` 告诉 Angular 用稳定的编号认出这一行，即使次序改变也能对应上。`@empty` 在数组完全没有条目时才用到。两种票的数量恰好都为 0，仍有两行。

点第二行时，`more(id: string)` 的 id 收到文字 b。冒号后面的 string 是 TypeScript 对参数类型的说明。update 把原数组交给 list。map 生成一份新数组，每一项按 `条件 ? 成立时取这个 : 否则取那个` 处理。a 不匹配，沿用原对象。b 匹配，`...row` 先把旧字段复制过来，然后用新 qty 覆盖旧数量。这样新数组有新的身份，信号的默认相等性比较就能识别变化。只改原数组内部再交回原数组，依赖可能得不到更新。

reduce 从最后那个 0 开始累加。成人票贡献 1 × 30，sum 到 30。儿童票贡献 1 × 15，sum 到 45。再点第二行得到 60 元，第二行按钮禁用。配套购书项目把每行上限也改成了一个字段，并把单价改用分保存。

<details>
<summary>独立改写　只对第二行允许买三张，要改几处？如何证明修改完整？</summary>

给两条记录分别加 `limit: 2` 和 `limit: 3`。按钮判断改成 `item.qty >= item.limit`，方法里也改成 `Math.min(row.limit, row.qty + 1)`。第二行点三次应从 30 元依次到 45、60、75 元，此时第二行才禁用。第一行还能再加一次，最后合计 105 元。只改按钮会看到它还能按但数量不再增长。只改方法，第三次点击的入口会先被禁用。

</details>

[组件的组成](https://angular.dev/guide/components)　·　[绑定动态值](https://angular.dev/guide/templates/binding)　·　[循环和跟踪](https://angular.dev/guide/templates/control-flow)　·　[启动独立应用](https://angular.dev/api/platform-browser/bootstrapApplication)

## 换个情况，自己判断

Angular 组件把 qty 声明为 signal(1)。模板用 &#91;disabled&#93;="qty() &gt;= 2"。调用 qty.update(n =&gt; n + 1) 后怎样判断？

- **A**　按钮永远禁用，因为属性右侧只是一段文字
- **B**　数量仍为 1，因为没有调用 document.querySelector
- **C**　qty() 读到 2，2 &gt;= 2 成立，按钮被禁用

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** update 根据旧值写入新值。模板读取当前信号，用比较得到的布尔值控制 disabled 属性。

**如果你选了 A**　方括号让 Angular 对属性表达式求值。这里的引号界定表达式，并不把整段当成固定文字。

**如果你选了 B**　模板建立了数据到元素属性的关系，更新信号后无需手工寻找这个按钮。

</details>

---

**继续动手**　[用 Angular 的信号与模板控制流重建购物车](../practice/03-angular/README.md)　·　[独立完成一道变式](../practice/03-angular/README.md#try-f0304)

**原始资料**　[angular.dev](https://angular.dev/guide/signals)

[← Vue.js](vue.md)　·　[专题目录](README.md)　·　[状态管理 →](state-management.md)
