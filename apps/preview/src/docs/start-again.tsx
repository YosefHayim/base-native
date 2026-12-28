import { Pressable, StyleSheet, Text } from 'react-native'
import { Icon } from 'touchmade/icon'

import en from '@/en.json'

import { docsColors, readStageColor } from './docs-colors'

interface StartAgainProps {
  onPress: () => void
}

// Brings the app on a phone back to its first screen.
export function StartAgain({ onPress }: StartAgainProps) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      style={looks.button}
      onPress={onPress}
    >
      <Icon
        color={readStageColor('stageWords')}
        height={15}
        name="refresh"
        width={15}
      />
      <Text style={looks.label}>{en.stageStartAgain}</Text>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  button: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    backgroundColor: readStageColor('seeThroughSurface'),
  },
  label: {
    color: readStageColor('stageWords'),
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
})
