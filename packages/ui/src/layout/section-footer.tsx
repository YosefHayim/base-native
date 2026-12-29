import { useEffect, useRef, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Button, type ButtonStatus } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { focusFirstButton } from '../device/undo-focus'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { Icon, type IconName } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { RisingWindow } from './rising-window'
import {
  listChangeIds,
  listChangeLabels,
  pickFooterView,
  type SectionFooterChange,
} from './section-footer-changes'
import { useShare } from './use-spring'

export type { SectionFooterChange } from './section-footer-changes'

interface SectionFooterWords extends Pick<SharedWords, 'undo' | 'tryAgain'> {
  changes: (count: number) => string
  save: string
  saved: string
  notSaved: string
  undoAll: string
  undoChange: (label: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    sectionFooter: SectionFooterWords
  }
}

export const englishWords = {
  changes(count: number) {
    if (count == 1) {
      return '1 change'
    }

    return `${count} changes`
  },
  save: 'Save',
  saved: 'Saved',
  notSaved: 'Not saved, please try again',
  // Only heard, with a screen reader.
  undoAll: 'Undo all changes',
  undoChange(label: string) {
    return `Undo ${label}`
  },
}

interface SectionFooterProps {
  changes: readonly SectionFooterChange[]
  // One id from the list, or every id for "undo all".
  onUndo: (changeIds: readonly string[]) => void
  onSave: () => ScreenAnswer | Promise<ScreenAnswer>
  // Stands here while nothing is changed, such as who saved last.
  note?: string
  saveLabel?: string
  savedLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ChangeProps {
  change: SectionFooterChange
}

interface ChangeRowProps extends ChangeProps {
  isSaving: boolean
  onUndo: (changeId: string) => void
}

interface SummaryProps {
  changes: readonly SectionFooterChange[]
  isListOpen: boolean
  onToggleList: () => void
}

// Nobody has to remember what they touched: the bar rises with the first change,
// shows it from old to new, and takes back any one of them.
export function SectionFooter({
  changes,
  onUndo,
  onSave,
  note,
  saveLabel,
  savedLabel,
  style,
  entrance,
}: SectionFooterProps) {
  const words = useWords('sectionFooter', englishWords, {
    save: saveLabel,
    saved: savedLabel,
  })
  const looks = useLooks(describeLooks)
  const barRef = useRef<ViewInstance | null>(null)
  const [isListOpen, setIsListOpen] = useState(false)
  const [hasJustSaved, setHasJustSaved] = useState(false)
  const [shownChanges, setShownChanges] = useState(changes)
  const { isSending, problem, clearProblem, send } = useScreenSend(
    words.notSaved,
  )

  const view = pickFooterView({
    changeCount: changes.length,
    isSaving: isSending,
    hasJustSaved,
  })
  const hasSeveral = shownChanges.length > 1

  // While the bar leaves, it keeps the last changes instead of an empty line.
  if (changes.length > 0 && changes != shownChanges) {
    setShownChanges(changes)
  }

  if (isListOpen && (view != 'changed' || changes.length == 1)) {
    setIsListOpen(false)
  }

  useEffect(
    function sinkAfterAMoment() {
      if (hasJustSaved == false) {
        return
      }

      const moment = setTimeout(function forgetGoodNews() {
        setHasJustSaved(false)
      }, SAVED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(moment)
      }
    },
    [hasJustSaved],
  )

  async function askAppToSave() {
    const foundProblem = await onSave()

    if (foundProblem == null) {
      setHasJustSaved(true)
    }

    return foundProblem
  }

  function save() {
    setHasJustSaved(false)
    void send(askAppToSave)
  }

  function undoAll() {
    clearProblem()
    onUndo(listChangeIds(changes))
  }

  function undoOne(changeId: string) {
    clearProblem()
    onUndo([changeId])
    // The pressed row leaves, and the keyboard goes on from the bar.
    focusFirstButton(barRef.current)
  }

  function toggleList() {
    setIsListOpen(isListOpen == false)
  }

  let undoLabel = words.undoAll
  let saveWords = words.save
  let saveStatus: ButtonStatus = 'idle'
  let spokenWords = ''

  if (hasSeveral == false) {
    undoLabel = words.undo
  }

  if (isSending) {
    saveStatus = 'loading'
  }

  if (view == 'changed') {
    spokenWords = words.changes(shownChanges.length)
  }

  if (view == 'saved') {
    spokenWords = words.saved
  }

  if (problem != null) {
    saveWords = words.tryAgain
    spokenWords = problem.message
  }

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View style={[looks.footer, style]}>
        <RisingWindow isOpen={view != 'rest'}>
          <View ref={barRef} style={looks.bar}>
            <CrossFade name={pickSheet(view)}>
              {view == 'saved' && (
                <View style={looks.saved}>
                  <CheckMark />
                  <Text style={looks.strong}>{words.saved}</Text>
                </View>
              )}

              {view != 'saved' && (
                <View>
                  <RisingWindow followsContent isOpen={isListOpen}>
                    <ScrollView style={looks.list}>
                      {shownChanges.map(function toRow(change) {
                        return (
                          <ChangeRow
                            change={change}
                            isSaving={isSending}
                            key={change.id}
                            onUndo={undoOne}
                          />
                        )
                      })}
                    </ScrollView>
                  </RisingWindow>

                  <View style={looks.line}>
                    <Summary
                      changes={shownChanges}
                      isListOpen={isListOpen}
                      onToggleList={toggleList}
                    />

                    <View style={looks.answers}>
                      <Button
                        disabled={isSending}
                        entrance="none"
                        icon={<Icon height={18} name="undo" width={18} />}
                        label={undoLabel}
                        onPress={undoAll}
                        size="icon"
                        variant="ghost"
                      />

                      <Button
                        entrance="none"
                        label={saveWords}
                        onPress={save}
                        status={saveStatus}
                        style={looks.save}
                      />
                    </View>
                  </View>

                  {problem != null && (
                    <Text style={looks.problem}>{problem.message}</Text>
                  )}
                </View>
              )}
            </CrossFade>
          </View>
        </RisingWindow>

        {note != null && (
          <RisingWindow isOpen={view == 'rest'}>
            <Text style={looks.note}>{note}</Text>
          </RisingWindow>
        )}

        <Announcement words={spokenWords} />
      </View>
    </Entrance>
  )
}

