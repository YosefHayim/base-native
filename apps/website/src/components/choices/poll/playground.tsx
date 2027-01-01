import { Avatar } from 'touchmade/avatar'
import { Poll } from 'touchmade/poll'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const stageWidth = { width: 280 }

export const pollPlayground = createPlayground({
  control: Poll,
  apiRows: copy.api,
  otherKitParts: [Avatar],
  importsByPath: { 'touchmade/poll': { Poll } },
  start: (
    <Poll
      label={copy.showcaseQuestion}
      options={copy.playgroundOptions}
      secondsLeft={7260}
      style={stageWidth}
      value={['lisbon']}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    secondsLeft: { type: 'number', least: 0, most: 90000, step: 60 },
  },
  dataTypes: { options: 'PollOption[]' },
})
