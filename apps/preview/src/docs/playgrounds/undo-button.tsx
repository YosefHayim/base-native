import { UndoButton } from 'base-native/undo-button'

import copy from '@/copy/undo-button.json'

import { createPlayground } from '../playground-section/playground'

export const undoButtonPlayground = createPlayground({
  control: UndoButton,
  apiRows: copy.api,
  importsByPath: {
    'base-native/undo-button': { UndoButton },
  },
  start: <UndoButton />,
})
