import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { Illustration } from '../illustrations/illustration/illustration'
import { Text } from '../words-and-labels/text/text'
import { INBOX_SIDE_GAP } from './inbox-screen/row'
import { type InboxWords, useInboxWords } from './inbox-screen/words'
import { ScreenButton } from './screen-button'
import { ScreenMoment } from './screen-moment'

interface EmptyInboxProps {
  // Says that the messages didn't load.
  hasFailed?: boolean
  // There are conversations, but the search or "Unread" leaves none.
  hasConversations?: boolean
  search?: string
  // Stands over the button, such as the way back after archiving.
  notice?: ReactNode
  words?: Partial<InboxWords> | undefined
  onCompose?: (() => void) | undefined
  onShowEverything?: (() => void) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  style?: StyleProp<ViewStyle>
}

// What the inbox shows when there is no conversation to show.
export function EmptyInbox({
  hasFailed = false,
  hasConversations = false,
  search = '',
  notice,
  words: passedWords,
  onCompose,
  onShowEverything,
  onRetry,
  style,
}: EmptyInboxProps) {
  const words = useInboxWords(passedWords)

  if (hasFailed) {
    return (
      <FailedNote
        notice={notice}
        style={style}
        words={words}
        onRetry={onRetry}
      />
    )
  }

  const showEverything = onShowEverything != null && (
    <ScreenButton
      label={words.showAll}
      variant="outline"
      onPress={onShowEverything}
    />
  )

  if (hasConversations == false) {
    return (
      <Note
        line={words.emptyLine}
        notice={notice}
        picture={<Illustration entrance="none" subject="chat" />}
        style={style}
        title={words.emptyTitle}
      >
        {onCompose != null && (
          <ScreenButton label={words.compose} onPress={onCompose} />
        )}
      </Note>
    )
  }

  if (search != '') {
    return (
      <Note
        line={words.nothingFoundLine}
        notice={notice}
        style={style}
        title={words.nothingFound(search.trim())}
      >
        {showEverything}
      </Note>
    )
  }

  return (
    <Note
      line={words.allReadLine}
      notice={notice}
      picture={<Illustration entrance="none" subject="inbox" />}
      style={style}
      title={words.allReadTitle}
    >
      {showEverything}
    </Note>
  )
}

interface FailedNoteProps {
  notice: ReactNode
  style: StyleProp<ViewStyle>
  words: InboxWords
  onRetry: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
}

function FailedNote({ notice, style, words, onRetry }: FailedNoteProps) {
  const styles = useStyles(createStyles)
  const { send, isSending, problem } = useScreenSend(words.stillFailed)

  return (
    <Note
      line={words.failedLine}
      notice={notice}
      picture={<Illustration entrance="none" subject="cloud" />}
      style={style}
      title={words.failedTitle}
    >
      {problem != null && (
        <Text role="alert" style={styles.problem}>
          {problem.message}
        </Text>
      )}
      {onRetry != null && (
        <ScreenButton
          isWaiting={isSending}
          label={words.tryAgain}
          onPress={function retry() {
            send(onRetry)
          }}
        />
      )}
    </Note>
  )
}

interface NoteProps {
  title: string
  line: string
  picture?: ReactNode
  notice: ReactNode
  style: StyleProp<ViewStyle>
  children?: ReactNode
}

function Note({ title, line, picture, notice, style, children }: NoteProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.note, style]}>
      <ScreenMoment
        footer={children}
        line={line}
        notice={notice}
        picture={picture}
        size="small"
        title={title}
      />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    note: {
      flexGrow: 1,
      paddingTop: 12,
      paddingHorizontal: INBOX_SIDE_GAP,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
