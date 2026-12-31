import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { Platform, StyleSheet } from 'react-native'
import { afterEach, expect, test, vi } from 'vitest'

import { ConversationScreen } from './conversation-screen/conversation-screen'
import { IncomingCallScreen } from './incoming-call-screen/incoming-call-screen'

const { keyboard } = vi.hoisted(function createKeyboard() {
  return { keyboard: { top: null as number | null } }
})

vi.mock('../hooks/use-keyboard-top', function readTestKeyboard() {
  return {
    useKeyboardTop() {
      return keyboard.top
    },
  }
})

// The flying picture picks its look as its file loads, and is not part of this.
vi.mock('../media/flying-picture/flying-picture', function leavePictureOut() {
  return {
    FlyingPicture() {
      return null
    },
    useFlyingPicture() {
      return {}
    },
  }
})

vi.mock('react', async function keepHooksStill(readReact) {
  const react = await readReact<typeof import('react')>()

  return {
    ...react,
    useCallback: function keepFunction(callback: unknown) {
      return callback
    },
    useEffect: function skipEffect() {},
    useLayoutEffect: function skipLayoutEffect() {},
    useMemo: function compute(create: () => unknown) {
      return create()
    },
    useRef: function keepRef(current: unknown) {
      return { current }
    },
    useState: function keepState(first: unknown) {
      return [first, function keep() {}]
    },
  }
})

const phone = Platform.OS

afterEach(function closeKeyboard() {
  Platform.OS = phone
  keyboard.top = null
})

// Every bottom padding that a screen asks for, wherever the view is.
function listBottomPaddings(node: ReactNode): number[] {
  if (Array.isArray(node)) {
    return node.flatMap(listBottomPaddings)
  }

  if (isValidElement(node) == false) {
    return []
  }

  const { style, children } = node.props as {
    style?: object
    children?: ReactNode
  }
  const paddings = listBottomPaddings(children)
  const flat = StyleSheet.flatten(style) as { paddingBottom?: number }

  if (flat?.paddingBottom != null) {
    paddings.push(flat.paddingBottom)
  }

  return paddings
}

function renderInner(screen: ReactElement) {
  const inner = screen as ReactElement<object, (props: object) => ReactElement>

  return inner.type(inner.props)
}

const insets = { top: 24, bottom: 299 }
const person = { id: 'maya', name: 'Maya' }

test('an open Android keyboard leaves no bottom inset under a conversation', function chats() {
  Platform.OS = 'android'
  keyboard.top = 341

  const screen = ConversationScreen({
    conversationId: 'maya',
    person,
    messages: [],
    insets,
    onSend() {},
  })

  expect(listBottomPaddings(renderInner(screen))).toContain(8)
})

test('an open Android keyboard leaves no bottom inset under a call', function calls() {
  Platform.OS = 'android'
  keyboard.top = 341

  const screen = IncomingCallScreen({
    callId: 'one',
    person,
    status: 'ringing',
    insets,
    onAccept() {},
    onDecline() {},
  })

  expect(listBottomPaddings(renderInner(screen))).toContain(20)
})
