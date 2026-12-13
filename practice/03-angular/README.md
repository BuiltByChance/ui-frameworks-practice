# 03　用 Angular 的信号与模板控制流重建购物车

[← 上一章](../02-vue/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-03)　·　[下一章 →](../04-state/README.md)

**验收目标**　独立注册根组件，使用 signal、computed、属性绑定和事件绑定，能解释一次按钮点击为何改变合计。

**实测**　Angular 20、TypeScript 5.9、Vite 7，运行时模板编译与 Chrome 行为检查

<details>
<summary>本章文件 · 5 份</summary>

- [cart.css](cart.css)
- [index.html](index.html)
- [main.ts](main.ts)
- [package.json](package.json)
- [tsconfig.json](tsconfig.json)

</details>

<a id="learn-f0304"></a>

**先读懂这一步**　[Angular](../../learn/angular.md)

<details>
<summary>先修回顾与原始资料 · Angular</summary>

**Angular**　Angular 将界面组织为组件。信号用函数调用读取当前值，`computed` 会追踪计算过程中实际读取的信号，按需计算派生值。

[angular.dev](https://angular.dev/guide/signals)　·　[独立练习](#try-f0304)

</details>

本章使用 Node.js 24。运行 `npm install`、`npm run check`、`npm run dev` 后访问 `http://127.0.0.1:8353/`。为了把机制放进一个文件，示例显式引入模板编译器，直接用 Vite 演示 JIT。它不包含 Angular CLI 项目完整的预编译、模板类型检查与生产优化。真实应用可用官方 CLI 建项目，保留组件的业务逻辑与模板。

## 先让模板找到正确组件

**[main.ts](main.ts)**

```ts
import '@angular/compiler';
import {Component,signal,computed,provideZonelessChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import './cart.css';

const initial=[
  {id:'a',name:'设计手册',price:1200,stock:2,qty:1},
  {id:'b',name:'练习册',price:500,stock:3,qty:0}
];

@Component({
  standalone:true,selector:'book-cart',
  template:`
    <main>
      <h1>购书清单</h1>
      @for (item of rows(); track item.id) {
        <article>
          <strong>{{ item.name }}</strong>
          <button [attr.aria-label]="'减少'+item.name"
            [disabled]="item.qty===0" (click)="change(item.id,-1)">−</button>
          <span>{{ item.qty }}</span>
          <button [attr.aria-label]="'增加'+item.name"
            [disabled]="item.qty>=item.stock" (click)="change(item.id,1)">+</button>
        </article>
      } @empty { <p>购物车为空</p> }
      <output>合计 {{ (total()/100).toFixed(2) }} 元</output>
      <button (click)="reset()">重置</button>
    </main>`
})
class Cart {
  readonly rows=signal(initial);
  readonly total=computed(()=>this.rows().reduce((sum,item)=>sum+item.price*item.qty,0));
  change(id:string,step:number){
    this.rows.update(rows=>rows.map(item=>item.id===id
      ? {...item,qty:Math.max(0,Math.min(item.stock,item.qty+step))}
      : item));
  }
  reset(){ this.rows.set(initial); }
}
bootstrapApplication(Cart,{providers:[provideZonelessChangeDetection()]}).catch(console.error);
```

阅读顺序从文件底部开始。bootstrapApplication 选择独立根组件 Cart，选择器 book-cart 对应 [页面](index.html) 上的宿主元素。组件元数据声明模板。示例为 Angular 20 显式启用无 Zone 变更检测，绑定事件与模板读取的信号能通知 Angular 更新。

模板中的 `{{ item.name }}` 显示文字。`[disabled]` 写 DOM 属性，`[attr.aria-label]` 写明确的属性值，`(click)` 绑定事件。`@for` 用 track item.id 把数据和视图身份关联。即便所有行的数量都变成 0，数组仍有两项，@empty 也不会触发。它表示集合为空，不表示商品总数量为零。

## 状态和派生值分开

`rows()` 读取信号，`rows.set(value)` 重置，`rows.update(fn)` 根据上一版产生下一版。`computed` 追踪它读取的信号，按需得出结果。把 update 改成只修改数组对象本身并原样返回，引用相同可能不触发依赖更新。保留不可变更新，使复位基准 initial 不受污染。模板不要写成 `total`，那样引用的是函数本身。

用手册加一次、练习册加三次、手册减两次、重置的顺序，核对金额为 24.00、39.00、15.00、12.00 元。达到上限后加号应禁用，归零后减号禁用。执行 `npm run build` 与 `npm run preview`，复核实际产物。tsc 通过只代表这里的 TypeScript 文件完成检查，不能代替打开浏览器验证模板。

## 改写题

加一个「只看已选」复选框，不改变 rows。两行数量都为零时，勾选后应进入 @empty。取消勾选要恢复两行。

<details>
<summary>参考做法</summary>

添加 `only = signal(false)` 和 `shown = computed(() => this.only() ? this.rows().filter(r => r.qty > 0) : this.rows())`。模板中 `<input type="checkbox" #filter (change)="only.set(filter.checked)">`，把 @for 的数据源换成 `shown()`。金额计算仍基于 rows。若直接对 rows 过滤并写回，被隐藏的书将不能再找回。

</details>

[独立应用启动](https://angular.dev/api/platform-browser/bootstrapApplication) · [Signals](https://angular.dev/guide/signals) · [模板控制流](https://angular.dev/guide/templates/control-flow) · [无 Zone 配置](https://angular.dev/api/core/provideZonelessChangeDetection)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0304"></a>

### Angular

在 Angular 中增加只显示已选商品的切换状态。隐藏未选行后，总价还能正确变化吗？

<details>
<summary>核对做法与结果</summary>

用 signal 保存开关，computed 从 rows() 和开关推导显示列表，@for 按稳定编号跟踪。总价始终来自完整 rows()。取消最后一件后列表变空，关闭过滤能重新看到它。

[回看讲解](#learn-f0304)

</details>

---

[← 上一章](../02-vue/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-03)　·　[下一章 →](../04-state/README.md)
