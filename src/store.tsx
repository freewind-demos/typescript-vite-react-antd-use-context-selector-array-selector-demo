import { type FC, type PropsWithChildren, useCallback, useState } from 'react'
import { createContext, useContextSelector } from 'use-context-selector'

const colors = ['volcano', 'gold', 'lime', 'cyan', 'geekblue']
const messages = ['alpha', 'beta', 'gamma', 'delta']

const useDemoStoreValue = () => {
  const [count, setCount] = useState(0)
  const [color, setColor] = useState(colors[0])
  const [message, setMessage] = useState(messages[0])

  const increment = useCallback(() => {
    setCount((prev) => prev + 1)
  }, [])

  const cycleColor = useCallback(() => {
    setColor((prev) => {
      const index = colors.indexOf(prev)
      const nextIndex = (index + 1) % colors.length

      return colors[nextIndex]
    })
  }, [])

  const cycleMessage = useCallback(() => {
    setMessage((prev) => {
      const index = messages.indexOf(prev)
      const nextIndex = (index + 1) % messages.length

      return messages[nextIndex]
    })
  }, [])

  return {
    count,
    color,
    message,
    increment,
    cycleColor,
    cycleMessage,
  }
}

type DemoStore = ReturnType<typeof useDemoStoreValue>

const DemoContext = createContext<DemoStore | null>(null)

export const DemoProvider: FC<PropsWithChildren> = ({ children }) => {
  const value = useDemoStoreValue()

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

const getRequiredStore = (store: DemoStore | null) => {
  if (!store) {
    throw new Error('DemoProvider is missing')
  }

  return store
}

export const useDemoStoreSelector = <T,>(selector: (store: DemoStore) => T) =>
  useContextSelector(DemoContext, (store) => selector(getRequiredStore(store)))
