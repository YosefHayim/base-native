import { type RefObject, useRef, useState } from 'react'
import {
  FlatList,
  Pressable,
  StyleSheet,
  type TextInputKeyPressEvent,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useRowHeight } from '../../hooks/use-row-height'
import { CheckMark } from '../../icons/check-mark'
import { Flag, listFlagCodes } from '../../icons/flag'
import { CloseIcon } from '../../icons/single/close-glyph'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { describePanelLooks } from '../../overlays/panel-looks'
import { Text } from '../../words-and-labels/text/text'
import { SearchLine } from '../search-line'
import type { PhoneCountry } from './countries'
import { searchPhoneCountries } from './rules'

interface CountryChoiceProps {
  countries: readonly PhoneCountry[]
  chosenCountry: PhoneCountry
  searchLabel: string
  emptyLabel: string
  closeLabel: string
  onChoose: (country: PhoneCountry) => void
  onClose: () => void
}

interface PhoneCountryListProps extends CountryChoiceProps {
  isOpen: boolean
  frameRef: RefObject<ViewInstance | null>
  buttonRef: RefObject<ViewInstance | null>
}

// Only a browser knows a mouse that stands over a row.
interface CountryRowFace {
  pressed: boolean
  hovered?: boolean | undefined
}

interface CountryRowProps {
  country: PhoneCountry
  isChosen: boolean
  isHighlighted: boolean
  onChoose: (country: PhoneCountry) => void
}

const ROWS_ABOVE_CHOSEN = 2
const LIST_HEIGHT = 340
const LIST_WIDTH = 320
const CROSS_TOUCH_MARGIN = 14

export function PhoneCountryList({
  isOpen,
  frameRef,
  buttonRef,
  ...choice
}: PhoneCountryListProps) {
  return (
    <FloatingPanel
      anchorRef={frameRef}
      canShrink
      isAsWideAsAnchor
      isOpen={isOpen}
      keys="dialog"
      leastWidth={LIST_WIDTH}
      onClose={choice.onClose}
      openerRef={buttonRef}
    >
      <CountryChoice {...choice} />
    </FloatingPanel>
  )
}

// It lives only while the list is open, so each time the search starts empty.
function CountryChoice({
  countries,
  chosenCountry,
  searchLabel,
  emptyLabel,
  closeLabel,
  onChoose,
  onClose,
}: CountryChoiceProps) {
  const styles = useStyles(createStyles)
  const { rows } = useStyles(describePanelLooks)
  const design = useDesign()
  const rowHeight = useRowHeight()
  const listRef = useRef<FlatList<PhoneCountry>>(null)

  const [search, setSearch] = useState('')

  const chosenPlace = Math.max(countries.indexOf(chosenCountry), 0)
  const [highlightedPlace, setHighlightedPlace] = useState(chosenPlace)

  const foundCountries = searchPhoneCountries(countries, search)
  const highlightedCountry = foundCountries[highlightedPlace]
  let firstPlace = Math.max(chosenPlace - ROWS_ABOVE_CHOSEN, 0)
  let listName = 'all'

  // The list only draws rows near its first place, so what was found is a new
  // list that starts at the top.
  if (search != '') {
    firstPlace = 0
    listName = 'found'
  }

  function changeSearch(nextSearch: string) {
    setSearch(nextSearch)
    listRef.current?.scrollToOffset({ offset: 0, animated: false })

    if (nextSearch == '') {
      setHighlightedPlace(chosenPlace)
      return
    }

    setHighlightedPlace(0)
  }

  function chooseHighlighted() {
    if (highlightedCountry != null) {
      onChoose(highlightedCountry)
    }
  }

  function moveHighlight(change: number) {
    const lastPlace = foundCountries.length - 1
    const nextPlace = Math.max(highlightedPlace + change, 0)
    const allowedPlace = Math.min(nextPlace, lastPlace)

    if (allowedPlace < 0) {
      return
    }

    setHighlightedPlace(allowedPlace)
    listRef.current?.scrollToIndex({
      index: allowedPlace,
      animated: false,
      viewPosition: 0.5,
    })
  }

  function handleKeyPress(event: TextInputKeyPressEvent) {
    switch (event.nativeEvent.key) {
      case 'ArrowDown':
        event.preventDefault()
        moveHighlight(1)
        return

      case 'ArrowUp':
        event.preventDefault()
        moveHighlight(-1)
        return
    }
  }

  function measureRow(_countries: unknown, index: number) {
    return { length: rowHeight, offset: rowHeight * index, index }
  }

  function showCountry({ item: country }: { item: PhoneCountry }) {
    return (
      <CountryRow
        country={country}
        isChosen={country == chosenCountry}
        isHighlighted={country == highlightedCountry}
        onChoose={onChoose}
      />
    )
  }

  return (
    <View style={styles.choice}>
      <SearchLine
        accessibilityLabel={searchLabel}
        autoFocus
        placeholder={searchLabel}
        submitBehavior="submit"
        value={search}
        onChangeText={changeSearch}
        onKeyPress={handleKeyPress}
        onSubmitEditing={chooseHighlighted}
      >
        <Pressable
          accessibilityLabel={closeLabel}
          accessibilityRole="button"
          hitSlop={CROSS_TOUCH_MARGIN}
          onPress={onClose}
        >
          <CloseIcon color={design.mutedForeground} width={16} />
        </Pressable>
      </SearchLine>

      <FlatList
        key={listName}
        ref={listRef}
        contentContainerStyle={rows}
        data={foundCountries}
        getItemLayout={measureRow}
        initialNumToRender={INITIAL_ROW_COUNT}
        initialScrollIndex={firstPlace}
        keyboardShouldPersistTaps="handled"
        keyExtractor={readCountryCode}
        ListEmptyComponent={<Text style={styles.empty}>{emptyLabel}</Text>}
        renderItem={showCountry}
        style={styles.list}
      />
    </View>
  )
}

