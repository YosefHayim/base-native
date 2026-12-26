import { PermissionPreview } from 'base-native/permission-preview'
import { StyleSheet, View } from 'react-native'

export function PermissionPreviewSample() {
  return (
    <View style={looks.thumbnail}>
      <PermissionPreview kind="location" />
    </View>
  )
}

const looks = StyleSheet.create({
  thumbnail: {
    width: 220,
    transform: [{ scale: 0.75 }],
    marginVertical: -40,
  },
})
