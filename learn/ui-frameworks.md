# 前端框架与库究竟替我们做了哪些事

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-react/README.md)　·　[独立练习](../practice/01-react/README.md#try-f0301)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[赋值、字符串、真假、条件与逐行跟踪](basics/thinking.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)

**需要时回看**　[JavaScript](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/javascript.md)　·　[DOM](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/dom.md)

先做一张售票卡。用户点一下，数量多一张，合计多 30 元，最多选两张。做到这里用得上三件事。

- 浏览器在屏幕上画出按钮和文字。
- 你的程序记住数量、知道单价和上限。
- 数量一变，有人要把屏幕上与它有关的东西一起更新。

前两件事的分工很清楚。第三件事有很多做法。下面先自己完成一遍，再看把其中一部分交给工具意味着什么。

## 把程序从头跑一遍

用文本编辑器保存为 `ticket.html`，双击打开。先别急着研究所有标点，点两次，看看什么时候按钮变灰。

```html
<!doctype html>
<meta charset="utf-8">
<output id="text"></output>
<button id="more">多选一张</button>
<button id="clear">清空</button>
<script>
  const text = document.querySelector('#text');
  const more = document.querySelector('#more');
  const clearButton = document.querySelector('#clear');
  let n = 0;

  function paint() {
    text.textContent = n + ' 张，共 ' + n * 30 + ' 元';
    more.disabled = n >= 2;
  }

  more.addEventListener('click', () => {
    if (n < 2) n = n + 1;
    paint();
  });
  clearButton.addEventListener('click', () => {
    n = 0;
    paint();
  });
  paint();
</script>
```

`<output>` 是显示计算结果的元素，`</output>` 标出它的结尾。id 给每个元素一个名字。script 中前三行用 `#名字` 找到三个现成的元素，分别保存引用。引用可以理解为能找到该元素的凭据。变量叫 text，这个变量指向的对象可以拥有不同的文字内容。

`let n = 0` 建立一格可以改写的记忆。这个随用户操作改变、会影响显示的值叫**状态**。n 是我们取的名字。乘号先算，因此 n 为 1 时得到数字 30。加号遇到文本后负责拼接，得到「1 张，共 30 元」。

`function paint() { … }` 给一组步骤取名。写到函数定义处先记住做法，运行到 `paint()` 才真正照做。`more.disabled` 控制按钮禁用与否，`n >= 2` 是一个结果只有真、假的比较。把这个比较的结果写给 disabled 就行。

`addEventListener` 登记监听。圆括号里的第一项 `'click'` 指要等的点击事件，逗号后面 `() => { … }` 是等到时才执行的函数。第一次打开时还没人点，两个监听都只做登记。最后一行 paint 负责第一次显示。

| 时刻 | n | paint 写入的文字 | 多选按钮 |
| --- | ---: | --- | --- |
| 打开 | 0 | 0 张，共 0 元 | 可用 |
| 第一次点多选 | 1 | 1 张，共 30 元 | 可用 |
| 第二次点多选 | 2 | 2 张，共 60 元 | 禁用 |
| 点清空 | 0 | 0 张，共 0 元 | 可用 |

## 做一个故障，看看问题出在哪

只删掉清空处理函数中的 `paint();`。重新打开，先加两张再清空。n 已经是 0，屏幕还写着 2 张，按钮也还灰着。可以在 `n = 0;` 后写 `console.log(n);`，在浏览器控制台看到 0。由此能把「数据算错」和「显示没跟上」分开。把调用补回去。

现在要再做一张 15 元的儿童票，按原样复制会得到两个相同的 id。选择器可能总找到第一份。要复用程序，需要让每张票有自己的元素和数量，再把共同部分提取出来。我们把可以重复出现、能接收不同输入的一块界面叫**组件**。两次使用同一份定义，页面上会有两个实例。

## 用三个问题读任何一份框架代码

下面是三套各自独立的写法对照。先认识负责哪一步，下一篇再将整段放入正确的项目。不能把表中几格代码直接拼在上面的 HTML 文件里。

| 要回答的问题 | React | Vue 3 | Angular |
| --- | --- | --- | --- |
| 数量保存在哪 | `const [n, setN] = useState(0)` | `const n = ref(0)` | 类里 `n = signal(0)` |
| 点击后告诉谁变化了 | `setN(v => v + 1)` | `n.value += 1` | `this.n.update(v => v + 1)` |
| 怎样声明合计 | JSX 里 `{n * 30}` | 模板里 `{{ n * 30 }}` | 模板里 `{{ n() * 30 }}` |

表中暂时省略上限。v 表示交给更新函数的旧数量，箭头右边算新数量。`+= 1` 是在原值上加 1 再写回。三个表达金额的写法都在描述「如果现在数量是这个值，这一块应该显示什么」。工具根据自己的规则获知变化，安排重新求值和更新浏览器里的元素。把普通局部变量改个名字保留起来，工具不一定知道它已经变了。

库提供可在程序中调用的能力。框架通常还规定组件怎样组织、何时调用你的代码、应用怎样启动。二者称谓有重叠。React 定位为界面库，完整应用还能配路由等工具。Vue 可以逐步引入。Angular 提供一套应用结构和配套能力。选用前先看应用是否需要共享状态、导航、多页面组织和团队维护，单个按钮用前面的原生实现就能完成任务。

<details>
<summary>动手改　想让清空按钮在 0 张时也变灰，判断放在哪一行最稳妥？</summary>

在 paint 中加 `clearButton.disabled = n === 0;`。三个等号比较值和类型是否相同，结果是真或假。打开、增加、清空三条路径最后都调用 paint，因此一处规则可以覆盖三种情况。若只在清空时禁用它，还需要在增加时重新启用，并单独处理初始画面。

</details>

[React 如何把组件显示到屏幕上](https://react.dev/learn/render-and-commit)　·　[Vue 的响应式基础](https://vuejs.org/guide/essentials/reactivity-fundamentals.html)　·　[Angular 的模板绑定](https://angular.dev/guide/templates/binding)

## 换个情况，自己判断

同一个“借一本”按钮有两种实现。甲在点击函数里逐个改数量、金额和提示文字，乙只更新数量，描述界面怎样由数量算出。乙把哪件事交给了界面框架？

- **A**　自动把本次操作持久保存到所有设备
- **B**　根据新状态更新需要变动的界面
- **C**　替书店决定售价与每天限购数量

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 写明数据和界面的关系后，框架可以协调何时重新计算和提交变化。票价和限购规则仍由应用决定。

**如果你选了 A**　当前界面更新了，仍要另外安排存储和跨设备同步。

**如果你选了 C**　框架不知道业务规则，必须由开发者提供计算方法和输入。

</details>

---

**继续动手**　[用 React 写出可重置、有库存上限的购物车](../practice/01-react/README.md)　·　[独立完成一道变式](../practice/01-react/README.md#try-f0301)

**原始资料**　[MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/Introduction)

[专题目录](README.md)　·　[React →](react.md)
