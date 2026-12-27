import { SwipeAction, type SwipeButton } from 'base-native/swipe-action'

import copy from '@/copy/swipe-action.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const leadingButtons: readonly SwipeButton[] = [
  { name: 'pin', label: copy.pin, variant: 'default' },
]

const trailingButtons: readonly SwipeButton[] = [
  { name: 'delete', label: copy.delete, variant: 'destructive' },
]

const stageWidth = { width: 300, maxWidth: '100%' } as const

export const swipeActionPlayground = createPlayground({
  control: SwipeAction,
  apiRows: copy.api,
  importsByPath: { 'base-native/swipe-action': { SwipeAction } },
  start: (
    <SwipeAction
      title={copy.playgroundTitle}
      description={copy.playgroundDetail}
      leadingButtons={leadingButtons}
      trailingButtons={trailingButtons}
      rest="shut"
      onRestChange={changesSetting('rest')}
      onButtonPress={changesSettingTo('rest', 'shut', 'handleButtonPress')}
      style={stageWidth}
    />
  ),
  leavesOut: ['defaultRest'],
  dataTypes: {
    leadingButtons: 'SwipeButton[]',
    trailingButtons: 'SwipeButton[]',
    rest: 'SwipeRest',
  },
})
