import { View } from 'react-native'
import { Entrance } from 'touchmade/entrance'
import { FloatingButton } from 'touchmade/floating-button'

import copy from '@/copy/floating-button.json'

import { createPlayground } from '@/docs/playground-section/playground'

const screenSize = { width: 320, height: 160, maxWidth: '100%' } as const

export const floatingButtonPlayground = createPlayground({
  control: FloatingButton,
  apiRows: copy.api,
  otherKitParts: [Entrance],
  importsByPath: {
    'touchmade/floating-button': { FloatingButton },
    'react-native': { View },
  },
  start: (
    <View style={screenSize}>
      <FloatingButton
        label={copy.continueLabel}
        secondaryLabel={copy.saveLabel}
      />
    </View>
  ),
})
