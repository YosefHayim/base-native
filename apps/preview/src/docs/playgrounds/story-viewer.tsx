import { StoryViewer } from 'base-native/story-viewer'

import copy from '@/copy/story-viewer.json'

import { createPlayground } from '../playground-section/playground'

export const storyViewerPlayground = createPlayground({
  control: StoryViewer,
  apiRows: copy.api,
  importsByPath: {
    'base-native/story-viewer': { StoryViewer },
  },
  start: <StoryViewer />,
})
