import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useMovedRowGuard } from '../hooks/use-moved-row-guard'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { CommentFace, CommentRow, QuietButton } from './comment-thread-comment'
import { CommentField } from './comment-thread-field'
import {
  type CommentAuthor,
  type CommentChange,
  countComments,
  createCommentId,
  deleteComment,
  editComment,
  foldThread,
  hasWords,
  type ThreadComment,
} from './comment-thread-rules'
import {
  type CommentThreadWords,
  englishCommentWords,
} from './comment-thread-words'

export { CommentMark } from './comment-thread-mark'
export type {
  CommentAuthor,
  CommentChange,
  ThreadComment,
} from './comment-thread-rules'
export type { CommentThreadWords } from './comment-thread-words'

interface CommentThreadProps {
  // Oldest first. The first one is the question, the others are its answers.
  comments?: readonly ThreadComment[]
  defaultComments?: readonly ThreadComment[]
  onCommentsChange?: (
    comments: readonly ThreadComment[],
    change: CommentChange,
  ) => void
  // Who is reading. Without somebody the thread can only be read.
  user?: CommentAuthor
  resolved?: boolean
  defaultResolved?: boolean
  onResolvedChange?: (isResolved: boolean) => void
  resolvedNote?: string
  // The number of its mark, and the words or the thing it is about.
  number?: number
  quote?: string
  onQuotePress?: () => void
  onRetry?: (commentId: string) => void
  words?: SomeWords<CommentThreadWords>
  style?: StyleProp<ViewStyle>
}

const NO_COMMENTS: readonly ThreadComment[] = []

