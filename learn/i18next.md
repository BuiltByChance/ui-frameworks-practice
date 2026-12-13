# i18next 怎样从同一个键找到两种语言的整句话

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/05-locales/README.md)　·　[独立练习](../practice/05-locales/README.md#try-f0311)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Promise、then、await 和错误处理](basics/async.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[前端国际化](internationalization.md)

想在中文页面显示「已选 2 本书」，在英文页面显示「2 books selected」。直接把「已选」「2」「本书」三段分别翻译，英文的顺序就麻烦了。更好的办法是给这条消息取一个稳定的名字 book，中文和英文各准备整句，句子中为数量留一个位置。

i18next 是根据当前语言、消息名和数据寻找合适译文的库。把「找哪句」「填什么数」「如何选择复数」分开看，才能读懂字典里的下划线和双花括号。

## 先在终端看到查找结果

在 `practice/05-locales` 的副本中运行 `npm install`。用 Node.js 24 新建 `word.mjs`，执行 `node word.mjs`。先绕开页面，直接向字典问几遍。

```js
import i18next from 'i18next';

const i18n = i18next.createInstance();
await i18n.init({
  lng: 'zh',
  fallbackLng: 'en',
  resources: {
    zh: { translation: {
      book_other: '已选 {{count}} 本书'
    } },
    en: { translation: {
      book_one: '{{count}} book selected',
      book_other: '{{count}} books selected',
      reset: 'Reset'
    } }
  }
});

for (const lang of ['zh', 'en']) {
  const t = i18n.getFixedT(lang);
  for (const n of [0, 1, 2]) {
    console.log(lang, t('book', { count: n }));
  }
}
console.log(i18n.t('reset'));
console.log(i18n.t('unknown'));
```

import 从已安装的包取得 i18next。createInstance 单独创建一个实例，便于让这段练习拥有自己的设置。`await i18n.init(…)` 等它完成初始化，之后再查。`lng` 是起始语言。`fallbackLng` 说当这里找不到合适译文时接着去哪个语言找。resources 是我们手写的翻译字典。

## 拿一次英文调用手动查表

把双层循环当作两份菜单。外层先取 zh，再取 en。每一次 `getFixedT(lang)` 都取得一个固定使用该语言的翻译函数 t。内层依次把 0、1、2 叫作 n。假设走到 en 和 1。

1. `t('book', { count: 1 })` 要求找消息 book，并传入数值 1。第一个键叫 count，是这里复数选择需要的约定名称。右边叫 n 还是 quantity 可以由你决定。
2. 这一套英文规则把 1 归到 one，于是到 resources → en → translation 里找 book_one。translation 是默认的命名空间，可理解成放一组相关消息的抽屉。
3. 取出的字符串是 `'{{count}} book selected'`。字符串里的双花括号是这个库的插值标记。它把 count 的内容放到这个位置，得到「1 book selected」。
4. 下一个 n 为 2，切到 book_other。英文 0 也进 other。中文这三个整数都使用 other。

这几行是自己的代码输出的。部分版本会在前面多显示一条库本身的信息。

```text
zh 已选 0 本书
zh 已选 1 本书
zh 已选 2 本书
en 0 books selected
en 1 book selected
en 2 books selected
Reset
unknown
```

最后两行没有使用固定语言的 t，而是实例默认中文。中文缺 reset，备用的英文有，于是出现 Reset。两边都没有 unknown，在这里的默认配置中得到键名本身。看到页面出现内部名字时，先检查语言、命名空间、复数后缀和资源是否加载完成。

## 亲手造一个容易误诊的错误

只改调用处，把 `{ count: n }` 改成 `{ qty: n }`。这样并未按约定提供复数数量，本例又没有直接名为 book 的消息，输出会看到 book。字典里明明有 book_one，仍然没有按期望选中它。改回 count 后再看。另一个常见问题是从输入框得到字符串，先校验并转换为数字再交给复数规则。

配套 main.jsx 把 lang 和 n 放进 React 状态。每次重画时按新的语言再取得 t，保留已选数量。JSX 最外面的花括号是「执行这里的 JavaScript」，`{ count: n }` 是传给函数的对象，字典里的 `{{count}}` 才是文字替换位置。三个角色相邻时尤其容易看混。

<details>
<summary>自己扩写　英文 0 本要特别显示「No books selected」，1 本仍用单数，2 本仍用复数。</summary>

在 en 的 translation 下和 book_one 同级加 `book_zero: 'No books selected',`。保持 `t('book', { count: n })`。i18next 为 0 提供了专用消息的处理。检查英文三条以及中文三条，确保零值文案只影响要改的那句。

</details>

[变量替换](https://www.i18next.com/translation-function/interpolation)　·　[回退顺序](https://www.i18next.com/principles/fallback)　·　[初始化与 getFixedT](https://www.i18next.com/overview/api)

## 换个情况，自己判断

i18next 的英文资源设置了 books&#95;one 和 books&#95;other。现在有 2 本书，哪种调用让库按数量选择复数句式？

- **A**　把数量 2 单独存在变量里，调用 t("books")
- **B**　只取 books&#95;other，数量为 1 时手工删掉末尾字母
- **C**　t("books", { count: 2 })

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 把数字作为约定的 count 传入，库按对应语言的复数规则选消息。改用 1 就能比较两种句式。

**如果你选了 A**　函数没收到本次的数量，不能根据这个局部变量替你进行复数选择。

**如果你选了 B**　不同语言的复数形式和句子结构不同，固定取同一条无法覆盖这些规则。

</details>

---

**继续动手**　[切换语言时保留数量与币种](../practice/05-locales/README.md)　·　[独立完成一道变式](../practice/05-locales/README.md#try-f0311)

**原始资料**　[i18next.com](https://www.i18next.com/translation-function/plurals)

[← 前端国际化](internationalization.md)　·　[专题目录](README.md)　·　[react-intl →](react-intl.md)
