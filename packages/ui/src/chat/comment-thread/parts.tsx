// How a comment thread works. How it looks is in comment-thread.tsx.
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useMovedRowGuard } from '../hooks/use-moved-row-guard'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { CommentRow } from './comment-thread-comment'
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

export interface CommentThreadProps {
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

export type CommentThreadState = ReturnType<typeof useCommentThread>

interface CommentThreadBoxProps {
  thread: CommentThreadState
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ThreadAboutProps {
  onPress: (() => void) | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ResolvePressProps {
  label: string
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface ResolvedPressProps {
  isUnfolded: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

const NO_COMMENTS: readonly ThreadComment[] = []

export function useCommentThread({
  comments: passedComments,
  defaultComments = NO_COMMENTS,
  onCommentsChange,
  user,
  resolved,
  defaultResolved = false,
  onResolvedChange,
  onRetry,
  words: passedWords,
}: CommentThreadProps) {
  const words = useWords('commentThread', englishCommentWords, passedWords)

  const [comments, setComments] = useOwnValue(passedComments, defaultComments)
  const [isResolved, setIsResolved] = useOwnValue(
    resolved,
    defaultResolved,
    onResolvedChange,
  )
  const [isUnfolded, setIsUnfolded] = useState(false)
  // Kept while the thread is resolved, so half a sentence is never lost.
  const [draft, setDraft] = useState('')
  // Deleted, with time left to undo. Kept here and not in the rows, because a
  // row can go away before its time is over.
  const [leavingComments, setLeavingComments] = useState(NO_COMMENTS)
  const deletedIds = useRef(new Set<string>())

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
    setComments(nextComments)
    onCommentsChange?.(nextComments, change)
  }

  function changeResolved(isNowResolved: boolean) {
    setIsUnfolded(false)
    setIsResolved(isNowResolved)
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

  const canAnswer = user != null
  let fieldLabel = words.reply

  if (opening == null) {
    fieldLabel = words.firstComment
  }

  return {
    words,
    comments,
    commentCount: countComments(comments),
    opening,
    answers,
    hiddenCount,
    isResolved,
    isUnfolded,
    canAnswer,
    draft,
    setDraft,
    hasDraft: hasWords(draft),
    fieldLabel,
    pressParts,
    sendDraft,
    pressSend,
    pressSendAndResolve,
    resolve,
    reopen,
    unfold,
    turnFold,
    renderComment,
  }
}

// The frame of the thread. A screen reader hears when it gets resolved.
export function CommentThreadBox({
  thread,
  style,
  children,
}: CommentThreadBoxProps) {
  let spokenState = ''

  if (thread.isResolved) {
    spokenState = thread.words.resolved
  }

  return (
    <View {...thread.pressParts} style={style}>
      <Announcement words={spokenState} />
      {children}
    </View>
  )
}

export function ThreadAbout({ onPress, style, children }: ThreadAboutProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={onPress == null}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

export function ResolvePress({
  label,
  onPress,
  style,
  pressedStyle,
  children,
}: ResolvePressProps) {
  function pickResolveLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={pickResolveLook}
    >
      {children}
    </Pressable>
  )
}

export function ResolvedPress({
  isUnfolded,
  onPress,
  style,
  children,
}: ResolvedPressProps) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isUnfolded}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}