export function CommentThread({
  comments: givenComments,
  defaultComments = NO_COMMENTS,
  onCommentsChange,
  user,
  resolved,
  defaultResolved = false,
  onResolvedChange,
  resolvedNote,
  number,
  quote,
  onQuotePress,
  onRetry,
  words: ownWords,
  style,
}: CommentThreadProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('commentThread', englishCommentWords, ownWords)

  const [ownComments, setOwnComments] = useState(defaultComments)
  const [isOwnResolved, setIsOwnResolved] = useState(defaultResolved)
  const [isUnfolded, setIsUnfolded] = useState(false)
  // Kept while the thread is resolved, so half a sentence is never lost.
  const [draft, setDraft] = useState('')
  // Deleted, with time left to undo. Kept here and not in the rows, because a
  // row can go away before its time is over.
  const [leavingComments, setLeavingComments] = useState(NO_COMMENTS)
  const deletedIds = useRef(new Set<string>())

  const comments = givenComments ?? ownComments
  const isResolved = resolved ?? isOwnResolved
  const { opening, hiddenCount, answers } = foldThread(comments, isUnfolded)

  const commentIds = comments.map(function readId({ id }) {
    return id
  })
  const { areRowsStill, pressParts } = useMovedRowGuard(commentIds.join(' '))

  const unseenDeletions = leavingComments.filter(function isUnseen({ id }) {
    const isAnswerSeen = answers.some(function hasId(answer) {
      return answer.id == id
    })

    return isResolved || (opening?.id != id && isAnswerSeen == false)
  })
  const unseenIds = unseenDeletions
    .map(function readId({ id }) {
      return id
    })
    .join(' ')

  function changeComments(
    nextComments: readonly ThreadComment[],
    change: CommentChange,
  ) {
    setOwnComments(nextComments)
    onCommentsChange?.(nextComments, change)
  }

  function changeResolved(isNowResolved: boolean) {
    setIsOwnResolved(isNowResolved)
    setIsUnfolded(false)
    onResolvedChange?.(isNowResolved)
  }

  function sendDraft() {
    if (user == null || hasWords(draft) == false) {
      return
    }

    const comment: ThreadComment = {
      id: createCommentId(user),
      author: user,
      text: draft.trim(),
      timeLabel: words.now,
    }

    changeComments([...comments, comment], { type: 'add', comment })
    setDraft('')
  }

  function sendAndResolve() {
    sendDraft()
    changeResolved(true)
  }

  // The field moves up too when a comment above it goes away.
  function pressSend() {
    if (areRowsStill()) {
      sendDraft()
    }
  }

  function pressSendAndResolve() {
    if (areRowsStill()) {
      sendAndResolve()
    }
  }

  function saveComment(comment: ThreadComment) {
    const nextComments = editComment(comments, comment)

    changeComments(nextComments, { type: 'edit', comment })
  }

  function changeLeaving(comment: ThreadComment, isLeaving: boolean) {
    setLeavingComments(function writeLeaving(leavingBefore) {
      const otherComments = leavingBefore.filter(function isOther({ id }) {
        return id != comment.id
      })

      if (isLeaving) {
        return [...otherComments, comment]
      }

      return otherComments
    })

    if (isLeaving) {
      deletedIds.current.delete(comment.id)
    }
  }

  // A row that is fading away may still ask for it a second time.
  function deleteForGood(deletions: readonly ThreadComment[]) {
    let commentsLeft = comments

    for (const comment of deletions) {
      if (deletedIds.current.has(comment.id) == false) {
        deletedIds.current.add(comment.id)
        commentsLeft = deleteComment(commentsLeft, comment.id)
        changeComments(commentsLeft, { type: 'delete', comment })
      }

      changeLeaving(comment, false)
    }
  }

  function removeComment(comment: ThreadComment) {
    deleteForGood([comment])
  }

  const deleteUnseen = useEffectEvent(function deleteUnseen() {
    deleteForGood(unseenDeletions)
  })

  const deleteWhatWaits = useEffectEvent(function deleteWhatWaits() {
    deleteForGood(leavingComments)
  })

  // Resolved, folded or filtered away: nobody can undo it there any more.
  useEffect(
    function finishUnseenDeletions() {
      if (unseenIds == '') {
        return
      }

      const soon = setTimeout(function deleteSoon() {
        deleteUnseen()
      }, 0)

      return function stopWaiting() {
        clearTimeout(soon)
      }
    },
    [unseenIds],
  )

  useEffect(function finishWhenLeaving() {
    return function leave() {
      deleteWhatWaits()
    }
  }, [])

  function resolve() {
    changeResolved(true)
  }

  function reopen() {
    changeResolved(false)
  }

  function unfold() {
    setIsUnfolded(true)
  }

  function turnFold() {
    setIsUnfolded(isUnfolded == false)
  }

  function renderComment(comment: ThreadComment, hasNext: boolean) {
    const isOwn = comment.author.id == user?.id
    const isLeaving = leavingComments.some(function hasId({ id }) {
      return id == comment.id
    })

    return (
      <CommentRow
        areRowsStill={areRowsStill}
        canChange={isOwn && isResolved == false}
        comment={comment}
        hasNext={hasNext}
        isLeaving={isLeaving}
        key={comment.id}
        words={words}
        onDelete={removeComment}
        onEdit={saveComment}
        onLeavingChange={changeLeaving}
        onRetry={onRetry}
      />
    )
  }

  let view = 'open'
  let spokenState = ''

  if (isResolved) {
    view = 'resolved'
    spokenState = words.resolved
  }

  const canAnswer = user != null
  const isWriting = hasWords(draft)
  let fieldLabel = words.reply

  if (opening == null) {
    fieldLabel = words.firstComment
  }

  return (
    <View {...pressParts} style={[looks.thread, style]}>
      <Announcement words={spokenState} />

      <CrossFade name={view}>
        {isResolved && (
          <View>
            <ResolvedLine
              commentCount={words.formatCount(countComments(comments))}
              isUnfolded={isUnfolded}
              words={words}
              note={resolvedNote ?? quote}
              onPress={turnFold}
              onReopen={canAnswer && reopen}
            />

            {isUnfolded && (
              <View style={[looks.comments, looks.resolvedComments]}>
                {comments.map(function showComment(comment, position) {
                  return renderComment(comment, position < comments.length - 1)
                })}
              </View>
            )}
          </View>
        )}

        {isResolved == false && (
          <View>
            <ThreadHeading
              canResolve={canAnswer && opening != null}
              words={words}
              number={number}
              onQuotePress={onQuotePress}
              onResolve={resolve}
              quote={quote}
            />

            <View style={looks.comments}>
              {opening != null &&
                renderComment(opening, answers.length > 0 || canAnswer)}

              {hiddenCount > 0 && (
                <View style={looks.fold}>
                  <View style={looks.foldDots}>
                    <View style={looks.foldDot} />
                    <View style={looks.foldDot} />
                    <View style={looks.foldDot} />
                  </View>
                  <QuietButton
                    label={words.formatEarlier(hiddenCount)}
                    onPress={unfold}
                  />
                </View>
              )}

              {answers.map(function showAnswer(answer, position) {
                const isLast = position == answers.length - 1

                return renderComment(answer, isLast == false || canAnswer)
              })}

              {user != null && (
                <View style={looks.reply}>
                  <View style={looks.replyFace}>
                    <CommentFace author={user} />
                  </View>

                  <View style={looks.replyField}>
                    <CommentField
                      label={fieldLabel}
                      onSend={sendDraft}
                      onTextChange={setDraft}
                      text={draft}
                    >
                      {isWriting && (
                        <View style={looks.sendButtons}>
                          {opening != null && (
                            <Button
                              entrance="none"
                              label={words.sendAndResolve}
                              onPress={pressSendAndResolve}
                              size="sm"
                              variant="ghost"
                            />
                          )}
                          <Button
                            entrance="none"
                            label={words.send}
                            onPress={pressSend}
                            size="sm"
                          />
                        </View>
                      )}
                    </CommentField>
                  </View>
                </View>
              )}
            </View>
          </View>
        )}
      </CrossFade>
    </View>
  )
}

