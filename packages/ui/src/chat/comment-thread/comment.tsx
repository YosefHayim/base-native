import { type ComponentRef, useLayoutEffect, useRef, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import { UndoButton } from '../../buttons/undo-button/undo-button'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { focusFirstButton } from '../../device/undo-focus'
import { useUndoHold, useUndoSeconds } from '../../hooks/use-undo-hold'
import { WarningIcon } from '../../icons/single/warning-glyph'
import { Avatar, AvatarImage } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import { CommentField } from './field'
import { type CommentAuthor, hasWords, type ThreadComment } from './rules'
import type { CommentThreadWords } from './words'

interface CommentRowProps {
  comment: ThreadComment
  words: CommentThreadWords
  canChange: boolean
  // A fine line leads down to the next one.
  hasNext: boolean
  // It is deleted, but there is still time to undo. The thread remembers it,
  // because this row may go away before the time is over.
  isLeaving: boolean
  // No, just after a row went away: the press was meant for that one.
  areRowsStill: () => boolean
  onEdit: (comment: ThreadComment) => void
  onLeavingChange: (comment: ThreadComment, isLeaving: boolean) => void
  onDelete: (comment: ThreadComment) => void
  onRetry: ((commentId: string) => void) | undefined
}

export function CommentRow({
  comment,
  words,
  canChange,
  hasNext,
  isLeaving,
  areRowsStill,
  onEdit,
  onLeavingChange,
  onDelete,
  onRetry,
}: CommentRowProps) {
  const styles = useStyles(createStyles)
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState('')

  function startEditing() {
    if (areRowsStill()) {
      setDraft(comment.text)
      setIsEditing(true)
    }
  }

  function stopEditing() {
    setIsEditing(false)
  }

  function saveDraft() {
    if (hasWords(draft) == false) {
      return
    }

    const newText = draft.trim()

    if (newText != comment.text) {
      onEdit({ ...comment, text: newText, edited: true })
    }

    setIsEditing(false)
  }

  function startLeaving() {
    if (areRowsStill()) {
      onLeavingChange(comment, true)
    }
  }

  // Undo ends the countdown, and so does its end. By then the comment is gone.
  function followCountdown(isCounting: boolean) {
    onLeavingChange(comment, isCounting)
  }

  function finishLeaving() {
    onDelete(comment)
  }

  function sendAgain() {
    if (areRowsStill()) {
      onRetry?.(comment.id)
    }
  }

  const isDeleted = comment.deleted == true
  const isPlainlyThere =
    isEditing == false && isLeaving == false && isDeleted == false
  const isWaiting = comment.status != null

  return (
    <View style={styles.row}>
      <View aria-hidden={true} style={styles.side}>
        <CommentFace author={comment.author} isDeleted={isDeleted} />
        {hasNext && <View style={styles.thread} />}
      </View>

      <View style={[styles.words, hasNext && styles.wordsBeforeNext]}>
        <View style={styles.heading}>
          <Text numberOfLines={1} style={styles.name}>
            {comment.author.name}
          </Text>

          <Text style={styles.time}>
            {comment.timeLabel}
            {comment.edited && isDeleted == false && ` · ${words.edited}`}
          </Text>
        </View>

        {isDeleted && <Text style={styles.deleted}>{words.deleted}</Text>}

        {isLeaving && (
          <LeavingComment
            words={words}
            onCommit={finishLeaving}
            onCountingChange={followCountdown}
          />
        )}

        {isEditing && (
          <View style={styles.editor}>
            <CommentField
              autoFocus={true}
              label={words.edit}
              onCancel={stopEditing}
              onSend={saveDraft}
              onTextChange={setDraft}
              text={draft}
            />

            <View style={styles.editorButtons}>
              <Button
                entrance="none"
                label={words.cancel}
                onPress={stopEditing}
                size="sm"
                variant="ghost"
              />
              <Button
                disabled={hasWords(draft) == false}
                entrance="none"
                label={words.save}
                onPress={saveDraft}
                size="sm"
              />
            </View>
          </View>
        )}

        {isPlainlyThere && (
          <Text
            selectable={true}
            style={[styles.text, isWaiting && styles.waitingText]}
          >
            {comment.text}
          </Text>
        )}

        {isPlainlyThere && comment.status == 'sending' && (
          <Text style={styles.status}>{words.sending}</Text>
        )}

        {isPlainlyThere && comment.status == 'failed' && (
          <View style={styles.actions}>
            <Failure words={words.failed} />
            {onRetry != null && (
              <QuietButton label={words.tryAgain} onPress={sendAgain} />
            )}
          </View>
        )}

        {isPlainlyThere && canChange && isWaiting == false && (
          <View style={styles.actions}>
            <QuietButton label={words.edit} onPress={startEditing} />
            <QuietButton label={words.delete} onPress={startLeaving} />
          </View>
        )}
      </View>
    </View>
  )
}

interface LeavingCommentProps {
  words: CommentThreadWords
  onCommit: () => void
  onCountingChange: (isCounting: boolean) => void
}

function LeavingComment({
  words,
  onCommit,
  onCountingChange,
}: LeavingCommentProps) {
  const styles = useStyles(createStyles)
  const place = useRef<ComponentRef<typeof View>>(null)
  const { isHeld, holdParts } = useUndoHold()
  const seconds = useUndoSeconds(UNDO_SECONDS)

  // "Delete" was pressed and is gone, so the keyboard goes on at "Undo".
  useLayoutEffect(function moveFocusAlong() {
    focusFirstButton(place.current)
  }, [])

  return (
    <View {...holdParts} ref={place} style={styles.leaving}>
      <Text style={styles.leavingWords}>{words.deleted}</Text>
      <UndoButton
        counting={true}
        label={words.delete}
        onCommit={onCommit}
        onCountingChange={onCountingChange}
        paused={isHeld}
        seconds={seconds}
        size="sm"
        words={{ undo: words.undo }}
        variant="outline"
      />
    </View>
  )
}

interface CommentFaceProps {
  author: CommentAuthor
  isDeleted?: boolean
}

export function CommentFace({ author, isDeleted = false }: CommentFaceProps) {
  const styles = useStyles(createStyles)

  return (
    <Avatar
      blinks={false}
      entrance="none"
      name={author.name}
      person={author.person}
      style={isDeleted && styles.fadedFace}
    >
      {author.picture != null && <AvatarImage src={author.picture} />}
    </Avatar>
  )
}

interface FailureProps {
  words: string
}

function Failure({ words }: FailureProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View style={styles.failure}>
      <WarningIcon color={design.destructiveInk} height={14} width={14} />
      <Text style={styles.failureWords}>{words}</Text>
    </View>
  )
}

