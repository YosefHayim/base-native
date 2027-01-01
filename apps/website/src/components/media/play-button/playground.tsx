import { PlayButton } from 'touchmade/play-button'
import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const showPause = changesSettingTo('mark', 'pause', 'handlePlayPress')

export const playButtonPlayground = createPlayground({
  control: PlayButton,
  apiRows: copy.api,
  importsByPath: { 'touchmade/play-button': { PlayButton } },
  start: <PlayButton mark="play" size="lg" onPress={showPause} />,
  dataTypes: { mark: 'PlayMarkKind' },
})
