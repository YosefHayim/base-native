import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Pressable,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  View,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Announcement } from '../../device/announcement'
import { Spinner } from '../../feedback/spinner/spinner'
import { CloseIcon } from '../../icons/single/close-glyph'
import { SearchIcon } from '../../icons/single/search-glyph'
import { ScreenField } from '../../screens/screen-field'
import { Text } from '../../words-and-labels/text/text'
import { type AddressRowElement, AddressSearchRow } from './row'
import {
  type Address,
  type AddressSuggestion,
  fillAddress,
  readNextRow,
  splitTypedUnit,
} from './rules'

export interface AddressSearchBoxWords {
  byHand: string
  clear: string
  searching: string
  noMatch: string
  failed: string
  tryAgain: string
  found: (count: number) => string
}

interface AddressSearchBoxProps {
  label: string
  placeholder: string
  words: AddressSearchBoxWords
  startWords: string
  unitWords: readonly string[]
  attribution: ReactNode
  onSearch: (search: string) => Promise<readonly AddressSuggestion[]>
  onPick: ((picked: AddressSuggestion) => Promise<Partial<Address>>) | undefined
  onFound: (address: Address) => void
  onByHand: (address: Address) => void
}

type SearchStatus = 'idle' | 'searching' | 'found' | 'failed'

