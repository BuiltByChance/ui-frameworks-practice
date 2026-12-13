# Vue.js 怎样知道改一个数要更新哪些地方

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-vue/README.md)　·　[独立练习](../practice/02-vue/README.md#try-f0303)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[Node.js、npm、模块和 import](basics/modules.md)

**需要时回看**　[前端框架与库](ui-frameworks.md)　·　[JavaScript](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/javascript.md)　·　[DOM](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/dom.md)

给读者做一张 30 元的票。按「再选一张」，数量、合计、按钮能不能按都要跟着变。我们先把需求写成三条算式。数量 n 从 1 开始。合计是 n × 30。选到 2 张就不能再加。三处显示共用一个能改变的数字。

Vue 是用来组织和更新界面的 JavaScript 框架。学它的第一步，是看清一次**读取数据**和下一次**改变数据**之间有什么关系。先做一张票，再试着用两张票共用一套逻辑。本篇用 Vue 3。

## 第一步，找到要编辑和要打开的两个文件

把仓库的 `practice/02-vue` 复制一份。用 Node.js 24 在副本目录运行 `npm install`，下载 package.json 里列出的工具和 Vue。然后 `npm run dev`，保持这个终端开着，用浏览器访问 `http://127.0.0.1:8352/`。看到两本书就说明原项目能工作。接下来只改副本。

打开 index.html 找到 `<div id="app"></div>`。这是留给应用的一块空地方。下方的脚本标签让浏览器加载 main.js。这个文件有几行很关键。

```js
import { createApp } from 'vue';
import Cart from './Cart.vue';
createApp(Cart).mount('#app');
```

前两行分别请进 Vue 提供的 createApp 和我们自己的 Cart。花括号表示按导出的名字取出功能。`./` 从当前文件所在目录找。第三行先用 Cart 作为最外层组件创建应用，再调用 mount，把它放进 id 为 app 的元素。原文件还引入样式，保留即可。

把副本的 **Cart.vue 整个换成**下面内容。后缀 .vue 表示把一块界面的逻辑、模板和可选的样式放在同一个文件里。这里的 Vite 插件会把它翻译成浏览器能执行的代码。打开的是本机地址，直接打开 .vue 文件只会看到源文字。

```vue
<script setup>
import { ref, computed } from 'vue';

const n = ref(1);
const total = computed(() => n.value * 30);

function add() {
  if (n.value < 2) n.value = n.value + 1;
}
</script>

<template>
  <p>已选 {{ n }} 张</p>
  <output>合计 {{ total }} 元</output>
  <button :disabled="n >= 2" @click="add">再选一张</button>
</template>
```

保存后看页面。应当有 1 张、30 元。点按钮后，变为 2 张、60 元，按钮变灰。刷新回到 1。程序还没有把选择写入持久存储。

## 第二步，逐个认出两块代码里的符号

`<script setup>` 定义每次创建这块界面时要做的准备。顶层声明的名字可以在下面的 template 中使用。template 是模板，描述给定数据时有哪些元素、显示什么。两块代码中的花括号用途不同。

- `ref(1)` 做出一个对象，把 1 作为它当前保存的值。`const n` 让 n 一直指向这个对象。`n.value` 才是脚本里要读写的那个数。对象身份没变，内部保存的数可以变。
- `computed` 定义一个由其他数据算出的值，常叫计算属性。`() => n.value * 30` 是一个不用参数的函数，圆括号里空着。交给 Vue 的是这个函数，Vue 能在需要读 total 时执行它。脚本里要读金额可以用 `total.value`。
- `function add()` 定义加一的动作。小于号判断还能不能加。单等号先算右边，再把结果写回左边。`n.value = n.value + 1` 按「旧值 1 加 1，得到 2，覆盖旧值」读。
- 模板的 `{{ n }}` 把 n 当前的值放进文字。此处 n 和 total 都是模板中直接使用的顶层引用，Vue 帮我们取出了值，模板里免写 .value。这条简写不要随手套到普通 JavaScript 或嵌套数据上。
- `:disabled` 是 `v-bind:disabled` 的缩写，告诉 Vue 计算引号里的表达式，再把真假值绑定给按钮。`@click` 是 `v-on:click` 的缩写，意思是点击时调用 add。这里的 @ 和冒号都是模板语法。

做个小实验。把 `:disabled="n >= 2"` 改成 `disabled="false"`，刷新。按钮一开始就点不了。浏览器的 disabled 是布尔属性，写出来通常就表示开启禁用。冒号让 Vue 先求出真正的假值，才会得到可以点击的按钮。改回原写法继续。

## 第三步，跟一次点击从读取走到更新

把脚本中的 total 暂时拆成下面几行。打开控制台，在点击前后各看一次。

```js
const total = computed(() => {
  console.log('重算时的数量', n.value);
  return n.value * 30;
});
```

这次箭头右边是一组语句，需要 return 明确把金额交回去。打印只是观察工具，练完删掉。不要在求金额时顺手改数量。

| 发生了什么 | n.value | total 的情况 | 屏幕 |
| --- | ---: | --- | --- |
| 初始化引用 | 1 | 已有算法，等待需要时计算 | 还没显示 |
| 模板第一次读取 | 1 | 运行函数，读到 1，记下这次依赖，得到 30 | 1 张，30 元 |
| 点击进入 add | 1 | 还能沿用先前的结果 | 暂时仍是 1 张 |
| 写入 2 | 2 | 旧结果已过期，下次读取要重算 | Vue 安排更新 |
| 再渲染 | 2 | 读到 2，得到 60 | 2 张，60 元，禁用 |

Vue 在计算时记录「这个结果读过 n」，n 变化后就知道先前的结果可能过期。数据和使用它的界面之间这种能够随变化更新的关系，叫**响应式**。计算属性在依赖没变时还能复用先前的结果。脚本刚赋值时，已经可以读到新的 n.value，浏览器的文字可能还没有改。必须等 Vue 把本轮更新写入页面再量尺寸时，可以导入 nextTick，在异步函数中 `await nextTick()`。

再做一个故障。把 total 换成 `const total = n.value * 30;`。打开时两者都显示 30，点击后这一版金额会停在 30。因为初始化时已经算完，保留的只是普通数字，后来没人再执行乘法。改回 computed。

## 第四步，学会让两行共用一个组件

现在要售成人票和儿童票。先将副本 Line.vue 的全部内容改成下面这样。每一行只负责显示自己和发出「想再买一张」的请求。

```vue
<script setup>
defineProps({ ticket: Object });
const emit = defineEmits(['more']);
</script>

<template>
  <p>
    {{ ticket.name }}，已选 {{ ticket.qty }} 张
    <button :disabled="ticket.qty >= ticket.limit"
            @click="emit('more', ticket.id)">加一张</button>
  </p>
</template>
```

`defineProps` 在编译时声明从外面接收的输入。ticket 是我们取的输入名，Object 说明期待的是对象。`defineEmits` 声明能发出的组件事件，方括号列出事件名。它们是这类脚本里可用的编译器宏，写在这里由编译工具处理。`emit('more', ticket.id)` 发出事件，第一项是名称，第二项交出要改哪一张票。行本身没有决定库存策略。

再将 Cart.vue 换成以下内容。

```vue
<script setup>
import { ref, computed } from 'vue';
import Line from './Line.vue';

const tickets = ref([
  { id: 'a', name: '成人', price: 30, qty: 1, limit: 2 },
  { id: 'b', name: '儿童', price: 15, qty: 0, limit: 1 }
]);

function add(id) {
  const row = tickets.value.find(t => t.id === id);
  if (row && row.qty < row.limit) row.qty += 1;
}

const total = computed(() => {
  let sum = 0;
  for (const row of tickets.value) {
    sum = sum + row.price * row.qty;
  }
  return sum;
});
</script>

<template>
  <Line v-for="item in tickets" :key="item.id"
        :ticket="item" @more="add" />
  <output>合计 {{ total }} 元</output>
</template>
```

`[ ]` 装两条记录，每对花括号包一条。`v-for` 每轮从数组中取出一项，临时叫 item，分别创建一行。`:key` 给 Vue 稳定的标识，以后调换顺序时仍知道哪一行对应哪张票。`:ticket="item"` 把这条对象按约定好的名字传下去。省略冒号会传文字 item。

点儿童票，依次发生以下动作。

1. Line 发出 more，附上字符串 b。父组件写了 `@more="add"`，因此调用 add 时参数 id 等于 b。
2. find 逐个试，`t.id === id` 检查是否严格相等。第一项 a 不合，第二项 b 匹配，row 指向儿童票。找不到会得到 undefined。`&&` 要求左边成立才继续看右边，避免找不到时再取 qty。
3. 0 小于 1，`row.qty += 1` 把它改为 1。这里普通 ref 包着数组，Vue 也会追踪其中对象上读取过的属性。
4. 重算金额时，sum 依次是 0、30、45。儿童按钮禁用，成人按钮仍可点。再点成人，合计 75，两行都到上限。

配套书单把循环累加写成 reduce，单价改用分，还允许减少数量。找出书号、改数量、重算金额的次序完全可以沿用。

<details>
<summary>自己扩写　给两行增加一个共同的「全部清空」。清空后要保留两种票，还能继续购买。</summary>

给 Cart.vue 脚本增加下面的函数。

```js
function clearAll() {
  for (const row of tickets.value) row.qty = 0;
}
```

模板里加 `<button @click="clearAll">全部清空</button>`。从 75 元清空得到 0 元，两行仍显示，两个按钮都能点。再点儿童得到 15 元。如果把数组赋成空数组，组件连两种票的名称、单价和限制也失去了。

</details>

[计算属性](https://vuejs.org/guide/essentials/computed.html)　·　[组件输入](https://vuejs.org/guide/components/props.html)　·　[组件事件](https://vuejs.org/guide/components/events.html)　·　[列表和 key](https://vuejs.org/guide/essentials/list.html)

## 换个情况，自己判断

Vue 3 的普通脚本里写 const qty = ref(1)，模板用 {{ qty }}。在函数中希望对应文字变成 2，应怎么更新？

- **A**　qty.value = 2
- **B**　直接写 qty = 2
- **C**　只创建一个新的局部变量 const next = 2

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 脚本要给 ref 的 value 写新值。模板在这里能把顶层 ref 自动解开，二者写法有别。

**如果你选了 B**　此例中 qty 是 const 绑定，不能把它改指向另一个值，应该改包装中的内容。

**如果你选了 C**　模板没有使用 next，也没有把新值写入它正在追踪的 qty。

</details>

---

**继续动手**　[用 Vue 3 单文件组件维护同一份清单](../practice/02-vue/README.md)　·　[独立完成一道变式](../practice/02-vue/README.md#try-f0303)

**原始资料**　[vuejs.org](https://vuejs.org/guide/essentials/reactivity-fundamentals.html)

[← React](react.md)　·　[专题目录](README.md)　·　[Angular →](angular.md)