interface ThreadHeadingProps {
  number: number | undefined
  quote: string | undefined
  onQuotePress: (() => void) | undefined
  canResolve: boolean
  onResolve: () => void
  words: CommentThreadWords
}

function ThreadHeading({
  number,
  quote,
  onQuotePress,
  canResolve,
  onResolve,
  words,
}: ThreadHeadingProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  if (quote == null && number == null && canResolve == false) {
    return null
  }

  function pickResolveLook({ pressed }: PressableStateCallbackType) {
    return [looks.resolve, pressed && looks.resolvePressed]
  }

  return (
    <View style={looks.heading}>
      <Pressable
        accessibilityRole="button"
        disabled={onQuotePress == null}
        onPress={onQuotePress}
        style={looks.about}
      >
        {number != null && <ThreadNumber number={number} />}
        <Text numberOfLines={2} style={looks.quote}>
          {quote}
        </Text>
      </Pressable>

      {canResolve && (
        <Pressable
          accessibilityLabel={words.resolve}
          accessibilityRole="button"
          onPress={onResolve}
          style={pickResolveLook}
        >
          <Icon
            color={design.foreground}
            height={20}
            name="check-circle"
            width={20}
          />
        </Pressable>
      )}
    </View>
  )
}

interface ThreadNumberProps {
  number: number
}

function ThreadNumber({ number }: ThreadNumberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.numberPlate}>
      <Text style={looks.number}>{number}</Text>
    </View>
  )
}

interface ResolvedLineProps {
  note: string | undefined
  commentCount: string
  isUnfolded: boolean
  // Shows or hides the comments, without opening the thread again.
  onPress: () => void
  onReopen: (() => void) | false
  words: CommentThreadWords
}

function ResolvedLine({
  note,
  commentCount,
  isUnfolded,
  onPress,
  onReopen,
  words,
}: ResolvedLineProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <View style={looks.resolvedLine}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isUnfolded }}
        aria-expanded={isUnfolded}
        onPress={onPress}
        style={looks.resolvedPress}
      >
        <View style={looks.resolvedCheck}>
          <Icon
            color={design.background}
            height={13}
            name="check"
            strokeWidth={2.6}
            width={13}
          />
        </View>

        <View style={looks.resolvedWords}>
          <Text style={looks.resolvedTitle}>
            {words.resolved}
            <Text style={looks.resolvedCount}>{`  ${commentCount}`}</Text>
          </Text>
          {note != null && (
            <Text numberOfLines={2} style={looks.resolvedNote}>
              {note}
            </Text>
          )}
        </View>
      </Pressable>

      {onReopen && (
        <Button
          entrance="none"
          label={words.reopen}
          onPress={onReopen}
          size="sm"
          variant="outline"
        />
      )}
    </View>
  )
}

const TOUCH_SIDE = 44
const FACE_ROOM = 32
const PADDING = 16

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    thread: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingStart: PADDING,
      paddingEnd: 6,
      paddingVertical: 4,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    about: {
      flex: 1,
      minWidth: 0,
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    quote: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 13.5,
      lineHeight: 18,
    },
    numberPlate: {
      minWidth: 22,
      height: 22,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 6,
      borderRadius: 11,
      borderBottomStartRadius: 3,
      backgroundColor: design.primary,
    },
    number: {
      color: design.primaryForeground,
      fontSize: 11.5,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    resolve: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
    resolvePressed: {
      backgroundColor: design.secondary,
    },
    comments: {
      padding: PADDING,
    },
    fold: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: -10,
      paddingBottom: 14,
    },
    foldDots: {
      width: FACE_ROOM,
      alignItems: 'center',
      gap: 4,
    },
    foldDot: {
      width: 3,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: design.switchTrack,
    },
    reply: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    replyFace: {
      paddingTop: (TOUCH_SIDE - FACE_ROOM) / 2,
    },
    replyField: {
      flex: 1,
      minWidth: 0,
    },
    sendButtons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: 4,
      padding: 6,
    },
    resolvedLine: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: PADDING,
      paddingVertical: 10,
    },
    resolvedPress: {
      flex: 1,
      minWidth: 0,
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    resolvedComments: {
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    resolvedCount: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '400',
    },
    resolvedCheck: {
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      backgroundColor: design.mutedForeground,
    },
    resolvedWords: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    resolvedTitle: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
    },
    resolvedNote: {
      color: design.mutedForeground,
      fontSize: 13,
    },
  })

  return looks
}

prepareLooks(describeLooks)