const INITIAL_ROW_COUNT = 12

function CountryRow({
  country,
  isChosen,
  isHighlighted,
  onChoose,
}: CountryRowProps) {
  const styles = useStyles(createStyles)
  const panel = useStyles(describePanelLooks)
  const height = useRowHeight()

  function choose() {
    onChoose(country)
  }

  function pickRowLook({ pressed, hovered = false }: CountryRowFace) {
    const isPointed = pressed || hovered || isHighlighted

    return [
      panel.row,
      { height },
      isPointed && panel.rowPointed,
      isHighlighted && panel.rowMarked,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={`${country.name}, +${country.dial}`}
      accessibilityRole="button"
      aria-selected={isChosen}
      style={pickRowLook}
      onPress={choose}
    >
      <CountryFlag country={country} />
      <Text numberOfLines={1} style={[panel.words, styles.name]}>
        {country.name}
      </Text>
      {isChosen && <CheckMark />}
      <Text style={styles.dial}>{`+${country.dial}`}</Text>
    </Pressable>
  )
}

// The kit has no flag for a few small places, so those show their letters.
export function CountryFlag({ country }: { country: PhoneCountry }) {
  const styles = useStyles(createStyles)

  if (listFlagCodes().includes(country.code) == false) {
    return (
      <View style={styles.letters}>
        <Text style={styles.lettersText}>{country.code}</Text>
      </View>
    )
  }

  return (
    <View style={styles.flag}>
      <Flag code={country.code} entrance="none" height={14} width={21} />
    </View>
  )
}

function readCountryCode(country: PhoneCountry): string {
  return country.code
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    choice: {
      flexShrink: 1,
      maxHeight: LIST_HEIGHT,
    },
    list: {
      flexGrow: 0,
      flexShrink: 1,
    },
    name: {
      flex: 1,
    },
    dial: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      writingDirection: 'ltr',
    },
    empty: {
      padding: design.dialogGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    flag: {
      width: 21,
      height: 14,
      overflow: 'hidden',
      borderRadius: 3,
    },
    letters: {
      width: 21,
      height: 14,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 3,
      backgroundColor: design.secondary,
    },
    lettersText: {
      color: design.mutedForeground,
      fontSize: 9,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
