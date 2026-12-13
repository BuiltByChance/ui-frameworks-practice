# Ant Design 从按钮到表单，怎样拿到一份合格的输入

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/06-components/README.md)　·　[独立练习](../practice/06-components/README.md#try-f0412)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[前端组件库](ui-components.md)　·　[React](react.md)

先做一张借阅申请表。数量要是 1 或 2。空白要有提示，错误时不提交，点击后显示收到几本。Ant Design 是 React 组件库，安装的包叫 antd。这里会用到按钮、数字输入框和表单。先跑通它们协作的过程，再给按钮改颜色。

## 先找出点按钮时谁来收集数字

复制 `practice/06-components`，在副本用 Node.js 24 执行 `npm install`。将副本中的 main.jsx 换成以下代码，执行 `npm run dev`，用浏览器打开 `http://127.0.0.1:8356/`。

```jsx
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Form, InputNumber, ConfigProvider } from 'antd';

function App() {
  const [message, setMessage] = useState('还没有申请');

  function receive(values) {
    setMessage('已申请 ' + values.qty + ' 本');
  }

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#006455' } }}>
      <Form initialValues={{ qty: 1 }} onFinish={receive}>
        <Form.Item
          label="数量"
          name="qty"
          rules={[
            { required: true, message: '请填写数量' },
            { type: 'integer', min: 1, max: 2, message: '只能填整数 1 或 2' }
          ]}
        >
          <InputNumber />
        </Form.Item>
        <Button type="primary" htmlType="submit">申请借阅</Button>
      </Form>
      <p role="status">{message}</p>
    </ConfigProvider>
  );
}

createRoot(document.querySelector('#app')).render(<App />);
```

import 后的大括号一次取出包中的四个组件。`<Form.Item>` 的点表示从 Form 这个名字上取出它提供的表单项组件。一个 Item 包住输入框，规定在表单中它叫什么、要满足什么条件。label 是给读者看的字，name 是提交时程序读的键。你可以把标签换成「要几本」，只要 name 还是 qty，下面的 `values.qty` 就能照常工作。

## 把一次提交分成三步

**登记。** `initialValues={{ qty: 1 }}` 外层花括号表示 JSX 进入 JavaScript，内层 `{ qty: 1 }` 是一个只有一项数据的对象。名称能和 Form.Item 的 qty 对上，所以打开时输入框有一个 1。带 name 的表单项会协调子控件的值和变化事件。这里不必再额外用一份 useState 保存相同数量。

**校验。** rules 的方括号表示多条规则组成的数组。required 表示需要填值。下一条要求整数并限制范围。我们刻意让输入框能输入 3，用来观察提交时的检查。只在控件上限制点击加号，不能说明其他输入路径也符合业务要求。

**通过之后。** `htmlType="submit"` 让内层原生按钮按表单提交方式工作。校验通过后 Form 调用 onFinish 指定的函数，把整理好的对象交给 receive。例如输入 2，收到 `{ qty: 2 }`。加号把文字和数字拼起来，setMessage 请求重新显示。没有发出真实网络请求。

## 做四次操作

| 输入并提交 | 预期 |
| --- | --- |
| 保留 1 | 显示已申请 1 本 |
| 改 3 | 显示范围错误，回执仍是上一次成功值 |
| 清空 | 提示请填写数量 |
| 改 2 | 错误消失，回执更新为 2 本 |

这里回执代表上次成功，输入框代表这次草稿，二者允许暂时不同。若希望明确区分，可以把回执文字改成「最近一次成功申请」。后台也要独立校验输入。

## 同一个按钮上的两个 type

`type="primary"` 指 Ant Design 的主要操作外观。`htmlType="submit"` 才决定原生表单动作。只删掉 htmlType 再用鼠标点按钮，外观照旧，onFinish 却不会由这个普通按钮启动。恢复它。

ConfigProvider 把主题传给里面的组件。theme 收到的对象中，token 是一组有名字的设计值，colorPrimary 是主要颜色。把颜色换成 `'#7342ad'`，会看到主按钮变色，数量规则保持不变。配套双入口练习又引入 loading 表示等待，disabled 同时受等待和借阅上限影响。

<details>
<summary>迁移题　把字段名改为 books 后，输入框起始为空，回执变成 undefined，遗漏了什么？</summary>

同步修改 Form.Item 的 name、initialValues 中的键和接收函数里的 `values.books`。若还有后端接口要求 qty，在提交边界把 books 映射成接口字段。label 只决定屏幕上的说明，无需和字段名同名。

</details>

[Ant Design 按钮](https://ant.design/components/button/)　·　[数字输入框](https://ant.design/components/input-number/)　·　[主题配置](https://ant.design/docs/react/customize-theme/)

## 换个情况，自己判断

Ant Design 的 Form 配置了必填规则。希望只在校验成功时拿到整份合法输入继续提交，优先接在哪里？

- **A**　仅在显示红色错误文字时调用接口
- **B**　仅在按钮 onClick 中无条件发请求
- **C**　Form 的 onFinish

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 正常走表单提交流程，校验成功才会把这份字段值交给 onFinish。服务端仍要独立校验。

**如果你选了 A**　显示错误通常意味着表单尚需修正，不符合成功后再处理的要求。

**如果你选了 B**　按钮被按下不等于表单已通过校验，还可能漏掉键盘触发的提交。

</details>

---

**继续动手**　[用两套组件库实现同一个防重复提交按钮](../practice/06-components/README.md)　·　[独立完成一道变式](../practice/06-components/README.md#try-f0412)

**原始资料**　[ant.design](https://ant.design/components/form/)

[← 前端组件库](ui-components.md)　·　[专题目录](README.md)　·　[Material-UI →](mui.md)
