import { FeaturedIcon } from 'base-native/featured-icon'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

export function FeaturedIconSample() {
  return (
    <FeaturedIcon entrance="none">
      <Text style={looks.mark}>+</Text>
    </FeaturedIcon>
  )
}

const looks = StyleSheet.create({
  mark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
  },
})
