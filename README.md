# use-context-selector 数组 selector 误触发 re-render Demo

## 简介

这个 Demo 只演示一件事：

- `const count = useDemoStoreSelector((store) => store.count)`
- `const color = useDemoStoreSelector((store) => store.color)`

与

- `const [count, color] = useDemoStoreSelector((store) => [store.count, store.color])`

在 `count` 或 `color` 自己变化时，看起来很像。

但当第三个无关字段 `message` 变化时，数组 selector 会被误伤，分开 selector 不会。

## 快速开始

### 环境要求

- Node.js 20+
- pnpm 9+

### 运行

```bash
cd /Volumes/SN550-2T/freewind-demos/typescript-vite-react-antd-use-context-selector-array-selector-demo
pnpm install
pnpm dev
```

默认端口：

```bash
http://localhost:43821
```

### 构建

```bash
pnpm build
```

## 概念讲解

### 第一部分：分开 selector 订阅的是两个稳定值

```tsx
const count = useDemoStoreSelector((store) => store.count)
const color = useDemoStoreSelector((store) => store.color)
```

这里每个 selector 都只返回一个 primitive。

所以当 `message` 变化时：

- `count` 结果没变
- `color` 结果没变
- 组件不会因为这两个 selector 被触发

### 第二部分：数组 selector 订阅的是一个新数组

```tsx
const [count, color] = useDemoStoreSelector((store) => [store.count, store.color])
```

这里的问题不在 `count` 或 `color`。

问题在于：

```tsx
[store.count, store.color]
```

每次执行都会创建一个新数组。

所以当 `message` 变化时：

- provider value 变了
- selector 重新执行
- 虽然 `count` 和 `color` 没变
- 但新数组引用变了
- `use-context-selector` 会认为选中值变了
- 组件还是会 re-render

## 完整示例

核心对比代码：

```tsx
const SplitSelectorPair: FC = () => {
  const count = useDemoStoreSelector((store) => store.count)
  const color = useDemoStoreSelector((store) => store.color)

  return (
    <>
      <Statistic title="count" value={count} />
      <Tag color={color}>{color}</Tag>
    </>
  )
}

const ArraySelectorPair: FC = () => {
  const [count, color] = useDemoStoreSelector((store) => [store.count, store.color])

  return (
    <>
      <Statistic title="count" value={count} />
      <Tag color={color}>{color}</Tag>
    </>
  )
}
```

再加一个无关字段：

```tsx
const [message, setMessage] = useState('alpha')
```

按钮只改它：

```tsx
const cycleMessage = useCallback(() => {
  setMessage((prev) => {
    const index = messages.indexOf(prev)
    const nextIndex = (index + 1) % messages.length

    return messages[nextIndex]
  })
}, [])
```

运行后先点：

1. `change message`
2. `change message`
3. `change message`

你会看到：

- 左边“分开 selector”卡片基本不闪
- 右边“数组 selector”卡片每次都闪

## 注意事项

- 这个 Demo 故意把问题缩到最小，只为说明数组 selector 的引用问题
- 即使你写成 `[store.count, store.color] as const`，本质仍是新数组
- 这个问题不是 React 解构导致的，而是 selector 返回值的引用稳定性导致的

## 完整讲解

很多人第一次看会觉得：

`count` 和 `color` 我反正都要用，那我写成一个数组拿出来，不就和写两个 selector 一样吗？

这句话只对了一半。

对的部分是：

- 当 `count` 变时，这两种写法都会让当前组件 re-render
- 当 `color` 变时，这两种写法也都会让当前组件 re-render

所以只看这两个字段自己的变化，体感确实很像。

真正差异出现在“无关字段变化”。

这个 Demo 里加了第三个字段 `message`。当前组件并不使用 `message` 去显示 `count` 或 `color`，但 provider 的 value 里包含它，所以 `message` 一变，整个 store 对象就变。

这时：

- 分开 selector 会分别检查 `count` 与 `color`
- 因为它们都没变，所以组件不需要重渲

但数组 selector 不一样。

它每次都会返回一个新数组。即使数组里的两个元素没变，只要数组本身是新建的，引用就变了。`use-context-selector` 按引用判断时，就会认为“你选中的值变了”。

于是结果就是：

- 你没用 `message`
- `count` 没变
- `color` 没变
- 组件还是 render 了

所以结论很简单：

- 想订阅多个字段时，优先多个 selector 分开写
- 不要直接返回数组或对象字面量，除非你自己保证返回值引用稳定

这个 Demo 就是专门把这件事单独拎出来，让你一眼看出差别。
