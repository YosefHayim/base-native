import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useRowHeight } from '../hooks/use-row-height'
import { useWords } from '../hooks/use-words'
import { CloseIcon } from '../icons/single/close-glyph'
import { PlusIcon } from '../icons/single/plus-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../overlays/dropdown-menu'
import { Text } from '../words-and-labels/text'
import {
  chooseOption,
  type Filter,
  type FilterChoices,
  type FilterPhrase,
  joinLabels,
  listFiltersToAdd,
  listPhrases,
  removeFilter,
  removeOptionalFilters,
} from './filter-bar-rules'

export type { Filter, FilterChoices, FilterOption } from './filter-bar-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    filterBar: FilterBarWords
  }
}

interface FilterBarWords {
  addFilter: string
  remove: string
  clear: string
  or: (earlier: string, last: string) => string
}

const englishWords = {
  addFilter: 'Add a filter',
  remove: 'Remove',
  clear: 'Clear',
  // Between the last two choices, such as "Travel or Food".
  or(earlier: string, last: string) {
    return `${earlier} or ${last}`
  },
}

interface FilterBarProps {
  // What the sentence is about, such as "Expenses".
  subject: string
  filters: readonly Filter[]
  value?: FilterChoices
  defaultValue?: FilterChoices
  onValueChange?: (choices: FilterChoices) => void
  // What is left, such as "3 expenses". A screen reader says every change.
  summary?: string
  words?: SomeWords<FilterBarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The filters are one sentence, and every choice in it is a word to press.
export function FilterBar({
  subject,
  filters,
  value,
  defaultValue = NOTHING_CHOSEN,
  onValueChange,
  summary,
  words: passedWords,
  style,
  entrance,
}: FilterBarProps) {
  const styles = useStyles(createStyles)
  const rowHeight = useRowHeight()
  const words = useWords('filterBar', englishWords, passedWords)
  const [choices, changeChoices] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [changedFilterId, setChangedFilterId] = useState('')

  const phrases = listPhrases(filters, choices)
  const filtersToAdd = listFiltersToAdd(filters, choices)

  const removablePhrases = phrases.filter(function isRemovable(phrase) {
    return phrase.filter.required != true
  })
  // One phrase is removed in its own list.
  const canClear = removablePhrases.length > 1

  function choose(filter: Filter, pressedValue: string) {
    setChangedFilterId(filter.id)
    changeChoices(chooseOption(choices, filter, pressedValue))
  }

  function clearFilters() {
    changeChoices(removeOptionalFilters(filters, choices))
  }

  return (
    <Entrance preset={entrance} style={[styles.bar, style]}>
      <View style={styles.sentenceRow}>
        <View
          style={[
            styles.sentence,
            {
              minHeight: rowHeight,
              paddingVertical: readLineOverlap(rowHeight),
            },
          ]}
        >
          <View style={styles.subject}>
            <SentenceWords>{subject}</SentenceWords>
          </View>

          {phrases.map(function showPhrase(phrase) {
            function removePhrase() {
              changeChoices(removeFilter(choices, phrase.filter.id))
            }

            return (
              <Phrase
                chosenValues={choices[phrase.filter.id] ?? []}
                key={phrase.filter.id}
                onChoose={choose}
                onRemove={removePhrase}
                phrase={phrase}
                removeLabel={words.remove}
                wasChanged={phrase.filter.id == changedFilterId}
                writeOr={words.or}
              />
            )
          })}
        </View>

        {filtersToAdd.length > 0 && (
          <AddFilter
            filters={filtersToAdd}
            isLabelShown={phrases.length == 0}
            label={words.addFilter}
            onChoose={choose}
          />
        )}
      </View>

      {(summary != null || canClear) && (
        <View style={styles.foot}>
          {summary != null && (
            <Text aria-live="polite" style={styles.summary}>
              {summary}
            </Text>
          )}

          {canClear && (
            <ClearButton label={words.clear} onPress={clearFilters} />
          )}
        </View>
      )}
    </Entrance>
  )
}

interface SentenceWordsProps {
  children: string
}

function SentenceWords({ children }: SentenceWordsProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.words, styles.quietWords]}>{children}</Text>
}

