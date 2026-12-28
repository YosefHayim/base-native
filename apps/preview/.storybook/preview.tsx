import type { Preview } from '@storybook/react-native-web-vite'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { configure } from 'storybook/test'

import { installThemeColors } from '@/docs/theme-document'
import { startWithoutPlace } from '@/stories/pretended-location'

installThemeColors()
// A page that glides needs more than a second on GitHub's slow computers.
configure({ asyncUtilTimeout: 5000 })

const storyPadding = 24

function padStory(Story: () => ReactNode) {
  return (
    <View style={looks.pad}>
      <Story />
    </View>
  )
}

const preview: Preview = {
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
