import { Button } from 'base-native/button'
import { Toaster, toast } from 'base-native/sonner'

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
  },
  start: (
    <>
      <Button label={copy.successLabel} onPress={showSavedToast} />
      <Toaster duration={4000} position="bottom-center" />
    </>
  ),
  kinds: {
    position: { type: 'choice', choices: positions },
    duration: { type: 'number', least: 1000, most: 10000, step: 1000 },
  },
})
