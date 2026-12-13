# 06　用两套组件库实现同一个防重复提交按钮

[← 上一章](../05-locales/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-06)　·　[下一章 →](../07-element/README.md)

**验收目标**　通过统一状态驱动不同的组件 API，配置主题，检查键盘、禁用态与等待反馈。

**实测**　Ant Design 6、Material UI 7、React 19，Chrome 验证等待和库存上限

<details>
<summary>本章文件 · 3 份</summary>

- [index.html](index.html)
- [main.jsx](main.jsx)
- [package.json](package.json)

</details>

<a id="learn-f0411"></a>

**先读懂这一步**　[前端组件库](../../learn/ui-components.md)

<details>
<summary>先修回顾与原始资料 · 前端组件库</summary>

**前端组件库（UI Component Library）**　组件库将视觉规则与行为封装成有输入、事件和组合方式的组件。选型时要核对技术框架、交互需求、可访问性和主题能力。

[ant.design](https://ant.design/components/overview/)　·　[独立练习](#try-f0411)

</details>

安装后运行 `npm run dev` 并打开 `http://127.0.0.1:8356/`。安装命令为 `npm install`。初始有两本可借。点任一按钮，400 毫秒内另一个也应禁用。完成后数字只加 1。换另一个再借一本，两个按钮都应保持禁用。刷新可以重试。

**[main.jsx](main.jsx)**

```jsx
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button as AntButton, ConfigProvider} from 'antd';
import MuiButton from '@mui/material/Button';
import {createTheme,ThemeProvider} from '@mui/material/styles';

const color='#006455';
const theme=createTheme({palette:{primary:{main:color}}});

function App(){
  const [count,setCount]=useState(0);
  const [busy,setBusy]=useState(false);
  const disabled=busy||count>=2;
  function add(){
    if(disabled)return;
    setBusy(true);
    setTimeout(()=>{setCount(n=>Math.min(2,n+1));setBusy(false)},400);
  }
  return <main>
    <h1>同一份库存，两种按钮</h1>
    <ConfigProvider theme={{token:{colorPrimary:color}}}>
      <AntButton type="primary" disabled={disabled} loading={busy} onClick={add}>Ant 借阅</AntButton>
    </ConfigProvider>
    <ThemeProvider theme={theme}>
      <MuiButton variant="contained" disabled={disabled} onClick={add}>MUI 借阅</MuiButton>
    </ThemeProvider>
    <p role="status">{busy?'处理中':'已借 '+count+' 本'}</p>
  </main>;
}
createRoot(document.querySelector('#app')).render(<App/>);
```

## Ant Design 的主题与等待

<a id="learn-f0412"></a>

**先读懂这一步**　[Ant Design](../../learn/ant-design.md)

<details>
<summary>先修回顾与原始资料 · Ant Design</summary>

**Ant Design（antd）**　Ant Design 的 React 表单组件用字段名连接控件和表单状态，并通过规则描述字段校验。表单实例可用于读取或更新字段。

[ant.design](https://ant.design/components/form/)　·　[独立练习](#try-f0412)

</details>

在 ConfigProvider 中设置 colorPrimary，由范围内的主题组件读取。Button 的 type="primary" 表示视觉层级，如果要指定原生表单行为用 htmlType。loading 提供等待反馈，disabled 同时表达库存和进行中条件。换成真实请求后用 try/finally 负责解除等待状态，对失败给出文字提示，不能让超时之后的按钮永久转圈。

## Material UI 的组件变体

<a id="learn-f0413"></a>

**先读懂这一步**　[Material-UI](../../learn/mui.md)

<details>
<summary>先修回顾与原始资料 · Material-UI</summary>

**Material-UI（现称 Material UI，MUI）**　Material UI 是面向 React 的组件库。通过 `createTheme` 配置调色板、字体和组件默认规则，再由 `ThemeProvider` 向子树提供主题。

[mui.com](https://mui.com/material-ui/customization/theming/)　·　[独立练习](#try-f0413)

</details>

Material-UI 现称 Material UI，本章对应 @mui/material。createTheme 设置 palette.primary.main，ThemeProvider 提供给范围内的组件。variant="contained" 选择实心按钮，disabled 直接绑定共享状态。默认样式方案需要对应的 Emotion 依赖，这里都已写进 package.json。两种组件并排是为了验证同一需求在不同库的写法，不建议只为一个按钮把两套库都引入生产包。

## 改写题

给 add 加入失败分支，第一次调用在 400 毫秒后失败，第二次成功。等待时不能从另一个入口重复发起。失败后焦点应有可用去向且用户能知道是否已经扣减。

<details>
<summary>核对标准</summary>

把模拟请求包装成 Promise，第一次 reject。只在明确成功时更新 count，用状态记录错误，finally 恢复 busy。失败时 count 保持 0，两个按钮都可用。尝试用 Tab 和空格完成一次操作，状态文本应独立于颜色传递结果。生产服务还需在后端做幂等与库存约束。

</details>

[Ant Design Button](https://ant.design/components/button/) · [MUI Button](https://mui.com/material-ui/react-button/)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0411"></a>

### 前端组件库（UI Component Library）

更换按钮组件库时如何保留同一套借阅规则？用键盘与鼠标各走一遍。

<details>
<summary>核对做法与结果</summary>

将 count、busy 和上限检查留在共同父组件。两个按钮接受同一份禁用条件和操作，快速交替点击时不并发增加，完成后状态文字可读。到 2 本时两边都不能再借。

[回看讲解](#learn-f0411)

</details>

<a id="try-f0412"></a>

### Ant Design（antd）

只修改 Ant Design 按钮的主题颜色，并在请求过程中显示等待。

<details>
<summary>核对做法与结果</summary>

把目标按钮放入 ConfigProvider，调整 token.colorPrimary，绑定 loading 与 disabled。验证只影响该主题范围，完成时 loading 结束，达到上限仍禁用。

[回看讲解](#learn-f0412)

</details>

<a id="try-f0413"></a>

### Material-UI（现称 Material UI，MUI）

将 Material UI 按钮从 contained 换成 outlined，保持两套按钮主题主色相同。

<details>
<summary>核对做法与结果</summary>

在 createTheme 中设置 palette.primary.main，使用 ThemeProvider 和选定 variant。检查边框、文本、聚焦和禁用样式，同时用状态区呈现等待。不要从颜色推断业务是否可操作。

[回看讲解](#learn-f0413)

</details>

---

[← 上一章](../05-locales/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-06)　·　[下一章 →](../07-element/README.md)