function Summary({ changes, isListOpen, onToggleList }: SummaryProps) {
  const words = useWords('sectionFooter', englishWords)
  const looks = useLooks(describeLooks)
  const turn = useShare(isListOpen, 'front')
  const [onlyChange] = changes

  if (changes.length == 1 && onlyChange != null) {
    return (
      <View style={looks.summary}>
        <Text numberOfLines={1} style={looks.quiet}>
          {onlyChange.label}
        </Text>
        <OldToNew change={onlyChange} />
      </View>
    )
  }

  function pickSummaryLook({ pressed }: PressableStateCallbackType) {
    return [looks.summary, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: isListOpen }}
      aria-expanded={isListOpen}
      onPress={onToggleList}
      style={pickSummaryLook}
    >
      <View style={looks.firstLine}>
        <MovingNumber numberOfLines={1} style={looks.strong}>
          {words.changes(changes.length)}
        </MovingNumber>

        <View style={{ transform: [{ rotate: `${turn * 180}deg` }] }}>
          <Icon
            color="mutedForeground"
            height={16}
            name="chevron-up"
            width={16}
          />
        </View>
      </View>

      <Text numberOfLines={1} style={looks.quiet}>
        {listChangeLabels(changes)}
      </Text>
    </Pressable>
  )
}

function ChangeRow({ change, isSaving, onUndo }: ChangeRowProps) {
  const words = useWords('sectionFooter', englishWords)
  const looks = useLooks(describeLooks)

  function undoThis() {
    onUndo(change.id)
  }

  return (
    <View style={looks.row}>
      <View style={looks.summaryWords}>
        <Text numberOfLines={1} style={looks.quiet}>
          {change.label}
        </Text>
        <OldToNew change={change} />
      </View>

      <Button
        disabled={isSaving}
        entrance="none"
        icon={<Icon height={18} name="undo" width={18} />}
        label={words.undoChange(change.label)}
        onPress={undoThis}
        size="icon"
        variant="ghost"
      />
    </View>
  )
}

function OldToNew({ change }: ChangeProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useRightToLeft()
  let arrow: IconName = 'arrow-right'

  if (isRightToLeft) {
    arrow = 'arrow-left'
  }

  return (
    <View style={looks.firstLine}>
      {change.from != null && (
        <>
          <Text numberOfLines={1} style={looks.old}>
            {change.from}
          </Text>
          <Icon color="mutedForeground" height={14} name={arrow} width={14} />
        </>
      )}
      <Text numberOfLines={1} style={looks.strong}>
        {change.to}
      </Text>
    </View>
  )
}

// The bar keeps its changes while it leaves without saving.
function pickSheet(view: 'rest' | 'changed' | 'saved') {
  if (view == 'saved') {
    return 'saved'
  }

  return 'changed'
}

const SAVED_MILLISECONDS = 1600
const LINE_HEIGHT = 44
const MOST_LIST_HEIGHT = 260
// With less room than this, the buttons take a line of their own.
const COMFORTABLE_SUMMARY_WIDTH = 132
// The words take the room that is left, and an own line belongs to the buttons.
const TAKES_MOST_ROOM = 1000

function describeLooks(design: Design) {
  const words = {
    fontSize: design.labelSize,
    lineHeight: design.labelSize + 6,
  }

  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    footer: {
      alignSelf: 'stretch',
    },
    bar: {
      paddingVertical: design.actionGap,
      paddingStart: design.dialogGap,
      paddingEnd: design.actionGap,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    line: {
      minHeight: LINE_HEIGHT,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.captionGap,
    },
    // On a phone a row wraps only when a second child may shrink as well.
    answers: {
      flexGrow: 1,
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    save: {
      flexGrow: 1,
    },
    summary: {
      flexGrow: TAKES_MOST_ROOM,
      flexShrink: 1,
      flexBasis: COMFORTABLE_SUMMARY_WIDTH,
      minWidth: 0,
      minHeight: LINE_HEIGHT,
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.6,
    },
    summaryWords: {
      flex: 1,
      minWidth: 0,
    },
    strong: {
      ...words,
      flexShrink: 1,
      color: design.foreground,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    old: {
      ...words,
      flexShrink: 1,
      color: design.mutedForeground,
      fontVariant: ['tabular-nums'],
    },
    firstLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    list: {
      maxHeight: MOST_LIST_HEIGHT,
      flexGrow: 0,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 56,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    problem: {
      paddingVertical: design.captionGap,
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    saved: {
      minHeight: LINE_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    note: {
      paddingVertical: design.actionGap,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
