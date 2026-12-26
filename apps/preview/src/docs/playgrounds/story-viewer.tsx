import { StoryRings, StoryViewer } from 'base-native/story-viewer'

import copy from '@/copy/story-viewer.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openStories = changesSettingTo('open', true, 'handleRingPress')
const seenSlides = ['forest']
const ringsSpace = { marginBottom: 16 }
const frameSize = { width: 240 }

export const storyViewerPlayground = createPlayground({
  control: StoryViewer,
  apiRows: copy.api,
  importsByPath: {
    'base-native/story-viewer': { StoryRings, StoryViewer },
  },
  start: (
    <>
      <StoryRings
        onPress={openStories}
        seen={seenSlides}
        stories={copy.playgroundStories}
        style={ringsSpace}
      />
      <StoryViewer
        onOpenChange={changesSetting('open')}
        onValueChange={changesSetting('value')}
        open
        stage="frame"
        stories={copy.playgroundStories}
        style={frameSize}
        value="lena"
      />
    </>
  ),
  leavesOut: ['defaultOpen', 'defaultValue'],
  alsoTries: ['StoryRings size'],
  kinds: { value: { type: 'choice', choices: ['lena', 'omar'] } },
})
