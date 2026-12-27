import { FloatingButton } from 'base-native/floating-button'
import { View } from 'react-native'

import copy from '@/copy/floating-button.json'

import { createPlayground } from '../playground-section/playground'

const screenSize = { width: 320, height: 160, maxWidth: '100%' } as const

export const floatingButtonPlayground = createPlayground({
  control: FloatingButton,
  apiRows: copy.api,
  importsByPath: {
    'base-native/floating-button': { FloatingButton },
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
