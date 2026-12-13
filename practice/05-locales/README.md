# 05　切换语言时保留数量与币种

[← 上一章](../04-state/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-05)　·　[下一章 →](../06-components/README.md)

**验收目标**　能为两种语言组织资源、处理复数和金额，让显示规则变化而订单数值保持稳定。

**实测**　i18next 25、React Intl 7，检查中文和英文在 0、1、2 三种数量下的输出

<details>
<summary>本章文件 · 3 份</summary>

- [index.html](index.html)
- [main.jsx](main.jsx)
- [package.json](package.json)

</details>

## 先分离数值、币种、语言和地区

<a id="learn-f0310"></a>

**先读懂这一步**　[前端国际化](../../learn/internationalization.md)

<details>
<summary>先修回顾与原始资料 · 前端国际化</summary>

**前端国际化（i18n）**　国际化把界面语言、地区习惯和业务数据分开。除了翻译文本，日期、货币、数字分组及复数形式也要根据区域处理。

[MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl)　·　[独立练习](#try-f0310)

</details>

运行 `npm install`、`npm run dev`，打开 `http://127.0.0.1:8355/`。第一个按钮切换中英文，第二个循环数量。两行文字分别来自两套国际化实现。金额的币种始终为人民币。英语地区可能显示 CN¥，货币符号的文字差异并不表示做过汇率换算。

**[main.jsx](main.jsx)**

```jsx
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import i18next from 'i18next';
import {IntlProvider, FormattedMessage, FormattedNumber} from 'react-intl';

const messages={
  zh:{cart:'已选 {n} 本书'},
  en:{cart:'{n, plural, one {# book selected} other {# books selected}}'}
};
const i18n=i18next.createInstance();
async function init(){
  await i18n.init({lng:'zh',fallbackLng:'en',resources:{
    zh:{translation:{book_other:'已选 {{count}} 本书'}},
    en:{translation:{book_one:'{{count}} book selected',book_other:'{{count}} books selected'}}
  }});
  createRoot(document.querySelector('#app')).render(<App/>);
}
function App(){
  const [lang,setLang]=useState('zh');
  const [n,setN]=useState(1);
  const locale=lang==='zh'?'zh-CN':'en-US';
  const t=i18n.getFixedT(lang);
  return <IntlProvider locale={locale} messages={messages[lang]}>
    <main>
      <h1>i18n</h1>
      <button onClick={()=>setLang(lang==='zh'?'en':'zh')}>中 / EN</button>
      <button onClick={()=>setN((n+1)%3)}>0 → 1 → 2</button>
      <p id="a">{t('book',{count:n})}</p>
      <p id="b"><FormattedMessage id="cart" values={{n}}/></p>
      <output><FormattedNumber value={n*1250/100} style="currency" currency="CNY"/></output>
    </main>
  </IntlProvider>;
}
init();
```

业务层保存数量与整数分，显示层接收 locale 与 currency。不要解析格式化后的字符串再计算，也不要把翻译后的文案当作数据键。真实界面还需为标题、操作、表单错误以及可访问名称提供翻译。此处固定两枚实验按钮方便比较两行结果。

## i18next 的复数资源

<a id="learn-f0311"></a>

**先读懂这一步**　[i18next](../../learn/i18next.md)

<details>
<summary>先修回顾与原始资料 · i18next</summary>

**i18next**　i18next 用翻译键查找语言资源，并依据语言规则选择复数分支。传入的数量参数需要命名为 `count`。

[i18next.com](https://www.i18next.com/translation-function/plurals)　·　[独立练习](#try-f0311)

</details>

await init 后资源才可以使用。`getFixedT(lang)` 创建绑定到当前语言的翻译函数。`t('book',{count:n})` 依据语言规则挑选后缀并插入数字。英语的 1 命中 book_one，0 与 2 命中 book_other。中文只有 other 这一种基数类别。若把 count 改为 quantity，原来的规则无法自动匹配。fallbackLng 是找不到资源时的后备语言，不应代替补齐翻译。

## React Intl 使用 ICU 句子

<a id="learn-f0312"></a>

**先读懂这一步**　[react-intl](../../learn/react-intl.md)

<details>
<summary>先修回顾与原始资料 · react-intl</summary>

**react-intl（React Intl）**　React Intl 属于 FormatJS，借助 `IntlProvider` 传递语言环境和消息表，组件再根据消息标识和变量格式化内容。

[formatjs.github.io](https://formatjs.github.io/docs/react-intl/components/)　·　[独立练习](#try-f0312)

</details>

IntlProvider 让子组件共享 locale 和 messages。FormattedMessage 根据标识选择整句话，英语字符串里的 plural 让译者决定整句形式，井号引用数值。FormattedNumber 根据地区显示金额。这里同时使用两套方案仅为对照，实际页面选一套为主，避免相同提示的翻译重复维护。

## 自己增加空购物车提示

当 n 为 0 时，英文显示 No books yet，中文显示还没有选书。不能改变 1、2 的显示规则，也不能让金额变成 NaN。

<details>
<summary>参考修改</summary>

给 i18next 两种语言增加 book_zero。React Intl 英文 plural 增加 `=0 {No books yet}`，中文改成 `{n, plural, =0 {还没有选书} other {已选 # 本书}}`。保留 other 分支。对两个语言分别循环到 0 再切换，核对两行文案和金额。切语言不应在组件上更换会导致数量状态丢失的 key。

</details>

[i18next 复数](https://www.i18next.com/translation-function/plurals) · [React Intl 组件](https://formatjs.github.io/docs/react-intl/components/)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0310"></a>

### 前端国际化（i18n）

在已选两本时切换中文与英文，说明数量、金额、币种和符号哪些该变。

<details>
<summary>核对做法与结果</summary>

数量始终是 2，总额是 2500 分人民币。语言、数字分组、货币符号展示可变，不能把换语言当作汇率转换。再试 0 和 1，避免只翻译名词。

[回看讲解](#learn-f0310)

</details>

<a id="try-f0311"></a>

### i18next

给 i18next 的中英文资源加入空订单专用句子，覆盖 0、1、2 三种数量。

<details>
<summary>核对做法与结果</summary>

为零分支提供 book_zero，英文保留 book_one 和 book_other。调用 t 时传数值型 count。每次切换语言使用对应翻译函数，检查不会泄漏资源键或回落到错误语言。

[回看讲解](#learn-f0311)

</details>

<a id="try-f0312"></a>

### react-intl（React Intl）

为 react-intl 的消息加入精确零值分支，数值仍由状态传入。

<details>
<summary>核对做法与结果</summary>

在 ICU plural 中写 =0、one 和 other 分支，中文至少保留 other。FormattedMessage 传 values，FormattedNumber 单独格式化人民币。检查 n=0 时显示空提示且金额为零。

[回看讲解](#learn-f0312)

</details>

---

[← 上一章](../04-state/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-05)　·　[下一章 →](../06-components/README.md)
