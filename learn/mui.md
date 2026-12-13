# Material UI（MUI）里颜色、输入和校验各归谁管

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/06-components/README.md)　·　[独立练习](../practice/06-components/README.md#try-f0413)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[前端组件库](ui-components.md)　·　[React](react.md)

借阅页有一个数字框。删空时要允许读者继续输入，同时在说明文字里提醒只能填 1 或 2。填好数字后可以申请。按钮用统一的深绿色，错误要有明确文字。今天我们既要改外观，又要让输入框能区分「没填」「填错」「符合要求」。

Material UI 是一套 React 界面组件。旧资料里会见到 Material-UI 这个名字。当前本例使用 `@mui/material` 第 7 版。这里的 Button 负责显示操作，TextField 负责组合标签、输入和提示。申请规则由我们定义，主题负责统一外观。

## 先让输入框可以清空

准备好 Node.js 24。复制 `practice/06-components`，在副本运行 `npm install`，把 main.jsx 换成以下内容。`npm run dev` 后打开 `http://127.0.0.1:8356/`。本项目已经列出了默认样式方案需要的 Emotion 依赖。

```jsx
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { createTheme, ThemeProvider } from '@mui/material/styles';

const theme = createTheme({
  palette: { primary: { main: '#006455' } }
});

function App() {
  const [draft, setDraft] = useState('1');
  const [receipt, setReceipt] = useState('未申请');
  const ok = draft === '1' || draft === '2';

  function submit(event) {
    event.preventDefault();
    if (!ok) return;
    const n = Number(draft);
    setReceipt('已申请 ' + n + ' 本');
  }

  return (
    <ThemeProvider theme={theme}>
      <form onSubmit={submit}>
        <TextField
          label="借阅数量"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          error={!ok}
          helperText={ok ? '每人最多两本' : '只接受 1 或 2'}
        />
        <Button type="submit" variant="contained" disabled={!ok}>申请</Button>
      </form>
      <p role="status">{receipt}</p>
    </ThemeProvider>
  );
}

createRoot(document.querySelector('#app')).render(<App />);
```

先按 Ctrl+A 或在 Mac 上按 Command+A 选中框里的 1，按退格。应当能留下空白，同时看到「只接受 1 或 2」。输入 2，提示恢复，按回车提交。收到「已申请 2 本」。再把输入改成 3，回执仍记着上一次成功的值。

## 沿一条按键看看发生了什么

`draft` 是草稿文本，初始值 `'1'` 带引号。`value={draft}` 规定当前要显示的文字。`onChange` 在输入发生变化时收到事件 e，`e.target` 指向发出事件的输入元素，`.value` 读出那一刻的文本。setDraft 把它交给 React，下一次渲染时再从 draft 显示。这种由状态决定输入值的写法叫受控输入。

`draft === '1' || draft === '2'` 只接受这两个字符串。空、3、01、1.5 和前后空格都不通过。这里的规则非常严格，是为了看清空值如何处理。真实页面可以先决定是否要允许空格。若每按一个键就强行对输入调用 Number，空字符串会得到 0，编辑中的「没填」容易变成看得见的 0。

`!ok` 表示把真假反转。ok 为假时，error 让输入呈现错误状态，helperText 指明如何改，disabled 禁用按钮。三项共用一个判断。`<form onSubmit={submit}>` 监听表单提交，包括适用情况下的回车提交。`event.preventDefault()` 阻止浏览器按默认方式跳转。处理函数仍检查一次 ok。只有此时才把合格的文字转成数字。

## 外观为什么可以独立换

createTheme 用配置对象创建主题。palette 是颜色组，primary 是主色系列，main 是它的主要色值。`<ThemeProvider theme={theme}>` 把这套值提供给包在内部的组件。左边 theme 是属性名，右边是上面创建的变量。

先把 `'#006455'` 改成 `'#7342ad'`。再把 `variant="contained"` 改为 `variant="outlined"`，比较有填色与只有边框的按钮。两次修改都不该影响可以提交哪些值。MUI 这个按钮的 `type="submit"` 对应原生表单行为。若同时学了 Ant Design，注意外观与表单行为在两套组件上的参数名不同。

<details>
<summary>独立改写　临时允许借三本，哪些地方必须保持一致？</summary>

可将 ok 改为 `['1', '2', '3'].includes(draft)`，即检查数组是否包含当前文本。同步改两种提示语，提交 3 时回执为「已申请 3 本」，输入 4 或空白时按钮禁用。需要按真实库存变更时，应另从业务数据取得上限，服务端也必须检查。

</details>

[输入框与错误提示](https://mui.com/material-ui/react-text-field/)　·　[按钮与变体](https://mui.com/material-ui/react-button/)　·　[主题色板](https://mui.com/material-ui/customization/palette/)

## 换个情况，自己判断

MUI 输入框允许编辑数量，合法值只有 1、2。用户暂时删空准备重输，希望显示提示，且不能提交。怎样保存输入最容易区分“没填”和数量零？

- **A**　每次 onChange 都把空字符串替成数字 1
- **B**　只把组件主题里的主色改成红色
- **C**　先保留原始字符串，判断非空后再转换和校验

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 空白本身是一种编辑状态。直接用 Number("") 会得到 0，提前丢失这个区别。

**如果你选了 A**　用户本意是暂时删掉，这会在还没选择时替他做出数量决定。

**如果你选了 B**　颜色可以提示，不能完成非空判断和提交条件检查。

</details>

---

**继续动手**　[用两套组件库实现同一个防重复提交按钮](../practice/06-components/README.md)　·　[独立完成一道变式](../practice/06-components/README.md#try-f0413)

**原始资料**　[mui.com](https://mui.com/material-ui/customization/theming/)

[← Ant Design](ant-design.md)　·　[专题目录](README.md)　·　[Element UI →](element-ui.md)
