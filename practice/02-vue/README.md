# 02　用 Vue 3 单文件组件维护同一份清单

[← 上一章](../01-react/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-02)　·　[下一章 →](../03-angular/README.md)

**验收目标**　能从 createApp 装配父子组件，用 props、emit、ref 和 computed 建立单向的交互路径。

**实测**　Vue 3.5、Vite 7，Chrome 检查数量边界、计算属性和重置

<details>
<summary>本章文件 · 7 份</summary>

- [cart.css](cart.css)
- [Cart.vue](Cart.vue)
- [index.html](index.html)
- [Line.vue](Line.vue)
- [main.js](main.js)
- [package.json](package.json)
- [vite.config.js](vite.config.js)

</details>

<a id="learn-f0303"></a>

**先读懂这一步**　[Vue.js](../../learn/vue.md)

<details>
<summary>先修回顾与原始资料 · Vue.js</summary>

**Vue.js（Vue）**　Vue 用响应式数据配合模板描述视图。组件渲染时会追踪读取的响应式值，值变化后框架安排更新相关视图。

[vuejs.org](https://vuejs.org/guide/essentials/reactivity-fundamentals.html)　·　[独立练习](#try-f0303)

</details>

Node.js 24 下执行 `npm install`、`npm run dev`，访问 `http://127.0.0.1:8352/`。无需先做 React 章。先把两行商品渲染出来，手册单价 1200 分、上限 2，练习册 500 分、上限 3。初始各为 1、0。

[入口](main.js) 负责创建应用并挂载到 #app。浏览器不能直接执行 .vue 文件，[Vite 配置](vite.config.js) 引入插件编译 template 与 script。若模块解析错误，先确认已安装插件且构建命令在本章目录运行。

## 子组件只描述意图

**[Line.vue](Line.vue)**

```vue
<script setup>
defineProps({item:{type:Object,required:true}});
const emit=defineEmits(['adjust']);
</script>
<template>
  <article>
    <strong>{{ item.name }}</strong>
    <button :aria-label="'减少'+item.name" :disabled="!item.qty"
      @click="emit('adjust',item.id,-1)">−</button>
    <span>{{ item.qty }}</span>
    <button :aria-label="'增加'+item.name" :disabled="item.qty>=item.stock"
      @click="emit('adjust',item.id,1)">+</button>
  </article>
</template>
```

`:disabled` 是动态绑定，`@click` 是事件监听。`disabled="false"` 这样的静态布尔属性只要出现就可能禁用按钮，应传入真正的布尔表达式。defineProps 声明从父组件接收 item。defineEmits 声明 adjust，触发时附带书号与增量。事件不会像原生点击那样自动沿祖先组件一直冒泡，直接父组件要监听并处理。

## 父组件管理数量与总价

**[Cart.vue](Cart.vue)**

```vue
<script setup>
import {ref,computed} from 'vue';
import Line from './Line.vue';
function initial(){
  return [
    {id:'a',name:'设计手册',price:1200,stock:2,qty:1},
    {id:'b',name:'练习册',price:500,stock:3,qty:0}
  ];
}
const rows=ref(initial());
const total=computed(()=>rows.value.reduce((sum,item)=>sum+item.price*item.qty,0));
function change(id,step){
  const row=rows.value.find(r=>r.id===id);
  if (row) row.qty=Math.max(0,Math.min(row.stock,row.qty+step));
}
function reset(){ rows.value=initial(); }
</script>
<template>
  <main>
    <h1>购书清单</h1>
    <Line v-for="item in rows" :key="item.id" :item="item" @adjust="change" />
    <output>合计 {{ (total/100).toFixed(2) }} 元</output>
    <button @click="reset">重置</button>
  </main>
</template>
```

`ref(initial())` 在脚本中通过 .value 读写。模板顶层引用能自动解包，所以模板中直接读取 rows 即可。默认的深层响应性会追踪这里访问的数组项属性，父组件在 change 里修改 row.qty 后，computed 依赖失效，再次读取会重新计算。不要在计算属性里发请求或继续写状态。

初始是 12.00 元，手册加到 2 本得到 24.00 元，练习册加三本达到 39.00 元。手册减两本剩 15.00 元。重置必须回到 12.00 元。`initial()` 每次创建新的数组和对象，避免重置取回已经被改过的初始对象。

## 变化时机与独立练习

把 old = row.qty 留在普通局部变量，后续对 old 的读取不会自动变为新数量。若需要观察 DOM 更新之后的元素尺寸，可以在变更后 await nextTick()，不要假定事件函数内页面文字已经同步刷新。

增加「还可购买多少本」。初始值应为 4，本例全部加满后为 0，清零手册后为 2。

<details>
<summary>核对</summary>

父组件声明 `const remaining = computed(() => rows.value.reduce((n,r)=>n+r.stock-r.qty,0))`。模板额外显示 `{{ remaining }}`。对照重置前后的值，若数量能改而剩余量不变，检查是否在 computed 外把 qty 提前提取成了普通数字。最终执行 `npm run build` 检查模板可编译。

</details>

[响应式基础](https://vuejs.org/guide/essentials/reactivity-fundamentals.html) · [Props](https://vuejs.org/guide/components/props.html) · [组件事件](https://vuejs.org/guide/components/events.html) · [计算属性](https://vuejs.org/guide/essentials/computed.html)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0303"></a>

### Vue.js（Vue）

Vue 子组件增加一个清空本行的按钮。它不应直接给传入的 item.qty 赋值。

<details>
<summary>核对做法与结果</summary>

通过 emit 把编号和数量变化交给父组件，父级更新 ref。用 computed 重新推导总价，并用 :disabled 绑定布尔值。只清空目标行，重置后两行都恢复初值。

[回看讲解](#learn-f0303)

</details>

---

[← 上一章](../01-react/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-02)　·　[下一章 →](../03-angular/README.md)
