import { View, type ViewStyle } from 'react-native'
import { Button } from 'touchmade/button'
import { Toaster, toast } from 'touchmade/toast'

import copy from '@/copy/toast.json'

import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'

const positions = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
]

const smallScreen: ViewStyle = {
  width: 236,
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

export const toastPlayground = createPlayground({
  control: Toaster,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/toast': { Toaster, toast },
    'react-native': { View },
  },
  start: (
    <View style={smallScreen}>
      <Button label={copy.successLabel} onPress={showSavedToast} />
      <Toaster
        position="bottom-center"
        duration={4000}
        topInset={0}
        bottomInset={0}
      />
    </View>
  ),
  leavesOut: ['toasterId'],
  kinds: {
    position: { type: 'choice', choices: positions },
    duration: { type: 'number', least: 1000, most: 10000, step: 1000 },
    topInset: { type: 'number', least: 0, most: 60, step: 4 },
    bottomInset: { type: 'number', least: 0, most: 60, step: 4 },
  },
})
