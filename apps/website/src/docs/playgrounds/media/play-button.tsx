import { PlayButton } from 'touchmade/play-button'

import copy from '@/copy/play-button.json'

import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const showPause = changesSettingTo('mark', 'pause', 'handlePlayPress')

export const playButtonPlayground = createPlayground({
  control: PlayButton,
  apiRows: copy.api,
  importsByPath: { 'touchmade/play-button': { PlayButton } },
  start: <PlayButton mark="play" size="lg" onPress={showPause} />,
  dataTypes: { mark: 'PlayMarkKind' },
})
