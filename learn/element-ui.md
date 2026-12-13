# Element UI 旧页面里，为什么申请一本却收到两本的回执

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/07-element/README.md)　·　[独立练习](../practice/07-element/README.md#try-f0414)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)

**需要时回看**　[Vue.js](vue.md)　·　[前端组件库](ui-components.md)

有人报告「提交时我明明选的是 1，等回执的时候把下一次想借的数量调成 2，结果回执写着 2」。问题可能出在读取数量的时刻。要查清它，先读懂一个旧项目中的输入控件，再给按钮接上延迟回执。

这里使用 **Vue 2.7 与 Element UI 2**，用于维护旧代码。Vue 2 已结束常规维护。Vue 3 对应的 Element Plus 有自己的使用方式。下面的写法仅用于本机练习，避免把示例当作新项目的线上模板。

## 先让数值在两个地方一起更新

用 Node.js 24 在 `practice/07-element` 的副本内执行 `npm install --ignore-scripts`。这一步把页面所需文件安装在该目录的 node_modules 中。新建 `first.html`，保留原来的 index.html 对照。

```html
<!doctype html>
<meta charset="utf-8">
<link rel="stylesheet" href="node_modules/element-ui/lib/theme-chalk/index.css">
<div id="app">
  <span>申请本数</span>
  <el-input-number v-model="qty" :min="0" :max="2" label="申请本数"></el-input-number>
  <p>此刻框里是 {{ qty }} 本</p>
  <el-button type="primary" :disabled="!valid || busy"
             :loading="busy" @click="confirm">申请</el-button>
  <p role="status">{{ receipt }}</p>
</div>

<script src="node_modules/vue/dist/vue.min.js"></script>
<script src="node_modules/element-ui/lib/index.js"></script>
<script>
new Vue({
  el: '#app',
  data() {
    return { qty: 1, busy: false, receipt: '未申请' };
  },
  computed: {
    valid() {
      return Number.isInteger(this.qty) && this.qty >= 1 && this.qty <= 2;
    }
  },
  methods: {
    confirm() {
      if (!this.valid || this.busy) return;
      const requested = this.qty;
      this.busy = true;
      setTimeout(() => {
        this.receipt = '这次申请 ' + requested + ' 本';
        this.busy = false;
      }, 2000);
    }
  }
});
</script>
```

在同一目录运行 `python -m http.server 8357 --bind 127.0.0.1`。打开 `http://127.0.0.1:8357/first.html`。先把数值调到 0，按钮禁用。调回 1 时又能申请。加到 2 后不能继续增加。

## 按加载顺序读

link 引入组件样式，包含按钮和加减控件的外观。两个外部脚本先加载带模板编译能力的 Vue 2 构建，再加载 Element UI。最后 `new Vue({ … })` 创建负责这块页面的实例。el 选择 id 为 app 的容器。这里把模板直接放进 HTML，所以为自定义元素写完整的开始和结束标签，避免浏览器把后面的标签误当成它的内容。

`data()` 返回初始对象。qty 是输入框当前值，busy 表示上一次申请是否还在等待，receipt 放回执。`this.qty` 在这个实例的方法中读数量。`computed` 下的 valid 会根据它重新判断。Number.isInteger 检查是否为整数，两个 `&&` 表示三个条件要同时成立。数量删空时也要防住无效输入。

`v-model="qty"` 把两件事写在了一起。将 qty 交给数字控件显示，控件发来新数值时再更新 qty。Vue 2 这类组件常按 value 和 input 约定配合。`:min="0"` 的冒号说明 0 是数值表达式，`@click` 等待点击。`:loading` 控制等待外观，`:disabled` 控制能否启动下一次提交。它们有不同职责。

## 把等待时间放大，看清两种数量

点击申请会进入 methods 里的 confirm。忙碌或无效时提前 return。`const requested = this.qty` 在这一刻读出数字，保存在这一次调用自己的局部变量中。定时器 `2000` 的单位是毫秒，约两秒后才运行箭头指向的函数。箭头函数沿用外面 confirm 的 this，也能读到当时保留的 requested。

| 操作 | 当前 qty | 这次的 requested | 应显示的回执 |
| --- | ---: | ---: | --- |
| 选 1 并提交 | 1 | 1 | 未申请，按钮显示等待 |
| 两秒内改成 2 | 2 | 1 | 仍在等待 |
| 等到结束 | 2 | 1 | 这次申请 1 本 |

把 `'这次申请 ' + requested` 中的 requested 换成 `this.qty`，刷新后重复。此时回执错误地写成 2 本。因为等到显示时才读输入框，读到的是下一次草稿。修复时还原 requested。实际请求应使用服务器确认的数量，并按各次请求对应回执。

<details>
<summary>改写　等待期间不允许改数量，但仍然希望在等待结束后继续编辑，该把条件放在哪？</summary>

给 el-input-number 再加 `:disabled="busy"`，保留提交瞬间的 requested。点击后测试输入框、加号、减号均无法修改，结束后恢复。只禁用提交按钮控制的是重复提交，另一个输入组件仍然可以编辑。

</details>

[旧版数字输入控件](https://github.com/ElemeFE/element/blob/dev/examples/docs/en-US/input-number.md)　·　[Vue 2 组件事件](https://v2.vuejs.org/v2/guide/components-custom-events.html)　·　[Vue 2 维护说明](https://v2.vuejs.org/eol/)

## 换个情况，自己判断

Vue 2 与 Element UI 表单提交时是 1 本。等回执过程中用户把下一次输入改成 2。怎样确保本次回执仍显示 1？

- **A**　延迟回调里重新读取当前 v-model
- **B**　给输入框换一个较大的最大值
- **C**　用提交时保存的数量显示回执

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 先读出这次申请的数量。之后输入控件可以继续变化，延迟回调仍能使用保存的数字或服务确认的值。

**如果你选了 A**　届时控件已经是下一次的 2，取到的时刻错了。

**如果你选了 B**　限制可输入范围无法把两次申请的时间点分开。

</details>

---

**继续动手**　[在 Vue 2 旧项目中维护 Element UI](../practice/07-element/README.md)　·　[独立完成一道变式](../practice/07-element/README.md#try-f0414)

**原始资料**　[ElemeFE/element](https://github.com/ElemeFE/element)　·　[element-plus.org](https://element-plus.org/en-US/)

[← Material-UI](mui.md)　·　[专题目录](README.md)
