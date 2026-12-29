import type { Preview } from '@storybook/react-native-web-vite'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { installThemeColors } from '@/docs/theme/theme-document'
import { expectOwnFocusMarks } from '@/stories/steps/focus-marks'
import { startWithoutPlace } from '@/stories/steps/pretended-location'

installThemeColors()

const storyPadding = 24

function padStory(Story: () => ReactNode) {
  return (
    <View style={looks.pad}>
      <Story />
    </View>
  )
}

// Only in a test run: on the website the focus belongs to the visitor.
async function checkFocusMarks() {
  if ('__vitest_browser__' in window) {
    await expectOwnFocusMarks()
  }
}

const preview: Preview = {
  afterEach: checkFocusMarks,
  beforeEach: startWithoutPlace,
  decorators: [padStory],
}

export default preview

const looks = StyleSheet.create({
  pad: {
    flex: 1,
    padding: storyPadding,
    justifyContent: 'center',
  },
})
