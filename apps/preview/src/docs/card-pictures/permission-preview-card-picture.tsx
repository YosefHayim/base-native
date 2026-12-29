import { StyleSheet, View } from 'react-native'
import { PermissionPreview } from 'touchmade/permission-preview'

export function PermissionPreviewCardPicture() {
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
