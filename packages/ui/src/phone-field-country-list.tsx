import { type RefObject, useRef, useState } from 'react'
import {
  FlatList,
  Pressable,
  StyleSheet,
  type TextInputKeyPressEvent,
  View,
  type ViewInstance,
} from 'react-native'
import { CheckMark } from './check-mark'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Flag, listFlagCodes } from './flag'
import { FloatingPanel } from './floating-panel'
import { CloseMark, SearchMark } from './marks'
import { describePanelLooks } from './panel-looks'
import type { PhoneCountry } from './phone-field-countries'
import { searchPhoneCountries } from './phone-field-rules'
import { Text, TextInput } from './text'
import { useRowHeight } from './use-row-height'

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
  const looks = useLooks(describeLooks)
  const { rows } = useLooks(describePanelLooks)
  const design = useDesign()
  const rowHeight = useRowHeight()
  const listRef = useRef<FlatList<PhoneCountry>>(null)

  const [search, setSearch] = useState('')
  const [highlightedPlace, setHighlightedPlace] = useState(0)

  const foundCountries = searchPhoneCountries(countries, search)
  const highlightedCountry = foundCountries[highlightedPlace]
  const chosenPlace = countries.indexOf(chosenCountry)
  const firstPlace = Math.max(chosenPlace - ROWS_ABOVE_CHOSEN, 0)

  function changeSearch(nextSearch: string) {
    setSearch(nextSearch)
    setHighlightedPlace(0)
    listRef.current?.scrollToOffset({ offset: 0, animated: false })
  }

  function chooseHighlighted() {
    if (highlightedCountry != null && search != '') {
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
        isHighlighted={search != '' && country == highlightedCountry}
        onChoose={onChoose}
      />
    )
  }

  return (
    <View style={looks.choice}>
      <View style={looks.searchRow}>
        <SearchMark color={design.mutedForeground} />
        <TextInput
          accessibilityLabel={searchLabel}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus
          placeholder={searchLabel}
          placeholderTextColor={design.mutedForeground}
          style={looks.search}
          submitBehavior="submit"
          underlineColorAndroid={design.transparent}
          value={search}
          onChangeText={changeSearch}
          onKeyPress={handleKeyPress}
          onSubmitEditing={chooseHighlighted}
        />
        <Pressable
          accessibilityLabel={closeLabel}
          accessibilityRole="button"
          hitSlop={CROSS_TOUCH_MARGIN}
          onPress={onClose}
        >
          <CloseMark color={design.mutedForeground} size={16} />
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        contentContainerStyle={rows}
        data={foundCountries}
        getItemLayout={measureRow}
        initialNumToRender={INITIAL_ROW_COUNT}
        initialScrollIndex={firstPlace}
        keyboardShouldPersistTaps="handled"
        keyExtractor={readCountryCode}
        ListEmptyComponent={<Text style={looks.empty}>{emptyLabel}</Text>}
        renderItem={showCountry}
        style={looks.list}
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
  const looks = useLooks(describeLooks)
  const panel = useLooks(describePanelLooks)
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
      accessibilityState={{ selected: isChosen }}
      style={pickRowLook}
      onPress={choose}
    >
      <CountryFlag country={country} />
      <Text numberOfLines={1} style={[panel.words, looks.name]}>
        {country.name}
      </Text>
      {isChosen && <CheckMark />}
      <Text style={looks.dial}>{`+${country.dial}`}</Text>
    </Pressable>
  )
}

// The kit has no flag for a few small places, so those show their letters.
export function CountryFlag({ country }: { country: PhoneCountry }) {
  const looks = useLooks(describeLooks)

  if (listFlagCodes().includes(country.code) == false) {
    return (
      <View style={looks.letters}>
        <Text style={looks.lettersText}>{country.code}</Text>
      </View>
    )
  }

  return (
    <View style={looks.flag}>
      <Flag code={country.code} entrance="none" height={14} width={21} />
    </View>
  )
}

function readCountryCode(country: PhoneCountry): string {
  return country.code
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    choice: {
      flexShrink: 1,
      maxHeight: LIST_HEIGHT,
    },
    searchRow: {
      height: design.controlHeightLarge,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    search: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      margin: 0,
      padding: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      outlineStyle: 'solid',
      outlineWidth: 0,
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

  return looks
}

prepareLooks(describeLooks)
