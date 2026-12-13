# react-intl 如何让 React 组件在语言切换后保留数量

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/05-locales/README.md)　·　[独立练习](../practice/05-locales/README.md#try-f0312)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[前端国际化](internationalization.md)　·　[React](react.md)

想做一个中英文购书页。点「加一本」后显示两本，切到英文仍然是两本，合计仍然是 25 元人民币。我们需要一份购买数据、两套消息，以及一个知道当前选用哪一套的地方。

React Intl 是 FormatJS 中给 React 用的国际化工具。先把它的三个组件当成分工。IntlProvider 把语言和字典提供给里面的组件。FormattedMessage 找一句话并填入数据。FormattedNumber 按语言地区显示数字。

## 先把这三个角色放到一个文件里

用 Node.js 24 在 `practice/05-locales` 的练习副本运行 `npm install`。将副本 main.jsx 全部换成以下内容，再执行 `npm run dev`，访问 `http://127.0.0.1:8355/`。

```jsx
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { IntlProvider, FormattedMessage, FormattedNumber } from 'react-intl';

const messages = {
  zh: { cart: '已选 {n} 本书' },
  en: { cart: '{n, plural, one {# book selected} other {# books selected}}' }
};

function App() {
  const [lang, setLang] = useState('zh');
  const [n, setN] = useState(1);
  const locale = lang === 'zh' ? 'zh-CN' : 'en-US';

  return (
    <IntlProvider locale={locale} messages={messages[lang]}>
      <button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>中 / EN</button>
      <button onClick={() => setN(old => old + 1)}>+1</button>
      <button onClick={() => setN(0)}>0</button>
      <p><FormattedMessage id="cart" values={{ n }} /></p>
      <output>
        <FormattedNumber value={n * 1250 / 100} style="currency" currency="CNY" />
      </output>
    </IntlProvider>
  );
}

createRoot(document.querySelector('#app')).render(<App />);
```

最后一行找到页面上 id 为 app 的容器，请 React 把 App 组件放进去。`useState('zh')` 记住语言，`useState(1)` 记住数量。每个调用给出一对值，方括号把它们分别交给「本次读到的值」和「请求更改的函数」。

`lang === 'zh' ? 'zh-CN' : 'en-US'` 在两个字符串里选一个。下面的 `messages[lang]` 则是拿变量的值当键。lang 为 en 时等于 `messages.en`。IntlProvider 把这份消息和 locale 提供给其内部组件。这种跨过中间层向后代提供配置的机制称为上下文。

## 分三个阶段读一串花括号

将这一行单独拿出来看。

```jsx
<FormattedMessage id="cart" values={{ n }} />
```

外层 `values={…}` 表示给组件的 values 传入 JavaScript 表达式。表达式本身是对象 `{ n }`，简写展开为 `{ n: n }`。假设已买两本，就传入 `{ n: 2 }`。id 指向当前语言字典中叫 cart 的消息。

读取英文 cart 字符串后，接下来由消息格式规则解释。这种写法叫 ICU MessageFormat。`{n, plural, ...}` 按变量 n 的复数类别选分支。`one {…}` 对应这里的一本，`other {…}` 包含零本、两本等。分支中的井号会显示按本地规则格式化的数量。中文句子只放一个 `{n}` 就够了。不要把另一种库的双花括号直接复制进这份字典。

## 按一个固定顺序验收

| 操作 | 应该看到的消息 | 合计的数值 |
| --- | --- | ---: |
| 刚打开 | 已选 1 本书 | 12.50 |
| 切英文 | 1 book selected | 12.50 |
| 加一本 | 2 books selected | 25.00 |
| 清成 0 | 0 books selected | 0.00 |
| 切回中文 | 已选 0 本书 | 0.00 |

加一本按钮把函数交给 setN，old 是之前的值。切语言只调用 setLang。更新以后 App 重新计算两项配置，保留自己的数量。货币始终指定 CNY。若切语言时把保存数量的 App 也按新 key 重新创建，数量可能回到初始值。

配套完整项目同时使用 i18next 和 React Intl 是为了对照两种消息写法。独立做一页时用上面一套就能工作。遇到英文只有空白，依次核对当前 messages 的键、id、values 里的变量名和控制台报告的格式错误。

<details>
<summary>独立改写　英文零本时整句变成「Your cart is empty」，仍然显示零元。</summary>

把英文 cart 改为 `'{n, plural, =0 {Your cart is empty} one {# book selected} other {# books selected}}'`。`=0` 是精确匹配这个数的分支。先清成 0，再加一、加一，依次确认空车、单数、复数。金额组件继续接收数值表达式，不要把 n 换成提示文字。

</details>

[ICU 消息的参数与复数分支](https://formatjs.github.io/docs/core-concepts/icu-syntax/)

## 换个情况，自己判断

React 页面切换 react-intl 的 locale 和 messages，希望计数仍保留。哪种设计最容易保持当前购买数量？

- **A**　每次切换都用新的 key 重新创建保存数量的组件
- **B**　让同一位置的组件继续使用同一份数量状态
- **C**　把“已买两本”作为唯一存储再从译文中提取数量

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 存储数字，把翻译和格式化当成显示步骤。切换语言只改变如何呈现数字。

**如果你选了 A**　主动改变组件身份通常会重置其局部状态，导致数量回到初值。

**如果你选了 C**　语言一变，文字顺序和写法也可能改变。直接保存数量更适合计算。

</details>

---

**继续动手**　[切换语言时保留数量与币种](../practice/05-locales/README.md)　·　[独立完成一道变式](../practice/05-locales/README.md#try-f0312)

**原始资料**　[formatjs.github.io](https://formatjs.github.io/docs/react-intl/components/)

[← i18next](i18next.md)　·　[专题目录](README.md)　·　[前端组件库 →](ui-components.md)
