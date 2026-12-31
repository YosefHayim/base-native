import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { ClockIcon } from '../../icons/single/clock-glyph'
import { CloseIcon } from '../../icons/single/close-glyph'
import { Text } from '../../words-and-labels/text/text'
import { ScreenMoment } from '../screen-moment'
import { type RecentSearchesProps, useRecentSearches } from './parts'

// What was searched before, and searches worth a try.
export function RecentSearches(settings: RecentSearchesProps) {
  const styles = useStyles(createStyles)
  const searches = useRecentSearches(settings)
  const { words, recent, ideas } = searches
  const { onSearch } = settings

  if (searches.hasNothing) {
    return (
      <View
        accessibilityLiveRegion="polite"
        style={[styles.notice, settings.style]}
      >
        <ScreenMoment
          line={words.startLine}
          size="small"
          title={words.startTitle}
        />
      </View>
    )
  }

  return (
    <View style={[styles.start, settings.style]}>
      {(recent.length > 0 || searches.canUndo) && (
        <View>
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.headingWords}>
              {words.recent}
            </Text>

            {searches.canUndo == false && (
              <QuietButton label={words.clearRecent} onPress={searches.clear} />
            )}

            {searches.canUndo && (
              <View accessibilityLiveRegion="polite" style={styles.removed}>
                <Text style={styles.headingWords}>{words.forgotten}</Text>
                <QuietButton label={words.undo} onPress={searches.undo} />
              </View>
            )}
          </View>

          <View style={styles.rows}>
            {recent.map(function showRecent(text) {
              return (
                <RecentRow
                  forgetLabel={words.forget(text)}
                  key={text}
                  text={text}
                  onForget={function forgetThis() {
                    searches.forget(text)
                  }}
                  onSearch={onSearch}
                />
              )
            })}
          </View>
        </View>
      )}

      {ideas.length > 0 && (
        <View>
          <Text
            accessibilityRole="header"
            style={[styles.headingWords, styles.ideasHeading]}
          >
            {words.ideas}
          </Text>
          <View style={styles.ideas}>
            {ideas.map(function showIdea(idea) {
              return <Idea key={idea} text={idea} onSearch={onSearch} />
            })}
          </View>
        </View>
      )}
    </View>
  )
}

interface QuietButtonProps {
  label: string
  onPress: () => void
}

function QuietButton({ label, onPress }: QuietButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.quietButton}
      onPress={onPress}
    >
      <Text style={styles.quietWords}>{label}</Text>
    </Pressable>
  )
}

interface RecentRowProps {
  text: string
  forgetLabel: string
  onSearch: (text: string) => void
  onForget: () => void
}

function RecentRow({ text, forgetLabel, onSearch, onForget }: RecentRowProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickSearchLook({ pressed }: PressableStateCallbackType) {
    return [styles.recentSearch, pressed && styles.pressed]
  }

  return (
    <View style={styles.recentRow}>
      <Pressable
        accessibilityLabel={text}
        accessibilityRole="button"
        style={pickSearchLook}
        onPress={function searchAgain() {
          onSearch(text)
        }}
      >
        <ClockIcon color={design.mutedForeground} height={20} width={20} />
        <Text numberOfLines={1} style={styles.recentWords}>
          {text}
        </Text>
      </Pressable>

      <Pressable
        accessibilityLabel={forgetLabel}
        accessibilityRole="button"
        style={styles.forget}
        onPress={onForget}
      >
        <CloseIcon color={design.mutedForeground} height={18} width={18} />
      </Pressable>
    </View>
  )
}

interface IdeaProps {
  text: string
  onSearch: (text: string) => void
}

function Idea({ text, onSearch }: IdeaProps) {
  const styles = useStyles(createStyles)

  function pickIdeaLook({ pressed }: PressableStateCallbackType) {
    return [styles.idea, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={text}
      accessibilityRole="button"
      style={pickIdeaLook}
      onPress={function tryIdea() {
        onSearch(text)
      }}
    >
      <Text style={styles.ideaWords}>{text}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    notice: {
      flexGrow: 1,
    },
    start: {
      gap: 32,
    },
    heading: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      marginTop: -12,
    },
    headingWords: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    removed: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    quietButton: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    quietWords: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
    },
    rows: {
      overflow: 'hidden',
    },
    recentRow: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    recentSearch: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    recentWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    forget: {
      width: TOUCH_SIDE,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.55,
    },
    ideasHeading: {
      marginBottom: 12,
    },
    ideas: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    idea: {
      minHeight: TOUCH_SIDE,
      maxWidth: '100%',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: TOUCH_SIDE / 2,
      backgroundColor: design.secondary,
    },
    ideaWords: {
      color: design.secondaryForeground,
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
