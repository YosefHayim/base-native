import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { type AudioChapter, formatPlayTime } from './rules'

interface AudioPlayerChaptersProps {
  chapters: readonly AudioChapter[]
  currentId: string | undefined
  disabled: boolean
  onSeek: (seconds: number) => void
}

interface PressState {
  pressed: boolean
}

export function AudioPlayerChapters({
  chapters,
  currentId,
  disabled,
  onSeek,
}: AudioPlayerChaptersProps) {
  const styles = useStyles(createStyles)

  function pickRowLook({ pressed }: PressState) {
    return [styles.row, pressed && styles.pressedRow]
  }

  return (
    <View role="list" style={styles.list}>
      {chapters.map(function showChapter(chapter) {
        const isCurrent = chapter.id == currentId

        function startChapter() {
          onSeek(chapter.start)
        }

        return (
          <View key={chapter.id} role="listitem">
            <Pressable
              accessibilityLabel={`${chapter.title}, ${formatPlayTime(chapter.start)}`}
              accessibilityRole="button"
              aria-selected={isCurrent}
              aria-current={isCurrent}
              disabled={disabled}
              onPress={startChapter}
              style={pickRowLook}
            >
              <View style={[styles.sign, isCurrent && styles.currentSign]} />
              <Text
                numberOfLines={2}
                style={[styles.title, isCurrent && styles.currentTitle]}
              >
                {chapter.title}
              </Text>
              <Text style={styles.start}>{formatPlayTime(chapter.start)}</Text>
            </Pressable>
          </View>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    list: {
      marginTop: 16,
      paddingTop: 8,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    row: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 6,
      paddingEnd: 8,
      borderRadius: design.radiusMedium,
      userSelect: 'none',
    },
    pressedRow: {
      backgroundColor: design.accent,
    },
    sign: {
      width: 3,
      height: 20,
      borderRadius: 1.5,
      backgroundColor: design.transparent,
    },
    currentSign: {
      backgroundColor: design.primary,
    },
    title: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    currentTitle: {
      color: design.foreground,
      fontWeight: '600',
    },
    start: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
