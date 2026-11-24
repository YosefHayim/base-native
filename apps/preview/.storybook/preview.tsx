import type { Preview } from '@storybook/react-native-web-vite'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const storyPadding = 24

function padStory(Story: () => ReactNode) {
  return (
    <View style={looks.pad}>
      <Story />
    </View>
  )
}

const preview: Preview = {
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
