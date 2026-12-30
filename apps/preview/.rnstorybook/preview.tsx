import type { Preview } from '@storybook/react-native'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

const storyPadding = 24

function padStory(Story: () => ReactNode) {
  return (
    <View style={styles.pad}>
      <Story />
    </View>
  )
}

const preview: Preview = {
  decorators: [padStory],
}

export default preview

const styles = StyleSheet.create({
  pad: {
    flex: 1,
    padding: storyPadding,
    justifyContent: 'center',
  },
})
