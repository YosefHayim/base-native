import { isValidElement, type ReactNode } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { ChartContainer } from '../src/charts/chart/chart'
import { Checkbox } from '../src/choices/checkbox/checkbox'
import { Field } from '../src/fields/field/field'
import { Form } from '../src/fields/form/form'
import { Table } from '../src/lists-and-tables/table/table'
import { HoverCard } from '../src/overlays/hover-card/hover-card'
import { CodeBlock } from '../src/words-and-labels/code-block/code-block'

// The controls are called as plain functions, so React's hooks have no renderer.
vi.mock('react', async function useStillHooks(importReact) {
  const react = await importReact<typeof import('react')>()

  return {
    ...react,
    useContext: function readNothing() {
      return { size: 'default', wrap: false }
    },
    useEffect: function skipEffect() {},
    useEffectEvent: function keepEvent(handleEvent: unknown) {
      return handleEvent
    },
    useRef: function keepRef(current: unknown) {
      return { current }
    },
    useState: function keepState(starting: unknown) {
      return [starting, function ignoreChange() {}]
    },
  }
})

const callerStyle = { marginTop: 8 }

interface DrawnProps {
  children?: ReactNode
  style?: unknown
}

function countStyled(node: ReactNode): number {
  if (Array.isArray(node)) {
    let total = 0

    for (const child of node) {
      total += countStyled(child)
    }

    return total
  }

  if (isValidElement<DrawnProps>(node) == false) {
    return 0
  }

  const styles = [node.props.style].flat(Infinity)
  const childCount = countStyled(node.props.children)

  if (styles.includes(callerStyle)) {
    return childCount + 1
  }

  return childCount
}

const styledControls = [
  [
    'ChartContainer',
    ChartContainer({ config: {}, children: null, style: callerStyle }),
  ],
  ['Checkbox', Checkbox({ style: callerStyle })],
  ['CodeBlock', CodeBlock({ children: null, style: callerStyle })],
  ['Field', Field({ children: null, style: callerStyle })],
  ['Form', Form({ children: null, style: callerStyle })],
  ['HoverCard', HoverCard({ children: null, style: callerStyle })],
  ['Table', Table({ children: null, style: callerStyle })],
] as const

function describeCallerStyle() {
  test.each(styledControls)('%s applies it once', function countUses(_, drawn) {
    expect(countStyled(drawn)).toBe(1)
  })
}

describe('caller style', describeCallerStyle)
