import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Pressable,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  View,
} from 'react-native'

import { type AddressRowElement, AddressSearchRow } from './address-search-row'
import {
  type Address,
  type AddressSuggestion,
  fillAddress,
  readNextRow,
  splitTypedUnit,
} from './address-search-rules'
import { Announcement } from './announcement'
import { Button } from './button'
import { Icon } from './icon'
import { ScreenField } from './screen-field'
import { Spinner } from './spinner'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export interface AddressSearchBoxLabels {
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
  labels: AddressSearchBoxLabels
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
  labels,
  startWords,
  unitWords,
  attribution,
  onSearch,
  onPick,
  onFound,
  onByHand,
}: AddressSearchBoxProps) {
  const looks = useLooks(describeLooks)
  const [typedWords, setTypedWords] = useState(startWords)
  const [status, setStatus] = useState<SearchStatus>('idle')
  const [suggestions, setSuggestions] = useState<readonly AddressSuggestion[]>(
    [],
  )
  const [pickedId, setPickedId] = useState<string | null>(null)

  const field = useRef<TextInputInstance>(null)
  const rows = useRef(new Map<number, AddressRowElement>())
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Only the answer to the newest question counts, however late others come.
  const newestSearch = useRef(0)

  const { search, unit } = splitTypedUnit(typedWords, unitWords)
  const hasNoMatch = status == 'found' && suggestions.length == 0
  const isPanelOpen = hasNoMatch || status == 'failed' || suggestions.length > 0

  useEffect(function stopSearchingWhenLeaving() {
    return function forgetSearch() {
      clearTimeout(typingTimer.current)
      newestSearch.current += 1
    }
  }, [])

  async function searchFor(wantedSearch: string) {
    newestSearch.current += 1

    const searchNumber = newestSearch.current

    setStatus('searching')

    try {
      const foundSuggestions = await onSearch(wantedSearch)

      if (searchNumber == newestSearch.current) {
        setSuggestions(foundSuggestions)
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
    onByHand(fillAddress({ street: search }, unit))
  }

  async function pickSuggestion(suggestion: AddressSuggestion) {
    if (pickedId != null) {
      return
    }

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

    onFound(fillAddress(foundAddress ?? { street: suggestion.title }, unit))
  }

  function pickFirstSuggestion() {
    const firstSuggestion = suggestions[0]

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
      return labels.searching
    }

    if (hasNoMatch) {
      return labels.noMatch
    }

    if (status == 'failed') {
      return labels.failed
    }

    if (status == 'found') {
      return labels.found(suggestions.length)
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
            clearLabel={labels.clear}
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

      <View style={[looks.results, isPanelOpen && looks.panel]}>
        {hasNoMatch && <Text style={looks.note}>{labels.noMatch}</Text>}

        {status == 'failed' && (
          <View style={looks.failed}>
            <Text style={looks.failedWords}>{labels.failed}</Text>
            <Button
              entrance="none"
              label={labels.tryAgain}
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
              iconName="place"
              isBusy={suggestion.id == pickedId}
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
          title={labels.byHand}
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
  const looks = useLooks(describeLooks)

  if (isSearching) {
    return (
      <View aria-hidden style={looks.end}>
        <Spinner entrance="none" size="sm" />
      </View>
    )
  }

  if (isEmpty) {
    return (
      <View aria-hidden style={looks.end}>
        <Icon color="mutedForeground" height={18} name="search" width={18} />
      </View>
    )
  }

  return (
    <Pressable
      accessibilityLabel={clearLabel}
      accessibilityRole="button"
      style={looks.end}
      onPress={onClear}
    >
      <Icon color="mutedForeground" height={16} name="close" width={16} />
    </Pressable>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    end: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusLarge,
    },
    // The edge is always there, so nothing moves when the results come.
    results: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.transparent,
      borderRadius: theme.radiusLarge,
      borderCurve: 'continuous',
    },
    panel: {
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    note: {
      padding: 14,
      borderBottomWidth: 1,
      borderColor: theme.border,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    failed: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderBottomWidth: 1,
      borderColor: theme.border,
    },
    failedWords: {
      flex: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
  })

  return looks
}

prepareLooks(describeLooks)
