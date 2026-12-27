import { useRef, useState } from 'react'
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputKeyPressEvent,
  useWindowDimensions,
  View,
} from 'react-native'

import { CheckMark } from './check-mark'
import { type Direction, useDirection } from './direction'
import { Flag, listFlagCodes } from './flag'
import { SearchMark } from './marks'
import { useModalRoom } from './modal-room'
import type { PhoneCountry } from './phone-field-countries'
import { searchPhoneCountries } from './phone-field-rules'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

export interface WindowFrame {
  left: number
  top: number
  width: number
  height: number
}

interface PhoneCountryListProps {
  countries: readonly PhoneCountry[]
  chosenCountry: PhoneCountry
  fieldFrame: WindowFrame
  searchLabel: string
  emptyLabel: string
  closeLabel: string
  onChoose: (country: PhoneCountry) => void
  onClose: () => void
}

interface CountryRowProps {
  country: PhoneCountry
  isChosen: boolean
  isHighlighted: boolean
  onChoose: (country: PhoneCountry) => void
}

const ROW_HEIGHT = 40
const ROWS_ABOVE_CHOSEN = 2
const LIST_HEIGHT = 340
const LIST_WIDTH = 320
const GAP = 6
const SCREEN_EDGE = 12
const PHONE_SCREEN_WIDTH = 640
const PHONE_TOP_SHARE = 0.08
// Short enough to stay above the keyboard.
const PHONE_HEIGHT_SHARE = 0.44

export function PhoneCountryList({
  countries,
  chosenCountry,
  fieldFrame,
  searchLabel,
  emptyLabel,
  closeLabel,
  onChoose,
  onClose,
}: PhoneCountryListProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const direction = useDirection()
  const isMotionReduced = useReducedMotion()
  const screen = useWindowDimensions()
  const room = useModalRoom()
  const listRef = useRef<FlatList<PhoneCountry>>(null)

  const [search, setSearch] = useState('')
  const [highlightedPlace, setHighlightedPlace] = useState(0)

  const isPhone = screen.width < PHONE_SCREEN_WIDTH
  // Only a phone gets the dark cover. On a wide screen the card stands beside
  // its field, which is measured from below the status bar.
  const coversBars = isPhone && room.coversBars
  let roomTop = 0

  if (coversBars) {
    roomTop = room.top
  }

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
    <Modal
      animationType={pickAnimation(isMotionReduced)}
      navigationBarTranslucent={coversBars}
      statusBarTranslucent={coversBars}
      transparent
      visible
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityLabel={closeLabel}
        accessibilityRole="button"
        style={[looks.backdrop, isPhone && looks.backdropOnPhone]}
        onPress={onClose}
      />

      <View
        dir={direction}
        style={[
          looks.card,
          placeCard(fieldFrame, screen, direction),
          { marginTop: roomTop },
        ]}
      >
        <View style={looks.searchRow}>
          <SearchMark color={theme.mutedForeground} />
          <TextInput
            accessibilityLabel={searchLabel}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            placeholder={searchLabel}
            placeholderTextColor={theme.mutedForeground}
            style={looks.search}
            submitBehavior="submit"
            underlineColorAndroid={theme.transparent}
            value={search}
            onChangeText={changeSearch}
            onKeyPress={handleKeyPress}
            onSubmitEditing={chooseHighlighted}
          />
        </View>

        <FlatList
          ref={listRef}
          contentContainerStyle={looks.rows}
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
    </Modal>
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

  function choose() {
    onChoose(country)
  }

  function pickRowLook({ pressed }: { pressed: boolean }) {
    return [looks.row, (pressed || isHighlighted) && looks.rowHighlighted]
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
      <Text numberOfLines={1} style={looks.name}>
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

function measureRow(_countries: unknown, index: number) {
  return { length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index }
}

function pickAnimation(isMotionReduced: boolean) {
  if (isMotionReduced) {
    return 'none'
  }

  return 'fade'
}

function readCountryCode(country: PhoneCountry): string {
  return country.code
}

function placeCard(
  field: WindowFrame,
  screen: { width: number; height: number },
  direction: Direction,
) {
  if (screen.width < PHONE_SCREEN_WIDTH) {
    return {
      left: SCREEN_EDGE,
      top: screen.height * PHONE_TOP_SHARE,
      width: screen.width - SCREEN_EDGE * 2,
      maxHeight: screen.height * PHONE_HEIGHT_SHARE,
    }
  }

  const width = Math.max(field.width, LIST_WIDTH)
  const furthestLeft = screen.width - width - SCREEN_EDGE
  const wantedLeft = pickWantedLeft(field, width, direction)
  const left = Math.max(Math.min(wantedLeft, furthestLeft), SCREEN_EDGE)
  const topBelow = field.top + field.height + GAP
  const topAbove = field.top - LIST_HEIGHT - GAP
  const fitsBelow = topBelow + LIST_HEIGHT + SCREEN_EDGE <= screen.height
  const place = { left, width, maxHeight: LIST_HEIGHT }

  if (fitsBelow || topAbove < SCREEN_EDGE) {
    return { ...place, top: topBelow }
  }

  // A short list above the field still ends right at the field.
  return { ...place, bottom: screen.height - field.top + GAP }
}

// The card and the field share the edge where the country stands.
function pickWantedLeft(
  field: WindowFrame,
  cardWidth: number,
  direction: Direction,
): number {
  if (direction == 'rtl') {
    return field.left + field.width - cardWidth
  }

  return field.left
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFill,
    },
    backdropOnPhone: {
      backgroundColor: theme.scrim,
    },
    card: {
      position: 'absolute',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.background,
      boxShadow: theme.panelShadow,
    },
    searchRow: {
      height: theme.controlHeightLarge,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      borderBottomWidth: 1,
      borderColor: theme.border,
    },
    search: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      margin: 0,
      padding: 0,
      color: theme.foreground,
      fontSize: theme.labelSize,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    list: {
      flexGrow: 0,
      flexShrink: 1,
    },
    rows: {
      padding: theme.captionGap,
    },
    row: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      paddingHorizontal: theme.actionGap,
      borderRadius: theme.radiusMedium,
    },
    rowHighlighted: {
      backgroundColor: theme.accent,
    },
    name: {
      flex: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    dial: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontVariant: ['tabular-nums'],
      writingDirection: 'ltr',
    },
    empty: {
      padding: theme.dialogGap,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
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
      backgroundColor: theme.secondary,
    },
    lettersText: {
      color: theme.mutedForeground,
      fontSize: 9,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
