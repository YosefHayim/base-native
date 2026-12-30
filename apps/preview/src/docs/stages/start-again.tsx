import { Pressable, StyleSheet, Text } from 'react-native'
import { Icon } from 'touchmade/icon'
import { docsColors, readStageColor } from '@/docs/theme/docs-colors'
import en from '@/en.json'

interface StartAgainProps {
  onPress: () => void
  // Only the picture, where the words don't fit.
  hidesWords?: boolean
}

// Brings the app on a phone back to its first screen.
export function StartAgain({ onPress, hidesWords = false }: StartAgainProps) {
  return (
    <Pressable
      accessibilityLabel={en.stageStartAgain}
      accessibilityRole="button"
      hitSlop={8}
      style={[styles.button, hidesWords && styles.withoutWords]}
      onPress={onPress}
    >
      <Icon
        color={readStageColor('stageWords')}
        height={15}
        name="refresh"
        width={15}
      />
      {hidesWords == false && (
        <Text style={styles.label}>{en.stageStartAgain}</Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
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
  withoutWords: {
    width: 32,
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  label: {
    color: readStageColor('stageWords'),
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
})
