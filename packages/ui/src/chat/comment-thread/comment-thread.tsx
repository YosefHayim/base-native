import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import { TOUCH_SIDE } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CheckCircleIcon } from '../icons/single/check-circle-glyph'
import { CheckIcon } from '../icons/single/check-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Text } from '../words-and-labels/text'
import { CommentFace, QuietButton } from './comment-thread-comment'
import { CommentField } from './comment-thread-field'
import {
  CommentThreadBox,
  type CommentThreadProps,
  type CommentThreadState,
  ResolvedPress,
  ResolvePress,
  ThreadAbout,
  useCommentThread,
} from './comment-thread-parts'

export { CommentMark } from './comment-thread-mark'
export type {
  CommentAuthor,
  CommentChange,
  ThreadComment,
} from './comment-thread-rules'
export type { CommentThreadWords } from './comment-thread-words'

export function CommentThread({ style, ...settings }: CommentThreadProps) {
  const styles = useStyles(createStyles)
  const thread = useCommentThread(settings)
  let view = 'open'

  if (thread.isResolved) {
    view = 'resolved'
  }

  return (
    <CommentThreadBox style={[styles.thread, style]} thread={thread}>
      <CrossFade name={view}>
        {thread.isResolved && (
          <View>
            <ResolvedLine
              note={settings.resolvedNote ?? settings.quote}
              thread={thread}
            />

            {thread.isUnfolded && (
              <View style={[styles.comments, styles.resolvedComments]}>
                {thread.comments.map(function showComment(comment, position) {
                  const isLast = position == thread.comments.length - 1

                  return thread.renderComment(comment, isLast == false)
                })}
              </View>
            )}
          </View>
        )}

        {thread.isResolved == false && (
          <View>
            <ThreadHeading
              number={settings.number}
              onQuotePress={settings.onQuotePress}
              quote={settings.quote}
              thread={thread}
            />

            <View style={styles.comments}>
              {thread.opening != null &&
                thread.renderComment(
                  thread.opening,
                  thread.answers.length > 0 || thread.canAnswer,
                )}

              {thread.hiddenCount > 0 && (
                <View style={styles.fold}>
                  <View style={styles.foldDots}>
                    <View style={styles.foldDot} />
                    <View style={styles.foldDot} />
                    <View style={styles.foldDot} />
                  </View>
                  <QuietButton
                    label={thread.words.formatEarlier(thread.hiddenCount)}
                    onPress={thread.unfold}
                  />
                </View>
              )}

              {thread.answers.map(function showAnswer(answer, position) {
                const isLast = position == thread.answers.length - 1

                return thread.renderComment(
                  answer,
                  isLast == false || thread.canAnswer,
                )
              })}

              {settings.user != null && (
                <View style={styles.reply}>
                  <View style={styles.replyFace}>
                    <CommentFace author={settings.user} />
                  </View>

                  <View style={styles.replyField}>
                    <CommentField
                      label={thread.fieldLabel}
                      onSend={thread.sendDraft}
                      onTextChange={thread.setDraft}
                      text={thread.draft}
                    >
                      {thread.hasDraft && (
                        <View style={styles.sendButtons}>
                          {thread.opening != null && (
                            <Button
                              entrance="none"
                              label={thread.words.sendAndResolve}
                              onPress={thread.pressSendAndResolve}
                              size="sm"
                              variant="ghost"
                            />
                          )}
                          <Button
                            entrance="none"
                            label={thread.words.send}
                            onPress={thread.pressSend}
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
    </CommentThreadBox>
  )
}

interface ThreadHeadingProps {
  number: number | undefined
  quote: string | undefined
  onQuotePress: (() => void) | undefined
  thread: CommentThreadState
}

// What the thread is about, and the button that resolves it.
function ThreadHeading({
  number,
  quote,
  onQuotePress,
  thread,
}: ThreadHeadingProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const canResolve = thread.canAnswer && thread.opening != null

  if (quote == null && number == null && canResolve == false) {
    return null
  }

  return (
    <View style={styles.heading}>
      <ThreadAbout onPress={onQuotePress} style={styles.about}>
        {number != null && (
          <View style={styles.numberPlate}>
            <Text style={styles.number}>{number}</Text>
          </View>
        )}
        <Text numberOfLines={2} style={styles.quote}>
          {quote}
        </Text>
      </ThreadAbout>

      {canResolve && (
        <ResolvePress
          label={thread.words.resolve}
          onPress={thread.resolve}
          pressedStyle={styles.resolvePressed}
          style={styles.resolve}
        >
          <CheckCircleIcon color={design.foreground} height={20} width={20} />
        </ResolvePress>
      )}
    </View>
  )
}

interface ResolvedLineProps {
  note: string | undefined
  thread: CommentThreadState
}

// All that is left of a resolved thread. A press shows its comments again,
// without opening the thread.
function ResolvedLine({ note, thread }: ResolvedLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const commentCount = thread.words.formatCount(thread.commentCount)

  return (
    <View style={styles.resolvedLine}>
      <ResolvedPress
        isUnfolded={thread.isUnfolded}
        onPress={thread.turnFold}
        style={styles.resolvedPress}
      >
        <View style={styles.resolvedCheck}>
          <CheckIcon
            color={design.background}
            height={13}
            strokeWidth={2.6}
            width={13}
          />
        </View>

        <View style={styles.resolvedWords}>
          <Text style={styles.resolvedTitle}>
            {thread.words.resolved}
            <Text style={styles.resolvedCount}>{`  ${commentCount}`}</Text>
          </Text>
          {note != null && (
            <Text numberOfLines={2} style={styles.resolvedNote}>
              {note}
            </Text>
          )}
        </View>
      </ResolvedPress>

      {thread.canAnswer && (
        <Button
          entrance="none"
          label={thread.words.reopen}
          onPress={thread.reopen}
          size="sm"
          variant="outline"
        />
      )}
    </View>
  )
}

const FACE_ROOM = 32
const PADDING = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