export function AddressSearchBox({
  label,
  placeholder,
  words,
  startWords,
  unitWords,
  attribution,
  onSearch,
  onPick,
  onFound,
  onByHand,
}: AddressSearchBoxProps) {
  const styles = useStyles(createStyles)
  const [typedWords, setTypedWords] = useState(startWords)
  const [status, setStatus] = useState<SearchStatus>('idle')
  const [suggestions, setSuggestions] = useState<readonly AddressSuggestion[]>(
    [],
  )
  // The words that the results below belong to.
  const [answeredSearch, setAnsweredSearch] = useState('')
  const [pickedId, setPickedId] = useState<string | null>(null)

  const field = useRef<TextInputInstance>(null)
  const rows = useRef(new Map<number, AddressRowElement>())
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Only the answer to the newest question counts, however late others come.
  const newestSearch = useRef(0)
  // The same for the address of a picked result.
  const newestPick = useRef(0)

  const { search, unit } = splitTypedUnit(typedWords, unitWords)
  const areResultsCurrent = answeredSearch == search
  const hasNoMatch = status == 'found' && suggestions.length == 0
  const isPanelOpen = hasNoMatch || status == 'failed' || suggestions.length > 0

  useEffect(function stopSearchingWhenLeaving() {
    return function forgetSearch() {
      clearTimeout(typingTimer.current)
      newestSearch.current += 1
      newestPick.current += 1
    }
  }, [])

  // Somebody goes on by hand or with other words, so a late address is not
  // wanted any more.
  function forgetPick() {
    newestPick.current += 1
    setPickedId(null)
  }

  async function searchFor(wantedSearch: string) {
    clearTimeout(typingTimer.current)
    newestSearch.current += 1

    const searchNumber = newestSearch.current

    setStatus('searching')

    try {
      const foundSuggestions = await onSearch(wantedSearch)

      if (searchNumber == newestSearch.current) {
        setSuggestions(foundSuggestions)
        setAnsweredSearch(wantedSearch)
        setStatus('found')
      }
    } catch {
      if (searchNumber == newestSearch.current) {
        setSuggestions([])
        setStatus('failed')
      }
    }
  }

  function handleType(nextWords: string) {
    const nextSearch = splitTypedUnit(nextWords, unitWords).search

    setTypedWords(nextWords)
    forgetPick()

    // An apartment changes nothing for the service.
    if (nextSearch == search && status != 'idle') {
      return
    }

    clearTimeout(typingTimer.current)

    if (nextSearch.length < LEAST_LETTERS) {
      newestSearch.current += 1
      setSuggestions([])
      setStatus('idle')
      return
    }

    typingTimer.current = setTimeout(function startSearch() {
      searchFor(nextSearch)
    }, TYPING_PAUSE)
  }

  function clearWords() {
    handleType('')
    field.current?.focus()
  }

  function tryAgain() {
    searchFor(search)
  }

  function enterByHand() {
    forgetPick()
    onByHand(fillAddress({ street: search }, unit))
  }

  async function pickSuggestion(suggestion: AddressSuggestion) {
    if (pickedId != null || areResultsCurrent == false) {
      return
    }

    newestPick.current += 1

    const pickNumber = newestPick.current
    let foundAddress = suggestion.address

    if (foundAddress == null && onPick != null) {
      setPickedId(suggestion.id)

      try {
        foundAddress = await onPick(suggestion)
      } catch {
        // The street alone is better than nothing: the rest is typed by hand.
        foundAddress = undefined
      }
    }

    if (pickNumber != newestPick.current) {
      return
    }

    onFound(fillAddress(foundAddress ?? { street: suggestion.title }, unit))
  }

  // Enter before the results are there asks for them at once, and picks none:
  // the old ones are another street.
  function pickFirstSuggestion() {
    const firstSuggestion = suggestions[0]
    const isWaitingToSearch = status == 'found' && areResultsCurrent == false

    if (isWaitingToSearch && search.length >= LEAST_LETTERS) {
      searchFor(search)
      return
    }

    if (firstSuggestion != null && status == 'found') {
      pickSuggestion(firstSuggestion)
    }
  }

  function keepRow(rowIndex: number, row: AddressRowElement | null) {
    if (row == null) {
      rows.current.delete(rowIndex)
      return
    }

    rows.current.set(rowIndex, row)
  }

  function goToField() {
    field.current?.focus()
  }

  function moveFromRow(rowIndex: number | null, step: 1 | -1) {
    const nextRow = readNextRow(rowIndex, step, suggestions.length + 1)

    if (nextRow == null) {
      goToField()
      return
    }

    rows.current.get(nextRow)?.focus()
  }

  function handleFieldKey(event: TextInputKeyPressEvent) {
    if (event.nativeEvent.key == 'ArrowDown') {
      event.preventDefault()
      moveFromRow(null, 1)
    }

    if (event.nativeEvent.key == 'Escape') {
      clearWords()
    }
  }

  function readSpokenStatus() {
    if (status == 'searching') {
      return words.searching
    }

    if (hasNoMatch) {
      return words.noMatch
    }

    if (status == 'failed') {
      return words.failed
    }

    if (status == 'found') {
      return words.found(suggestions.length)
    }

    return ''
  }

  return (
    <View>
      <ScreenField
        autoCapitalize="words"
        autoComplete="off"
        autoCorrect={false}
        end={
          <SearchEnd
            clearLabel={words.clear}
            isEmpty={typedWords == ''}
            isSearching={status == 'searching'}
            onClear={clearWords}
          />
        }
        label={label}
        placeholder={placeholder}
        ref={field}
        returnKeyType="search"
        spellCheck={false}
        submitBehavior="submit"
        value={typedWords}
        onChangeText={handleType}
        onKeyPress={handleFieldKey}
        onSubmitEditing={pickFirstSuggestion}
      />

      <View style={[styles.results, isPanelOpen && styles.panel]}>
        {hasNoMatch && <Text style={styles.note}>{words.noMatch}</Text>}

        {status == 'failed' && (
          <View style={styles.failed}>
            <Text style={styles.failedWords}>{words.failed}</Text>
            <Button
              entrance="none"
              label={words.tryAgain}
              size="sm"
              variant="outline"
              onPress={tryAgain}
            />
          </View>
        )}

        {suggestions.map(function showSuggestion(suggestion, rowIndex) {
          return (
            <AddressSearchRow
              description={suggestion.description}
              distance={suggestion.distance}
              iconName="place"
              isBusy={suggestion.id == pickedId}
              isOutdated={areResultsCurrent == false}
              key={suggestion.id}
              rowIndex={rowIndex}
              search={search}
              title={suggestion.title}
              onKeep={keepRow}
              onLeave={goToField}
              onMove={moveFromRow}
              onPress={function pick() {
                pickSuggestion(suggestion)
              }}
            />
          )
        })}

        <AddressSearchRow
          iconName="edit"
          rowIndex={suggestions.length}
          search=""
          title={words.byHand}
          onKeep={keepRow}
          onLeave={goToField}
          onMove={moveFromRow}
          onPress={enterByHand}
        />
      </View>

      {suggestions.length > 0 && attribution}

      <Announcement words={readSpokenStatus()} />
    </View>
  )
}

const LEAST_LETTERS = 3
const TYPING_PAUSE = 250

interface SearchEndProps {
  isEmpty: boolean
  isSearching: boolean
  clearLabel: string
  onClear: () => void
}

function SearchEnd({
  isEmpty,
  isSearching,
  clearLabel,
  onClear,
}: SearchEndProps) {
  const styles = useStyles(createStyles)

  if (isSearching) {
    return (
      <View aria-hidden style={styles.end}>
        <Spinner entrance="none" size="sm" />
      </View>
    )
  }

  if (isEmpty) {
    return (
      <View aria-hidden style={styles.end}>
        <SearchIcon color="mutedForeground" height={18} width={18} />
      </View>
    )
  }

  return (
    <Pressable
      accessibilityLabel={clearLabel}
      accessibilityRole="button"
      style={styles.end}
      onPress={onClear}
    >
      <CloseIcon color="mutedForeground" height={16} width={16} />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    end: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
    // The edge is always there, so nothing moves when the results come.
    results: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    panel: {
      borderColor: design.border,
      backgroundColor: design.background,
    },
    note: {
      padding: 14,
      borderBottomWidth: 1,
      borderColor: design.border,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    failed: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    failedWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
