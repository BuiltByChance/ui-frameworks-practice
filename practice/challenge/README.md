# 改错挑战 · 减掉一本以后，包邮提示还停留在上次

[专题首页](../../README.md)　·　[技术索引](../index.md)　·　[闭卷自测](../quiz.md)

**目标**　把库存、数量和金额的关系写成无副作用的状态转换，接回任一框架的购物车。

**实测**　Node.js 24。已验证初始实现触发失败，参考实现通过同一套 4 项检查。

## 先复现失败

工作目录 `practice/challenge`。运行环境为 Node.js 24，无需 npm 安装。初始文件特意保留了问题，第一次出现失败属于预期。只改 [work.cjs](work.cjs)，保留 [检查程序](check.cjs) 作为对照。

购物车满 3000 分包邮，手册每本 1200 分、库存 2，练习册每本 500 分、库存 3。数量连续变化时，差额提示偶尔比总价慢一次，点击重置后第一次购买的数量也变了。

```sh
node check.cjs
```

修好后用 `node check.cjs --answer` 对照。

## 写下预测后再改

1. 导出函数接收 `rows` 和 `{id,delta}`。参数均为已校验的练习数据，价格非负、数量合法，步长为正负整数。未知书号不改变任何数量。
2. 只修改匹配行，数量在 0 和库存上限之间。返回 `{rows,total,gap}`，总价和包邮差额均以分计，从**更新后**的行现算。单次跨过门槛和从门槛以上退回都要正确。
3. 初始数组可能仍用作重置基准。保留它及内部对象，未改变的行应继续复用。对输入进行冻结后，测试应该同样通过。

**[work.cjs](work.cjs)**

```js
'use strict';
module.exports = function update(rows, {id,delta}) {
  const total = rows.reduce((sum,r)=>sum+r.price*r.qty,0);
  const item = rows.find(r=>r.id===id);
  if (item) item.qty += delta;
  return {rows,total,gap:3000-total};
};
```

## 对照答案

<details>
<summary>先尝试自己修好，再展开看原因和参考代码</summary>

总价和包邮差额都是可以由现存行计算出的值。先对匹配项做成对的上限和下限处理，然后计算合计与差额。React 中可让更新函数只返回新的 rows，渲染时推导显示值。Vue 中可用 computed。Redux 可用选择器集中完成同一计算。这里给纯函数做测试，框架的浏览器交互另按正文验收。

**[answer.cjs](answer.cjs)**

```js
module.exports = function update(rows, {id,delta}) {
  const next = rows.map(row => {
    if (row.id !== id) return row;
    const qty = Math.max(0, Math.min(row.stock, row.qty + delta));
    return qty === row.qty ? row : {...row,qty};
  });
  const total = next.reduce((sum,r)=>sum+r.price*r.qty,0);
  return {rows:next,total,gap:Math.max(0,3000-total)};
};
```

</details>

## 再加一条测试

写一份正好 3000 分的输入，检查差额为零。接到 React 或 Vue 后再做一次「重排、减一本、重置」，确认使用书号作为稳定键。

[React 状态结构](https://react.dev/learn/choosing-the-state-structure)　·　[Vue 计算属性](https://vuejs.org/guide/essentials/computed.html)

**回到对应章节**　[01-react](../01-react/README.md)　·　[02-vue](../02-vue/README.md)　·　[03-angular](../03-angular/README.md)　·　[04-state](../04-state/README.md)

---

**全部文件**　[answer.cjs](answer.cjs)　·　[check.cjs](check.cjs)　·　[work.cjs](work.cjs)

[专题首页](../../README.md)　·　[技术索引](../index.md)　·　[闭卷自测](../quiz.md)
