import { type FC, type ReactNode } from 'react'
import { Alert, Badge, Button, Card, Col, Layout, Row, Space, Statistic, Tag, Typography } from 'antd'
import { DemoProvider, useDemoStoreSelector } from './store'
import { useRenderHighlight } from './useRenderHighlight'

type RenderCardProps = {
  title: string
  subtitle: string
  tone: 'success' | 'warning'
  children: ReactNode
}

const RenderCard: FC<RenderCardProps> = ({ title, subtitle, tone, children }) => {
  const { ref, renderCount } = useRenderHighlight()

  return (
    <div ref={ref}>
      <Badge.Ribbon color={tone === 'success' ? 'green' : 'orange'} text="render flash">
        <Card
          title={title}
          extra={<Tag color={tone === 'success' ? 'green' : 'orange'}>renders: {renderCount}</Tag>}
        >
          <Space direction="vertical" size="middle">
            <Typography.Text type="secondary">{subtitle}</Typography.Text>
            {children}
          </Space>
        </Card>
      </Badge.Ribbon>
    </div>
  )
}

const ControlPanel: FC = () => {
  const count = useDemoStoreSelector((store) => store.count)
  const color = useDemoStoreSelector((store) => store.color)
  const message = useDemoStoreSelector((store) => store.message)
  const increment = useDemoStoreSelector((store) => store.increment)
  const cycleColor = useDemoStoreSelector((store) => store.cycleColor)
  const cycleMessage = useDemoStoreSelector((store) => store.cycleMessage)

  return (
    <Card title="操作区">
      <Space direction="vertical" size="middle">
        <Space size="middle" wrap>
          <Button type="primary" onClick={increment}>
            count + 1
          </Button>
          <Button onClick={cycleColor}>change color</Button>
          <Button onClick={cycleMessage}>change message</Button>
        </Space>
        <Space size="middle" wrap>
          <Tag color="blue">count: {count}</Tag>
          <Tag color={color}>color: {color}</Tag>
          <Tag>message: {message}</Tag>
        </Space>
      </Space>
    </Card>
  )
}

const SplitSelectorPair: FC = () => {
  const count = useDemoStoreSelector((store) => store.count)
  const color = useDemoStoreSelector((store) => store.color)

  return (
    <RenderCard
      title="分开 selector"
      subtitle="message 变化时，这里不该 render。"
      tone="success"
    >
      <Space size="large">
        <Statistic title="count" value={count} />
        <Tag color={color}>{color}</Tag>
      </Space>
    </RenderCard>
  )
}

const ArraySelectorPair: FC = () => {
  const [count, color] = useDemoStoreSelector((store) => [store.count, store.color])

  return (
    <RenderCard
      title="数组 selector"
      subtitle="message 变化时，这里也会 render。因返回新数组。"
      tone="warning"
    >
      <Space size="large">
        <Statistic title="count" value={count} />
        <Tag color={color}>{color}</Tag>
      </Space>
    </RenderCard>
  )
}

const MessageSlice: FC = () => {
  const message = useDemoStoreSelector((store) => store.message)

  return (
    <RenderCard title="message" subtitle="它是无关字段，用来触发误伤。" tone="warning">
      <Typography.Text code>{message}</Typography.Text>
    </RenderCard>
  )
}

const DemoContent: FC = () => {
  return (
    <Layout>
      <Layout.Content>
        <Space direction="vertical" size="large" style={{ width: '100%', padding: 16 }}>
          <Typography>
            <Typography.Text type="secondary">use-context-selector array selector demo</Typography.Text>
            <Typography.Title level={2}>
              只演示一件事：`[count, color]` 会被 `message` 误伤
            </Typography.Title>
            <Typography.Paragraph>
              点 `change message`。左卡不闪，右卡会闪。原因不是你用了 `message`，而是 selector 返回了新数组。
            </Typography.Paragraph>
          </Typography>

          <Alert
            showIcon
            type="info"
            message="观察方法"
            description="先连续点 change message。再点 count 与 color。你会看到数组 selector 对无关字段更新也会重渲。"
          />

          <ControlPanel />

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={12}>
              <SplitSelectorPair />
            </Col>
            <Col xs={24} xl={12}>
              <ArraySelectorPair />
            </Col>
            <Col xs={24}>
              <MessageSlice />
            </Col>
          </Row>
        </Space>
      </Layout.Content>
    </Layout>
  )
}

export const App: FC = () => {
  return (
    <DemoProvider>
      <DemoContent />
    </DemoProvider>
  )
}
