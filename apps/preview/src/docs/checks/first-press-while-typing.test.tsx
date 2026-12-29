import { renderToStaticMarkup } from 'react-dom/server'
import { type ScrollViewProps, Text } from 'react-native'
import { type ChatFile, ChatInput } from 'touchmade/chat-input'
import {
  MessageScroller,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'touchmade/message-scroller'
import { ScrollArea } from 'touchmade/scroll-area'
import { expect, test, vi } from 'vitest'

// While the keyboard is open, a phone gives the first press to every scroller
// around a button. Unless it is set, the scroller only closes the keyboard.
vi.mock('react-native', async function pretendPhone(readReactNative) {
  const reactNative = await readReactNative<typeof import('react-native')>()

  function Scroller({
    children,
    keyboardShouldPersistTaps = 'never',
  }: ScrollViewProps) {
    if (keyboardShouldPersistTaps == 'never') {
      return <section data-first-press="keyboard">{children}</section>
    }

    return <section data-first-press="button">{children}</section>
  }

  return { ...reactNative, ScrollView: Scroller }
})

const attachedPlan: ChatFile = {
  id: 'plan',
  name: 'plan.pdf',
  kind: 'pdf',
  description: '2 MB',
  status: 'complete',
}

const button = <Text>Remove</Text>

function doNothing() {}

function showAttachedFile() {
  return (
    <ChatInput files={[attachedPlan]} onRemove={doNothing} onSend={doNothing} />
  )
}

function showMessage() {
  return (
    <MessageScrollerProvider>
      <MessageScroller>
        <MessageScrollerViewport>{button}</MessageScrollerViewport>
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

function showScrollArea() {
  return <ScrollArea keyboardShouldPersistTaps="handled">{button}</ScrollArea>
}

test.each([
  ['a file in the chat input', showAttachedFile],
  ['a button in a message', showMessage],
  ['a button in a scroll area that is set so', showScrollArea],
])(
  'while somebody types, %s works with the first press',
  function reachesButton(_name, showControl) {
    const page = renderToStaticMarkup(showControl())

    expect(page).toContain('data-first-press="button"')
    expect(page).not.toContain('data-first-press="keyboard"')
  },
)
