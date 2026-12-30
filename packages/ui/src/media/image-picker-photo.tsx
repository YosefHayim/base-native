import {
  Image,
  type ImageSourcePropType,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import {
  fillAmounts,
  listMixLayers,
  type MixLayer,
  type SomePhotoAmounts,
} from './image-picker-amounts'

interface AdjustedPhotoProps {
  source: ImageSourcePropType
  value: SomePhotoAmounts
  // What is on the photo, for a screen reader. Without it the photo is decoration.
  label?: string | undefined
  onError?: () => void
  style?: StyleProp<ViewStyle>
}

// Shows a photo with its amounts anywhere in the app. The file stays as it was.
export function AdjustedPhoto({
  source,
  value,
  label,
  onError,
  style,
}: AdjustedPhotoProps) {
  const amounts = fillAmounts(value)

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="image"
      accessible={label != null}
      aria-hidden={label == null}
      style={[styles.photo, style]}
    >
      <Image
        accessible={false}
        onError={onError}
        resizeMode="cover"
        source={source}
        style={styles.image}
      />
      {canMixColors && listMixLayers(amounts).map(showLayer)}
    </View>
  )
}

function showLayer({ mode, color, opacity }: MixLayer) {
  return (
    <View
      key={`${mode} ${color}`}
      pointerEvents="none"
      style={[
        styles.layer,
        { mixBlendMode: mode, backgroundColor: color, opacity },
      ]}
    />
  )
}

// Android mixes a layer with the photo under it from version 10 on. Before, it
// would only cover the photo.
const ANDROID_10 = 29
const canMixColors =
  Platform.OS != 'android' || Number(Platform.Version) >= ANDROID_10

const styles = StyleSheet.create({
  photo: {
    overflow: 'hidden',
    isolation: 'isolate',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  layer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
})
