import {
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'

import { Button } from '../../buttons/button/button'
import { StatusButton } from '../../buttons/status-button/status-button'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { CheckMark } from '../../icons/check-mark'
import { Icon } from '../../icons/icon/icon'
import { ChevronUpIcon } from '../../icons/single/chevron-up-glyph'
import { UndoIcon } from '../../icons/single/undo-glyph'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance } from '../../motion/entrance/entrance'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { RisingWindow } from '../rising-window'
import { listChangeLabels } from './changes'
import {
  type SectionFooterChange,
  type SectionFooterProps,
  TurningArrow,
  useReadingArrow,
  useSectionFooter,
  useSectionFooterWords,
} from './parts'

export type { SectionFooterChange } from './parts'
export { englishWords } from './words'

// Nobody has to remember what they touched: the bar rises with the first change,
// shows it from old to new, and takes back any one of them.
export function SectionFooter(settings: SectionFooterProps) {
  const { note, style, entrance } = settings
  const styles = useStyles(createStyles)
  const { barRef, ...footer } = useSectionFooter(settings)

  return (
    <Entrance preset={entrance} style={styles.fill}>
      <View style={[styles.footer, style]}>
        <RisingWindow isOpen={footer.view != 'rest'}>
          <View ref={barRef} style={styles.bar}>
            <CrossFade name={footer.sheetName}>
              {footer.view == 'saved' && (
                <View style={styles.saved}>
                  <CheckMark />
                  <Text style={styles.strong}>{footer.savedWords}</Text>
                </View>
              )}

              {footer.view != 'saved' && (
                <View>
                  <RisingWindow followsContent isOpen={footer.isListOpen}>
                    <ScrollView style={styles.list}>
                      {footer.changes.map(function toRow(change) {
                        return (
                          <ChangeRow
                            change={change}
                            isSaving={footer.isSending}
                            key={change.id}
                            onUndo={footer.undoOne}
                          />
                        )
                      })}
                    </ScrollView>
                  </RisingWindow>

                  <View style={styles.line}>
                    <Summary
                      changes={footer.changes}
                      isListOpen={footer.isListOpen}
                      onToggleList={footer.toggleList}
                    />

                    <View style={styles.answers}>
                      <Button
                        disabled={footer.isSending}
                        entrance="none"
                        icon={<UndoIcon height={18} width={18} />}
                        label={footer.undoWords}
                        onPress={footer.undoAll}
                        size="icon"
                        variant="ghost"
                      />

                      <StatusButton
                        entrance="none"
                        label={footer.saveWords}
                        onPress={footer.save}
                        status={footer.saveStatus}
                        style={styles.save}
                      />
                    </View>
                  </View>

                  {footer.problem != null && (
                    <Text style={styles.problem}>{footer.problem.message}</Text>
                  )}
                </View>
              )}
            </CrossFade>
          </View>
        </RisingWindow>

        {note != null && (
          <RisingWindow isOpen={footer.view == 'rest'}>
            <Text style={styles.note}>{note}</Text>
          </RisingWindow>
        )}

        <Announcement words={footer.spokenWords} />
      </View>
    </Entrance>
  )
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

// The one change from old to new, or how many there are. A press shows them all.
function Summary({ changes, isListOpen, onToggleList }: SummaryProps) {
  const words = useSectionFooterWords()
  const styles = useStyles(createStyles)
  const [onlyChange] = changes

  if (changes.length == 1 && onlyChange != null) {
    return (
      <View style={styles.summary}>
        <Text numberOfLines={1} style={styles.quiet}>
          {onlyChange.label}
        </Text>
        <OldToNew change={onlyChange} />
      </View>
    )
  }

  function pickSummaryLook({ pressed }: PressableStateCallbackType) {
    return [styles.summary, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isListOpen}
      onPress={onToggleList}
      style={pickSummaryLook}
    >
      <View style={styles.firstLine}>
        <MovingNumber numberOfLines={1} style={styles.strong}>
          {words.changes(changes.length)}
        </MovingNumber>

        <TurningArrow isListOpen={isListOpen}>
          <ChevronUpIcon color="mutedForeground" height={16} width={16} />
        </TurningArrow>
      </View>

      <Text numberOfLines={1} style={styles.quiet}>
        {listChangeLabels(changes)}
      </Text>
    </Pressable>
  )
}

function ChangeRow({ change, isSaving, onUndo }: ChangeRowProps) {
  const words = useSectionFooterWords()
  const styles = useStyles(createStyles)

  function undoThis() {
    onUndo(change.id)
  }

  return (
    <View style={styles.row}>
      <View style={styles.summaryWords}>
        <Text numberOfLines={1} style={styles.quiet}>
          {change.label}
        </Text>
        <OldToNew change={change} />
      </View>

      <Button
        disabled={isSaving}
        entrance="none"
        icon={<UndoIcon height={18} width={18} />}
        label={words.undoChange(change.label)}
        onPress={undoThis}
        size="icon"
        variant="ghost"
      />
    </View>
  )
}

function OldToNew({ change }: ChangeProps) {
  const styles = useStyles(createStyles)
  const arrow = useReadingArrow()

  return (
    <View style={styles.firstLine}>
      {change.from != null && (
        <>
          <Text numberOfLines={1} style={styles.old}>
            {change.from}
          </Text>
          <Icon color="mutedForeground" height={14} name={arrow} width={14} />
        </>
      )}
      <Text numberOfLines={1} style={styles.strong}>
        {change.to}
      </Text>
    </View>
  )
}

const LINE_HEIGHT = 44
const MOST_LIST_HEIGHT = 260
// With less room than this, the buttons take a line of their own.
const COMFORTABLE_SUMMARY_WIDTH = 132
// The words take the room that is left, and an own line belongs to the buttons.
const TAKES_MOST_ROOM = 1000

function createStyles(design: Design) {
  const words = {
    fontSize: design.labelSize,
    lineHeight: design.labelSize + 6,
  }

  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