interface QuietButtonProps {
  label: string
  onPress: () => void
}

export function QuietButton({ label, onPress }: QuietButtonProps) {
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.quietButton, pressed && styles.pressed]
  }

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={pickLook}>
      <Text style={styles.quietLabel}>{label}</Text>
    </Pressable>
  )
}

const UNDO_SECONDS = 5
const LINE_HEIGHT = 18
// The button is as high as a finger, but takes only a little room.
const BUTTON_OVERLAP = -10

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 10,
    },
    side: {
      alignItems: 'center',
      gap: 6,
    },
    thread: {
      flex: 1,
      width: 1.5,
      marginBottom: 6,
      borderRadius: 1,
      backgroundColor: design.border,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 3,
    },
    wordsBeforeNext: {
      paddingBottom: 18,
    },
    heading: {
      minHeight: LINE_HEIGHT,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      columnGap: 8,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: LINE_HEIGHT,
    },
    time: {
      flexShrink: 0,
      color: design.mutedForeground,
      fontSize: 12.5,
      lineHeight: LINE_HEIGHT,
    },
    text: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 22,
    },
    waitingText: {
      color: design.mutedForeground,
    },
    deleted: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 22,
    },
    fadedFace: {
      opacity: design.disabledOpacity,
    },
    leaving: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    leavingWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 14,
    },
    editor: {
      gap: 8,
      paddingTop: 4,
    },
    editorButtons: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 4,
    },
    status: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: LINE_HEIGHT,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    failure: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    failureWords: {
      color: design.foreground,
      fontSize: 13,
    },
    quietButton: {
      minWidth: 28,
      height: TOUCH_SIDE,
      justifyContent: 'center',
      marginVertical: BUTTON_OVERLAP,
      paddingHorizontal: 8,
      marginHorizontal: -8,
      borderRadius: design.radiusMedium,
    },
    pressed: {
      opacity: 0.55,
    },
    quietLabel: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