interface PhraseProps {
  phrase: FilterPhrase
  chosenValues: readonly string[]
  // The word that was just chosen arrives softly. The others stand still.
  wasChanged: boolean
  removeLabel: string
  writeOr: (earlier: string, last: string) => string
  onChoose: (filter: Filter, pressedValue: string) => void
  onRemove: () => void
}

function Phrase({
  phrase,
  chosenValues,
  wasChanged,
  removeLabel,
  writeOr,
  onChoose,
  onRemove,
}: PhraseProps) {
  const styles = useStyles(createStyles)
  const rowHeight = useRowHeight()
  const [isOpen, setIsOpen] = useState(false)
  const { filter, chosenLabels } = phrase
  const chosenWords = joinLabels(chosenLabels, writeOr)

  function chooseValue(pressedValue: string) {
    onChoose(filter, pressedValue)

    if (filter.multiple != true) {
      setIsOpen(false)
    }
  }

  return (
    <View
      style={[styles.phrase, { marginVertical: -readLineOverlap(rowHeight) }]}
    >
      <SentenceWords>{filter.lead}</SentenceWords>

      <DropdownMenu
        entrance="none"
        onOpenChange={setIsOpen}
        open={isOpen}
        style={styles.choice}
      >
        <DropdownMenuTrigger
          label={`${filter.label}: ${chosenWords}`}
          style={[styles.choicePlace, { minHeight: rowHeight }]}
        >
          <Entrance key={chosenWords} preset={pickArrival(wasChanged)}>
            <Text
              style={[
                styles.words,
                styles.chosenWords,
                isOpen && styles.chosenWordsOpen,
              ]}
            >
              {chosenWords}
            </Text>
          </Entrance>
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          <DropdownMenuLabel>{filter.label}</DropdownMenuLabel>

          {filter.options.map(function showOption(option) {
            return (
              <DropdownMenuCheckboxItem
                checked={chosenValues.includes(option.value)}
                key={option.value}
                onCheckedChange={function chooseThis() {
                  chooseValue(option.value)
                }}
              >
                {option.label}
              </DropdownMenuCheckboxItem>
            )
          })}

          {filter.required != true && <DropdownMenuSeparator />}

          {filter.required != true && (
            <DropdownMenuItem inset onPress={onRemove}>
              {removeLabel}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </View>
  )
}

interface AddFilterProps {
  filters: readonly Filter[]
  label: string
  isLabelShown: boolean
  onChoose: (filter: Filter, pressedValue: string) => void
}

// One press adds a whole phrase: the filter is the heading, not a step.
function AddFilter({ filters, label, isLabelShown, onChoose }: AddFilterProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const rowHeight = useRowHeight()

  // The circle ends where the page ends, and a finger still gets more room.
  const roomBesideMark = (ADD_MARK_SIZE - rowHeight) / 2

  return (
    <DropdownMenu entrance="none">
      <DropdownMenuTrigger
        label={label}
        style={[
          styles.add,
          { minHeight: rowHeight, minWidth: rowHeight },
          isLabelShown == false && { marginEnd: roomBesideMark },
        ]}
      >
        <View style={styles.addMark}>
          <PlusIcon color={design.foreground} width={14} />
        </View>

        {isLabelShown && <Text style={styles.actionWords}>{label}</Text>}
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        {filters.map(function showFilter(filter, position) {
          return (
            <View key={filter.id}>
              {position > 0 && <DropdownMenuSeparator />}

              <DropdownMenuGroup>
                <DropdownMenuLabel>{filter.label}</DropdownMenuLabel>

                {filter.options.map(function showOption(option) {
                  return (
                    <DropdownMenuItem
                      key={option.value}
                      onPress={function addThis() {
                        onChoose(filter, option.value)
                      }}
                    >
                      {option.label}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuGroup>
            </View>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface ClearButtonProps {
  label: string
  onPress: () => void
}

function ClearButton({ label, onPress }: ClearButtonProps) {
  const styles = useStyles(createStyles)
  const rowHeight = useRowHeight()

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.clear, { minHeight: rowHeight }]}
    >
      <Text style={styles.actionWords}>{label}</Text>
    </Pressable>
  )
}

interface FilterClauseProps {
  fieldLabel: string
  operatorLabel: string
  pickedLabel: string
  removeLabel: string
  onRemove: () => void
  style?: StyleProp<ViewStyle>
}

// One filter by itself, for a table or a search that has a row of them.
export function FilterClause({
  fieldLabel,
  operatorLabel,
  pickedLabel,
  removeLabel,
  onRemove,
  style,
}: FilterClauseProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const rowHeight = useRowHeight()

  return (
    <View style={[styles.clause, { minHeight: rowHeight }, style]}>
      <Text numberOfLines={1} style={styles.clauseWords}>
        <Text
          style={styles.clauseField}
        >{`${fieldLabel} ${operatorLabel} `}</Text>
        {pickedLabel}
      </Text>

      <Pressable
        accessibilityLabel={removeLabel}
        accessibilityRole="button"
        onPress={onRemove}
        style={function pickRemoveLook({ pressed }) {
          return [
            styles.remove,
            { minWidth: rowHeight, minHeight: rowHeight },
            pressed && styles.pressed,
          ]
        }}
      >
        <CloseIcon color={design.mutedForeground} width={14} />
      </Pressable>
    </View>
  )
}

const NOTHING_CHOSEN: FilterChoices = {}
const LINE_WIDTH = 1.5
const ADD_MARK_SIZE = 24
// The lines of a sentence belong together, closer than rows for a finger.
const SENTENCE_LINE_HEIGHT = 34

// A finger still gets the whole row: it reaches this far into the next line.
function readLineOverlap(rowHeight: number): number {
  return Math.max(rowHeight - SENTENCE_LINE_HEIGHT, 0) / 2
}

function pickArrival(wasChanged: boolean): EntrancePreset {
  if (wasChanged) {
    return 'rise'
  }

  return 'none'
}

function createStyles(design: Design) {
  // As wide as the space between two words of this size.
  const space = Math.round(design.titleSize / 4)

  const styles = StyleSheet.create({
    bar: {
      width: '100%',
    },
    sentenceRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.captionGap,
    },
    sentence: {
      flexShrink: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignContent: 'center',
      alignItems: 'center',
      columnGap: space,
    },
    subject: {
      minHeight: SENTENCE_LINE_HEIGHT,
      flexShrink: 1,
      justifyContent: 'center',
    },
    phrase: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 1,
      gap: space,
    },
    // Every word has the line, so they all stand at the same height.
    words: {
      color: design.foreground,
      fontSize: design.titleSize,
      letterSpacing: -0.2,
      borderBottomWidth: LINE_WIDTH,
      borderBottomColor: design.transparent,
    },
    quietWords: {
      color: design.mutedForeground,
    },
    choice: {
      flexShrink: 1,
    },
    choicePlace: {
      maxWidth: '100%',
    },
    chosenWords: {
      fontWeight: '600',
      borderBottomColor: design.switchTrack,
    },
    chosenWordsOpen: {
      borderBottomColor: design.primaryInk,
    },
    add: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    addMark: {
      alignItems: 'center',
      justifyContent: 'center',
      width: ADD_MARK_SIZE,
      height: ADD_MARK_SIZE,
      borderRadius: ADD_MARK_SIZE / 2,
      backgroundColor: design.secondary,
    },
    actionWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    foot: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
    },
    clear: {
      justifyContent: 'center',
    },
    summary: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    clause: {
      flexDirection: 'row',
      alignItems: 'center',
      maxWidth: '100%',
      paddingStart: design.buttonPaddingSmall,
      overflow: 'hidden',
      borderCurve: 'continuous',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    clauseWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    clauseField: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    remove: {
      alignItems: 'center',
      justifyContent: 'center',
      ...drawInsideRing(design.radiusMedium),
    },
    pressed: {
      backgroundColor: design.secondaryPressed,
    },
  })

  return styles
}

prepareStyles(createStyles)
