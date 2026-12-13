# 前端组件库交给你一个按钮，你还要写哪一半

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/06-components/README.md)　·　[独立练习](../practice/06-components/README.md#try-f0411)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[前端框架与库](ui-frameworks.md)　·　[React](react.md)　·　[状态管理](state-management.md)

同一个借书页面有两个入口，顶部「立即借阅」和底部「再借一本」。点其中一个后，两边都需要等待。书架上只剩两本，借到第二本后就不能再点。现在设计师交给你一套已经画好、可以直接使用的按钮。它凭什么知道另一个按钮刚被点击了？

**组件库**是一组可以在不同页面使用的界面部件，例如按钮、输入框、选择器和对话框。每种部件有约定的输入、事件、样式和交互。给它什么参数、它会在什么时候调用你，这些公开约定合称组件的 API。业务知道借了多少本，按钮知道怎样把「现在不能按」表现出来。两边通过约定合作。

## 先自己写一个能复用的按钮

在 `practice/06-components` 的练习副本里用 Node.js 24 运行 `npm install`，将 main.jsx 替换为以下内容，执行 `npm run dev`。浏览器访问 `http://127.0.0.1:8356/`。

```jsx
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

function BorrowButton({ label, busy, full, onBorrow }) {
  return (
    <button type="button" disabled={busy || full} onClick={onBorrow}>
      {busy ? '请稍等' : label}
    </button>
  );
}

function App() {
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const full = count >= 2;

  function borrow() {
    if (busy || full) return;
    setBusy(true);
    setTimeout(() => {
      setCount(old => old + 1);
      setBusy(false);
    }, 800);
  }

  return (
    <main>
      <BorrowButton label="立即借阅" busy={busy} full={full} onBorrow={borrow} />
      <p role="status">已借 {count} 本</p>
      <BorrowButton label="再借一本" busy={busy} full={full} onBorrow={borrow} />
    </main>
  );
}

createRoot(document.querySelector('#app')).render(<App />);
```

`<BorrowButton … />` 是我们定义的 React 组件，首字母大写。函数参数里花括号取出四项输入，label 是按钮文字，busy 表示在等结果，full 表示已借满，onBorrow 是想借书时要通知的函数。返回的 `<button>` 是浏览器真正能操作的原生按钮。`type="button"` 防止日后放进表单时意外执行表单提交。

`busy || full` 两项只要有一个为真，按钮就禁用。`busy ? '请稍等' : label` 表示正在等就显示等待文字，否则显示对应入口的标题。`onClick={onBorrow}` 传入函数本身，留给点击时执行。写成 `onBorrow()` 就会在正在生成按钮时调用。

## 两个入口为什么会一起变化

两个组件都从同一个 App 接收 busy 和 full。App 用 useState 保存数量和等待标记。点一个按钮就调用 borrow。开头的判断防止已经在等或已经借满时继续。`setBusy(true)` 请求标记等待。定时器模拟 800 毫秒后得到成功答复。它的函数先根据旧数量加一，再解除等待。真正接入服务时要以实际答复为准，本地按钮也不能替服务端做库存判断。

| 时刻 | count | busy | 两个按钮 |
| --- | ---: | --- | --- |
| 打开 | 0 | 假 | 都能按 |
| 刚点顶部 | 0 | 真 | 都写着请稍等，禁用 |
| 第一次结束 | 1 | 假 | 各自恢复原文 |
| 又点底部并等结束 | 2 | 假 | 虽然不忙了，但已满，仍禁用 |

`role="status"` 标明这段文字是变化中的状态信息，让使用辅助技术的读者有机会获知更新。再试一遍只用 Tab 移到按钮，用空格或回车操作。要有文字反馈，也要验证键盘能用。

## 换成现成组件库时怎么读文档

先找文档中「禁用」「加载中」「触发什么事件」「在表单中是什么行为」的示例。找到对应输入后，只替换 BorrowButton 返回的那部分。看看两个入口能否继续通过同一张表。Ant Design 和 Material UI 都能渲染按钮，主按钮的外观配置却有不同名字。若只是照抄样式示例，考察不到等待和超量。

<details>
<summary>设计题　把 busy 搬进 BorrowButton，让每个按钮自己记，点击顶部会发生什么？</summary>

两个实例各有一份状态。顶部正在等时，底部那份仍是假，用户可能再次发起借阅。把代表同一次业务处理的状态留在共同父组件。按钮各自的鼠标悬停等外观细节可以由各自管理。

</details>

[组件怎样接收输入](https://react.dev/learn/passing-props-to-a-component)　·　[事件处理函数](https://react.dev/learn/responding-to-events)

## 换个情况，自己判断

组件库的按钮支持 loading 和 disabled。已经显示加载中，还想保证重复请求只产生一份订单。哪项仍然需要另外设计？

- **A**　提交中的操作流程与服务端防重约定
- **B**　把按钮文案翻成两种语言就能自动防重
- **C**　改成更大的按钮并给它加一个图标

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 按钮能表达当前状态并减少误点。多个窗口与网络重试还要靠业务接口识别同一次操作。

**如果你选了 B**　文字资源与订单持久化是不同环节。

**如果你选了 C**　外观变化不提供重复请求的识别依据。

</details>

---

**继续动手**　[用两套组件库实现同一个防重复提交按钮](../practice/06-components/README.md)　·　[独立完成一道变式](../practice/06-components/README.md#try-f0411)

**原始资料**　[ant.design](https://ant.design/components/overview/)

[← react-intl](react-intl.md)　·　[专题目录](README.md)　·　[Ant Design →](ant-design.md)
