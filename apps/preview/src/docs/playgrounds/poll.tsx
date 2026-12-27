import { Poll } from 'base-native/poll'

import copy from '@/copy/poll.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const stageWidth = { width: 280 }

export const pollPlayground = createPlayground({
  control: Poll,
  apiRows: copy.api,
  importsByPath: { 'base-native/poll': { Poll } },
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
