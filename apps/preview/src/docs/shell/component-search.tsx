import { useRouter } from 'expo-router'
import { useState } from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputKeyPressEvent,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { writeWithComponentCount } from '@/docs/catalogue/catalogue'
import {
  type FoundComponent,
  findComponents,
} from '@/docs/catalogue/find-components'
import { Sign } from '@/docs/signs/sign'
import { docsColors } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { useEmptySearchCount } from '@/statistics/use-empty-search-count'
import { docsGroups } from './docs-groups'
import { SIGN_SIZE } from './docs-nav-link'
import { usePreparationOnRest } from './page-preparation'
import { SearchRules } from './search-rules'
import { useSearchGrowth } from './use-search-growth'

export interface ComponentSearchProps {
  onClose: () => void
}

interface SearchRowProps {
  component: FoundComponent
  isHighlighted: boolean
  onChoose: (component: FoundComponent) => void
}

export function ComponentSearch({ onClose }: ComponentSearchProps) {
  const [typedText, setTypedText] = useState('')
  const [highlightedPosition, setHighlightedPosition] = useState(0)

  const router = useRouter()

  const foundComponents = findComponents(docsGroups, typedText)
  const highlightedComponent = foundComponents[highlightedPosition]
  const isNothingFound = foundComponents.length == 0

  useEmptySearchCount(isNothingFound)

  const { panelRef, close } = useSearchGrowth(onClose)

  function handleType(nextText: string) {
    setTypedText(nextText)
    setHighlightedPosition(0)
  }

  function handleChoose(component: FoundComponent) {
    onClose()
    router.push(component.link.href)
  }

  function handleSubmit() {
    if (highlightedComponent == null) {
      return
    }

    handleChoose(highlightedComponent)
  }

  function handleKeyPress(event: TextInputKeyPressEvent) {
    const pressedKey = event.nativeEvent.key
    const lastPosition = foundComponents.length - 1

    if (pressedKey == 'ArrowDown') {
      event.preventDefault()
      setHighlightedPosition(Math.min(highlightedPosition + 1, lastPosition))
    }

    if (pressedKey == 'ArrowUp') {
      event.preventDefault()
      setHighlightedPosition(Math.max(highlightedPosition - 1, 0))
    }
  }

  function showComponent(component: FoundComponent) {
    return (
      <SearchRow
        key={component.link.href}
        component={component}
        isHighlighted={component == highlightedComponent}
        onChoose={handleChoose}
      />
    )
  }

  return (
    <Modal transparent visible onRequestClose={close}>
      <SearchRules />
      <View style={styles.screen}>
        <Pressable
          accessibilityLabel={en.closeMenu}
          id="docs-search-scrim"
          style={styles.scrim}
          tabIndex={-1}
          onPress={close}
        />

        <View
          accessibilityLabel={en.searchButton}
          id="docs-search-panel"
          ref={panelRef}
          style={styles.panel}
        >
          <View style={styles.field}>
            <Icon
              color="mutedForeground"
              height={18}
              name="search"
              width={18}
            />
            <TextInput
              accessibilityLabel={en.searchButton}
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
              placeholder={writeWithComponentCount(en.searchPlaceholder)}
              placeholderTextColor={design.mutedForeground}
              style={styles.input}
              value={typedText}
              onChangeText={handleType}
              onKeyPress={handleKeyPress}
              onSubmitEditing={handleSubmit}
            />
          </View>

          {isNothingFound && (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>{en.searchEmptyTitle}</Text>
              <Text style={styles.emptyLine}>{en.searchEmptyLine}</Text>
            </View>
          )}

          {isNothingFound == false && (
            <ScrollView
              contentContainerStyle={styles.found}
              id="docs-found"
              keyboardShouldPersistTaps="handled"
              style={styles.results}
            >
              {foundComponents.map(showComponent)}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  )
}

function SearchRow({ component, isHighlighted, onChoose }: SearchRowProps) {
  const [isHovered, setIsHovered] = useState(false)
  const { startResting, stopResting } = usePreparationOnRest(
    component.link.href,
  )

  function handlePress() {
    onChoose(component)
  }

  function handleHoverIn() {
    setIsHovered(true)
    startResting()
  }

  function handleHoverOut() {
    setIsHovered(false)
    stopResting()
  }

  function keepHighlightedRowVisible(row: unknown) {
    const canScroll = typeof Element != 'undefined' && row instanceof Element

    if (isHighlighted && canScroll) {
      row.scrollIntoView({ block: 'nearest' })
    }
  }

  const isMarked = isHighlighted || isHovered

  return (
    <Pressable
      ref={keepHighlightedRowVisible}
      accessibilityRole="link"
      aria-current={isHighlighted}
      style={[styles.row, isMarked && styles.markedRow]}
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={handlePress}
    >
      <Sign href={component.link.href} size={SIGN_SIZE} />
      <Text style={styles.rowName}>{component.link.label}</Text>
      <Text style={styles.rowGroup}>{component.groupTitle}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 96,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: design.scrim,
  },
  panel: {
    width: '100%',
    maxWidth: 560,
    height: 440,
    overflow: 'hidden',
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: design.border,
    backgroundColor: design.background,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  input: {
    flex: 1,
    height: 54,
    color: design.foreground,
    fontSize: design.bodySize,
  },
  results: {
    flex: 1,
  },
  found: {
    padding: 8,
  },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: design.radiusMedium,
  },
  markedRow: {
    backgroundColor: design.secondary,
  },
  rowName: {
    flex: 1,
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  rowGroup: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 24,
  },
  emptyTitle: {
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '600',
  },
  emptyLine: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
    textAlign: 'center',
  },
})
