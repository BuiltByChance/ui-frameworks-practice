# 07　在 Vue 2 旧项目中维护 Element UI

[← 上一章](../06-components/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-07)

**验收目标**　定位 Element UI 的加载顺序和双向绑定，修复异步提交读到新数量的问题。

**实测**　Vue 2.7.16 与 Element UI 2.15.14，本地浏览器验证数量、等待与提交快照

<details>
<summary>本章文件 · 2 份</summary>

- [index.html](index.html)
- [package.json](package.json)

</details>

<a id="learn-f0414"></a>

**先读懂这一步**　[Element UI](../../learn/element-ui.md)

<details>
<summary>先修回顾与原始资料 · Element UI</summary>

**Element UI**　Element UI 是面向 Vue 2 的组件库，常用于已有管理后台。使用 Vue 3 时可评估同一生态中的 Element Plus。

[ElemeFE/element](https://github.com/ElemeFE/element)　·　[element-plus.org](https://element-plus.org/en-US/)　·　[独立练习](#try-f0414)

</details>

本章只用于维护历史代码。Vue 2 已结束常规维护。Element UI 对应 Vue 2。Vue 3 项目要评估 Element Plus 等适配方案，迁移时应逐项核对组件 API 与样式。不要把这个演示发布成互联网业务服务。

运行 `npm install --ignore-scripts` 和 `python -m http.server 8357 --bind 127.0.0.1`，打开 `http://127.0.0.1:8357/`。先加载主题，再加载带模板编译器的 Vue 2 构建和组件库，最后创建实例。若控件变成普通标签，先核对脚本顺序和版本。若有交互但没有样式，检查 CSS 及其字体资源。

**[index.html](index.html)**

```html
<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Element UI 旧项目</title>
<link rel="stylesheet" href="node_modules/element-ui/lib/theme-chalk/index.css">
<div id="app">
  <h1>借阅额度</h1>
  <el-input-number v-model="qty" :min="0" :max="2"></el-input-number>
  <el-button type="primary" :disabled="qty===0 || busy" :loading="busy"
    @click="confirm">申请</el-button>
  <p role="status">{{message}}</p>
</div>
<script src="node_modules/vue/dist/vue.min.js"></script>
<script src="node_modules/element-ui/lib/index.js"></script>
<script>
new Vue({
  el:'#app',
  data(){return {qty:1,busy:false,message:'未提交'}},
  methods:{
    confirm(){
      const requested=this.qty;
      if(this.busy || !Number.isInteger(requested) || requested<1 || requested>2)return;
      this.busy=true;
      setTimeout(()=>{this.message='已申请 '+requested+' 本';this.busy=false},350);
    }
  }
});
</script></html>
```

`v-model` 保持输入值与 qty 同步。`:min`、`:max` 传入数值，`:loading` 和 `:disabled` 绑定状态。点击时先检查整数范围，再把当时的数量保存在 requested。350 毫秒内即使修改输入，回执仍应引用那次申请时的值。按钮只控制演示的交互，真正提交应再次验证每次请求。

## 练习

先把数量降到 0，申请按钮禁用。加到 2，再试增加应达到上限。让页面在等待期间禁用数量输入。另试把 completed 回调中的 requested 换成 this.qty，观察等待时修改数量造成的错位。

<details>
<summary>参考修改</summary>

在 el-input-number 上增加 `:disabled="busy"`。提交前保留快照，异步完成时根据服务端回执确认实际数量。分别检查空输入、0、1、2 和连续点击。迁移到 Vue 3 时，先把这份行为表复用到新组件，不能只换包名就宣布迁移成功。

</details>

[Element UI 项目](https://github.com/ElemeFE/element) · [Vue 2 维护状态](https://v2.vuejs.org/eol/) · [Element Plus](https://element-plus.org/en-US/)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0414"></a>

### Element UI

在旧版 Element UI 表单里点提交后立即改数量，要求收据始终对应点击时的数值。

<details>
<summary>核对做法与结果</summary>

提交开始时保存当前值快照，busy 时绑定控件的 :disabled，结束时用快照更新回执并恢复按钮。检查 Vue 2 和 Element UI 的加载顺序，不能直接套用 Element Plus 示例。

[回看讲解](#learn-f0414)

</details>

---

[← 上一章](../06-components/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-07)
