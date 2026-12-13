# 前端国际化 i18n 为何光翻译按钮还不够

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/05-locales/README.md)　·　[独立练习](../practice/05-locales/README.md#try-f0310)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[JavaScript](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/javascript.md)

书店只有一个订单。数量 1 本，单价 1250 分，购买时刻固定。把页面切到英文，并没有发生第二次购买。哪些东西应该跟着变，哪些必须保持原样？

先把业务事实写在纸上，旁边留一栏专门写给人看的样子。1250 是一件商品的价格，单位是人民币分。人民币是这个订单使用的货币。用英文阅读并不会把它自动兑换成美元。

**国际化**是让同一程序能根据语言和地区选择消息、数字、日期等呈现方式。internationalization 首尾 i、n 之间有 18 个字母，常缩写成 i18n。为某种语言地区实际制作合适的内容叫本地化。locale 是用来表示语言、地区等偏好的标识。`zh-CN` 和 `en-US` 是两种常见写法。

## 先把金额交给浏览器

在浏览器打开空白页，开发者工具切到控制台，逐行输入。也可以把代码存成 `locale.mjs` 用 Node.js 24 运行。

```js
const cents = 1250;
const books = 2;
const yuan = cents * books / 100;

for (const locale of ['zh-CN', 'en-US', 'de-DE']) {
  const money = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'CNY'
  });
  console.log(locale, money.format(yuan));
}
console.log('计算仍用', cents * books);
```

`const` 给数据取名。`*` 先做乘法，`/ 100` 把总分数换成元，得到数字 25。for 每次从方括号的列表里取一个地区标识。`Intl` 是 JavaScript 内置的一组国际化工具。`new Intl.NumberFormat(…)` 按要求创建一个可以重复使用的数字格式化器。

第一个参数选语言地区，第二个参数用花括号包住选项。style 选择货币显示，currency 指定货币代码。`money.format(25)` 返回供阅读的字符串。在常见环境里会看到类似 ¥25.00、CN¥25.00 和 25,00 后跟货币符号的写法。符号宽度、空格等会因地区数据版本而异。最后一行仍是 2500 分。

试着把输出当数字再加一。`money.format(25) + 1` 很可能在文字末尾拼了一个 1。正确顺序是先在原始数值上计算，最后一步格式化。不要去掉货币符号再猜逗号是小数点还是分组符。

## 同一时刻为什么是两天

在上一个实验后加上这段。这里故意固定使用同一个中文地区，只改变时区。

```js
const instant = new Date('2025-01-01T00:30:00Z');
for (const zone of ['Asia/Shanghai', 'America/Los_Angeles']) {
  const fmt = new Intl.DateTimeFormat('zh-CN', {
    timeZone: zone, dateStyle: 'medium', timeStyle: 'short'
  });
  console.log(zone, fmt.format(instant));
}
```

T 把日期和时间隔开，末尾 Z 表示用 UTC 标明这个时刻。timeZone 决定换到哪个地区的当地钟表。东八区是 1 月 1 日 08:30，洛杉矶在这个冬季时刻是上一年 12 月 31 日 16:30。dateStyle 和 timeStyle 决定文字的详略。不能只根据「界面是中文」就决定订单在哪个时区结算。

## 再解决「1 本」和「2 本」

```js
const rules = new Intl.PluralRules('en-US');
for (const n of [0, 1, 2]) {
  const category = rules.select(n);
  const word = category === 'one' ? 'book' : 'books';
  console.log(category, n, word);
}
```

先读比较式。三个等号判断类别是不是字符串 one。问号后面是成立时选的词，冒号后面是不成立时的词。英文这三个数量依次进入 other、one、other。这个分支只适用于我们刚写的英文例子。语言可能用更多类别，词序也会变化。翻译时给译者一条带数量位置的完整消息，让每种语言安排自己的语序。

下两篇分别用 i18next 和 react-intl 管理整条消息。检查一张订单的第一步是切换语言前后记录原始数量、价格和时刻。接着试 0、1、2，再试没有翻译的键。数字和日期格式正确不代表每个文案都有对应语言。

<details>
<summary>迁移题　有位英文用户希望以美元支付，在格式化器里换成 USD 可以完成吗？</summary>

只换 currency 会改变显示币种，并继续把原数值 25 当成传入的金额。真正的币种转换需要业务侧给出报价、币种、精度和生效条件，再由显示代码格式化新金额。展示偏好和交易事实应当分开保存。

</details>

[数字格式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat)　·　[日期和时区](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)　·　[复数类别](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules)

## 换个情况，自己判断

同一张收据从中文切换成英文，数字仍是 1234.5，货币仍是人民币。除了翻译标题，还要考虑哪件事？

- **A**　只把原数字字符串放到每种语言的最开头
- **B**　按语言区域格式化金额并明确货币
- **C**　把人民币金额自动换算成同数值的美元

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 小数位、分组与货币显示规则都要看所选格式。显示语言改变不等于金额或货币单位改变。

**如果你选了 A**　不同语言的词序和数值表示并不相同，需要给消息和格式器保留重排空间。

**如果你选了 C**　汇率与货币选择是另外的业务决定，切换界面语言没有提供兑换依据。

</details>

---

**继续动手**　[切换语言时保留数量与币种](../practice/05-locales/README.md)　·　[独立完成一道变式](../practice/05-locales/README.md#try-f0310)

**原始资料**　[MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl)

[← Zustand](zustand.md)　·　[专题目录](README.md)　·　[i18next →](i18next.md)
