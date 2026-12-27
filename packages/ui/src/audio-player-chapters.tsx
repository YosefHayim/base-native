import { Pressable, StyleSheet, View } from 'react-native'
import { type AudioChapter, formatPlayTime } from './audio-player-rules'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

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
  const looks = useLooks(describeLooks)

  function pickRowLook({ pressed }: PressState) {
    return [looks.row, pressed && looks.pressedRow]
  }

  return (
    <View role="list" style={looks.list}>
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
              accessibilityState={{ selected: isCurrent }}
              aria-current={isCurrent}
              disabled={disabled}
              onPress={startChapter}
              style={pickRowLook}
            >
              <View style={[looks.sign, isCurrent && looks.currentSign]} />
              <Text
                numberOfLines={2}
                style={[looks.title, isCurrent && looks.currentTitle]}
              >
                {chapter.title}
              </Text>
              <Text style={looks.start}>{formatPlayTime(chapter.start)}</Text>
            </Pressable>
          </View>
        )
      })}
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    list: {
      marginTop: 16,
      paddingTop: 8,
      borderTopWidth: 1,
      borderColor: theme.border,
    },
    row: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 6,
      paddingEnd: 8,
      borderRadius: theme.radiusMedium,
      userSelect: 'none',
    },
    pressedRow: {
      backgroundColor: theme.accent,
    },
    sign: {
      width: 3,
      height: 20,
      borderRadius: 1.5,
      backgroundColor: theme.transparent,
    },
    currentSign: {
      backgroundColor: theme.primary,
    },
    title: {
      flex: 1,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    currentTitle: {
      color: theme.foreground,
      fontWeight: '600',
    },
    start: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
