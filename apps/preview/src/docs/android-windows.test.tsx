import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'base-native/hover-card'
import { Popover, PopoverContent, PopoverTrigger } from 'base-native/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from 'base-native/tooltip'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Text } from 'react-native'
import { expect, test, vi } from 'vitest'

interface WindowProps {
  children: ReactNode
}

vi.mock('react-native', async function pretendAndroid(readReactNative) {
  const reactNative = await readReactNative<typeof import('react-native')>()

  function Window({ children }: WindowProps) {
    return <section data-testid="window">{children}</section>
  }

  function readNoKeyboard() {
    return undefined
  }

  return {
    ...reactNative,
    Keyboard: { ...reactNative.Keyboard, metrics: readNoKeyboard },
    Modal: Window,
    Platform: { ...reactNative.Platform, OS: 'android' },
  }
})

const button = <Text>Kiln</Text>
const words = <Text>Hot until six</Text>

function showTooltip() {
  return (
    <Tooltip defaultOpen>
      <TooltipTrigger>{button}</TooltipTrigger>
      <TooltipContent>{words}</TooltipContent>
    </Tooltip>
  )
}

function showHoverCard() {
  return (
    <HoverCard defaultOpen>
      <HoverCardTrigger>{button}</HoverCardTrigger>
      <HoverCardContent>{words}</HoverCardContent>
    </HoverCard>
  )
}

function showPopover() {
  return (
    <Popover defaultOpen>
      <PopoverTrigger>{button}</PopoverTrigger>
      <PopoverContent>{words}</PopoverContent>
    </Popover>
  )
}

// Android cuts what stands on the page at the edges of the card around it.
test.each([
  ['tooltip', showTooltip],
  ['hover card', showHoverCard],
  ['popover', showPopover],
])(
  'on Android a %s stands in a window of its own',
  function hasWindow(_name, showControl) {
    const page = renderToStaticMarkup(showControl())
    const [beforeWindow, inWindow] = page.split('data-testid="window"')

    expect(beforeWindow).toContain('Kiln')
    expect(beforeWindow).not.toContain('Hot until six')
    expect(inWindow).toContain('Hot until six')
  },
)
