import { UndoButton } from 'touchmade/undo-button'

import copy from '@/copy/undo-button.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

export const undoButtonPlayground = createPlayground({
  control: UndoButton,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/undo-button': { UndoButton },
  },
  start: (
    <UndoButton
      counting={false}
      words={{ jobDone: copy.playgroundDone }}
      label={copy.playgroundLabel}
      onCommit={changesSettingTo('label', copy.playgroundAgain, 'handleCommit')}
      onCountingChange={changesSetting('counting')}
      seconds={5}
    />
  ),
  kinds: { seconds: { type: 'number', least: 2, most: 15, step: 1 } },
})
