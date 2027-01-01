import { View } from 'react-native'
import { FloatingBubble } from 'touchmade/floating-bubble'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/floating-bubble.json'

import { createPlayground } from '@/docs/playground-section/playground'

const screenSize = { width: 300, maxWidth: '100%', height: 320 } as const

export const floatingBubblePlayground = createPlayground({
  control: FloatingBubble,
  apiRows: copy.api,
  importsByPath: {
    'react-native': { View },
    'touchmade/floating-bubble': { FloatingBubble },
    'touchmade/icon': { Icon },
  },
  start: (
    <View style={screenSize}>
      <FloatingBubble
        count={3}
        label={copy.messages}
        size="md"
        variant="outline"
      >
        <Icon color="foreground" name="chat" />
      </FloatingBubble>
    </View>
  ),
  kinds: { count: { type: 'number', least: 0, most: 120, step: 1 } },
  leavesOut: ['value', 'defaultValue', 'insets'],
})
