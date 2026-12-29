import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'

interface AddFaceProps {
  label: string
  // Such as "4 of 9".
  countLine: string | null
  onPress: () => void
}

export function AddFace({ label, countLine, onPress }: AddFaceProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isMissingCount = countLine == null
  let spokenName = label

  if (isMissingCount == false) {
    spokenName = `${label}, ${countLine}`
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [looks.face, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={spokenName}
      accessibilityRole="button"
      onPress={onPress}
      style={pickLook}
    >
      <Icon color={design.foreground} height={20} name="plus" width={20} />
      <Text numberOfLines={1} style={looks.label}>
        {label}
      </Text>
      {isMissingCount == false && (
        <Text numberOfLines={1} style={looks.count}>
          {countLine}
        </Text>
      )}
    </Pressable>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
