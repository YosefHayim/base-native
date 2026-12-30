import type { Preview } from '@storybook/react-native-web-vite'
import type { ReactNode } from 'react'
import { configure } from 'storybook/test'

import { installThemeColors } from '@/docs/theme/page-style-sheet'
import { expectOwnFocusMarks } from '@/stories/steps/focus-marks'
import { startWithoutPlace } from '@/stories/steps/pretended-location'
import { StoryPlace } from '@/stories/steps/story-place'

installThemeColors()

// The longest a story waits for something to appear. It goes on as soon as it is
// there, so only a slow computer ever needs this long.
configure({ asyncUtilTimeout: 5000 })

function padStory(Story: () => ReactNode) {
  return (
    <StoryPlace>
      <Story />
    </StoryPlace>
  )
}

// Only in a test run: on the website the focus belongs to the visitor.
async function checkFocusMarks() {
  if ('__vitest_browser__' in window) {
    await expectOwnFocusMarks()
  }
}

// A test run gives the window its size right before the story, and the window
// tells React Native about it in the next frame. A story that draws sooner still
// has the layout of the window before it.
async function waitForTheNewWindowSize() {
  if ('__vitest_browser__' in window) {
    await new Promise(function waitForTheNextFrame(resolve) {
      requestAnimationFrame(resolve)
    })
  }
}

const preview: Preview = {
  afterEach: checkFocusMarks,
  beforeEach: [waitForTheNewWindowSize, startWithoutPlace],
  decorators: [padStory],
}

export default preview
