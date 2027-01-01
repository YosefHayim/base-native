import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import { CloseMark } from 'touchmade/marks'
import { SearchBar } from 'touchmade/search-bar'

import { messagesWords } from './messages-data'

interface ChatSearchProps {
  search: string
  onSearchChange: (search: string) => void
  foundCount: number
  // Which of them is shown, from 0.
  place: number
  onPlaceChange: (place: number) => void
  onClose: () => void
}

// Stands in the place of the name while somebody looks for an old message.
export function ChatSearch({
  search,
  onSearchChange,
  foundCount,
  place,
  onPlaceChange,
  onClose,
}: ChatSearchProps) {
  const design = useDesign()
  let count = ''

  if (search.trim() != '') {
    count = messagesWords.nothingFound
  }

  if (foundCount > 0) {
    count = `${place + 1} ${messagesWords.foundOf} ${foundCount}`
  }

  return (
    <View style={[styles.bar, { borderColor: design.border }]}>
      <View style={styles.fieldRow}>
        <SearchBar
          autoFocus={true}
          entrance="none"
          label={messagesWords.searchChat}
          placeholder={messagesWords.searchChat}
          showCancel={false}
          style={styles.field}
          value={search}
          onCancel={onClose}
          onChangeText={onSearchChange}
        />
        <Pressable
          accessibilityLabel={messagesWords.endSearch}
          accessibilityRole="button"
          style={styles.step}
          onPress={onClose}
        >
          <CloseMark color={design.foreground} />
        </Pressable>
      </View>

      <View style={styles.results}>
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.count, { color: design.mutedForeground }]}
        >
          {count}
        </Text>
        <StepButton
          disabled={place + 1 >= foundCount}
          icon="chevron-up"
          label={messagesWords.olderFound}
          onPress={function goToOlder() {
            onPlaceChange(place + 1)
          }}
        />
        <StepButton
          disabled={place == 0}
          icon="chevron-down"
          label={messagesWords.newerFound}
          onPress={function goToNewer() {
            onPlaceChange(place - 1)
          }}
        />
      </View>
    </View>
  )
}

interface StepButtonProps {
  icon: 'chevron-up' | 'chevron-down'
  label: string
  disabled: boolean
  onPress: () => void
}

function StepButton({ icon, label, disabled, onPress }: StepButtonProps) {
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      style={[styles.step, disabled && styles.stepOff]}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={22} name={icon} width={22} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  bar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    paddingStart: 16,
    paddingEnd: 8,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  field: {
    flex: 1,
  },
  results: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  count: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  step: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepOff: {
    opacity: 0.35,
  },
})
