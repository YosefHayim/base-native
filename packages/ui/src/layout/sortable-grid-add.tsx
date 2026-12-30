import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { PlusIcon } from '../icons/single/plus-glyph'
import { Text } from '../words-and-labels/text'

interface AddFaceProps {
  label: string
  // Such as "4 of 9".
  countLine: string | null
  onPress: () => void
}

export function AddFace({ label, countLine, onPress }: AddFaceProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isMissingCount = countLine == null
  let spokenName = label

  if (isMissingCount == false) {
    spokenName = `${label}, ${countLine}`
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.face, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={spokenName}
      accessibilityRole="button"
      onPress={onPress}
      style={pickLook}
    >
      <PlusIcon color={design.foreground} height={20} width={20} />
      <Text numberOfLines={1} style={styles.label}>
        {label}
      </Text>
      {isMissingCount == false && (
        <Text numberOfLines={1} style={styles.count}>
          {countLine}
        </Text>
      )}
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    face: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: design.switchTrack,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      ...drawInsideRing(design.radiusLarge),
    },
    pressed: {
      backgroundColor: design.secondary,
    },
    label: {
      marginTop: 4,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    count: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
  })

  return styles
}

prepareStyles(createStyles)
