import { Button } from 'base-native/button'
import { Toaster, toast } from 'base-native/sonner'
import { View, type ViewStyle } from 'react-native'

import copy from '@/copy/sonner.json'

import { createPlayground, runsLine } from '../playground-section/playground'

const positions = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
]

const smallScreen: ViewStyle = {
  width: 316,
  maxWidth: '100%',
  height: 240,
  alignItems: 'center',
  justifyContent: 'center',
}

const showSavedToast = runsLine(
  function postSavedLine() {
    toast.success(copy.successMessage)
  },
  {
    handlerName: 'handlePress',
    line: `toast.success('${copy.successMessage}')`,
    uses: toast,
  },
)

export const sonnerPlayground = createPlayground({
  control: Toaster,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/sonner': { Toaster, toast },
    'react-native': { View },
  },
  start: (
    <View style={smallScreen}>
      <Button label={copy.successLabel} onPress={showSavedToast} />
      <Toaster duration={4000} position="bottom-center" />
    </View>
  ),
  kinds: {
    position: { type: 'choice', choices: positions },
    duration: { type: 'number', least: 1000, most: 10000, step: 1000 },
  },
})
