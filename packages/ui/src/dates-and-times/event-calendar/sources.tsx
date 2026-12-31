import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import type { CalendarEvent, EventSource } from './times'

interface EventSourcesProps {
  sources: readonly EventSource[]
  hiddenNames: readonly string[]
  onToggle: (name: string) => void
}

export function listSources(events: readonly CalendarEvent[]): EventSource[] {
  const sourcesByName = new Map<string, EventSource>()

  for (const { calendar } of events) {
    if (calendar != null && sourcesByName.has(calendar.name) == false) {
      sourcesByName.set(calendar.name, calendar)
    }
  }

  return [...sourcesByName.values()]
}

// Says which color is which calendar. A press hides one, or shows it again.
export function EventSources({
  sources,
  hiddenNames,
  onToggle,
}: EventSourcesProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.row}>
      {sources.map(function drawSource({ name, color }) {
        const isShown = hiddenNames.includes(name) == false

        function toggle() {
          onToggle(name)
        }

        return (
          <Pressable
            accessibilityLabel={name}
            accessibilityRole="checkbox"
            aria-checked={isShown}
            hitSlop={{ top: 6, bottom: 6 }}
            key={name}
            onPress={toggle}
            style={styles.source}
          >
            <View
              style={[
                styles.mark,
                { borderColor: color },
                isShown && { backgroundColor: color },
              ]}
            />
            <Text style={[styles.name, isShown == false && styles.hiddenName]}>
              {name}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 16,
      marginVertical: -6,
    },
    source: {
      minHeight: 32,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    mark: {
      width: 10,
      height: 10,
      borderWidth: 2,
      borderRadius: 3,
    },
    name: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
    hiddenName: {
      color: design.mutedForeground,
      textDecorationLine: 'line-through',
    },
  })

  return styles
}

prepareStyles(createStyles)
