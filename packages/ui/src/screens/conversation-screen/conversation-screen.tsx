import { type ReactNode, useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import type { ChatFile, ChatInputInstance } from '../chat/chat-input'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CloudIcon } from '../icons/single/cloud-glyph'
import { Text } from '../words-and-labels/text'
import { AnswerBar } from './answer-bar'
import { ConversationBar } from './conversation-bar'
import type { ConversationBarProps } from './conversation-bar-parts'
import type { ConversationMessage } from './conversation-lines'
import { DraftField, type ShowFieldActions } from './conversation-screen-draft'
import {
  type ConversationWords,
  useConversationWords,
} from './conversation-screen-words'
import { useKeyboardFit } from './keyboard-fit'
import { MessageList } from './message-list'
import type { MessageListProps } from './message-list-parts'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

export type { ChatFile } from '../chat/chat-input'
export type { ConversationPerson } from './conversation-bar-parts'
export type { ConversationMessage } from './conversation-lines'
export type { FieldDraft } from './conversation-screen-draft'
export type { MessageTool } from './conversation-screen-message'
export type { ConversationWords } from './conversation-screen-words'
export type { ConversationStatus } from './message-list-parts'

export interface WrittenMessage {
  text: string
  // The id of the message this one answers.
  answerTo: string | undefined
}

interface ConversationScreenProps
  extends Omit<
      MessageListProps,
      'onAnswer' | 'chosenId' | 'onChosenChange' | 'words' | 'style'
    >,
    Pick<
      ConversationBarProps,
      'onBack' | 'onOpenPerson' | 'onCall' | 'onVideoCall' | 'flyingPictureId'
    > {
  // Another id starts the screen over, so a draft or an answer for one person
  // is never sent to the next.
  conversationId: string
  defaultDraft?: string
  onDraftChange?: ((draft: string) => void) | undefined
  onSend: (written: WrittenMessage) => void
  files?: readonly ChatFile[]
  onAttach?: (() => void) | undefined
  onRemoveFile?: ((fileId: string) => void) | undefined
  // Buttons of your own in the field, such as one to dictate.
  showFieldActions?: ShowFieldActions | undefined
  // A line over the field, such as why a file was refused.
  aboveField?: ReactNode
  // Takes the place of the field, such as a recorder. The draft stays.
  insteadOfField?: ReactNode
  // Takes the place of the bar with the name, such as a search.
  insteadOfBar?: ReactNode
  words?: Partial<ConversationWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

const NO_FILES: readonly ChatFile[] = []

export function ConversationScreen({
  conversationId,
  ...props
}: ConversationScreenProps) {
  return <OneConversation key={conversationId} {...props} />
}

function OneConversation({
  defaultDraft = '',
  onDraftChange,
  onSend,
  files = NO_FILES,
  onAttach,
  onRemoveFile,
  showFieldActions,
  aboveField,
  insteadOfField,
  insteadOfBar,
  onOpenPerson,
  onCall,
  onVideoCall,
  onBack,
  flyingPictureId,
  words: passedWords,
  insets = NO_INSETS,
  style,
  ...messageSettings
}: Omit<ConversationScreenProps, 'conversationId'>) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useConversationWords(passedWords)
  const input = useRef<ChatInputInstance>(null)
  const [chosenId, setChosenId] = useState<string | null>(null)
  const [answered, setAnswered] = useState<ConversationMessage | null>(null)
  const { person, status, group, typingNames } = messageSettings
  const { keyboardOffset, bottomRoom } = useKeyboardFit(insets.bottom)

  function startAnswer(message: ConversationMessage) {
    setAnswered(message)
    input.current?.focus()
  }

  function stopAnswer() {
    setAnswered(null)
  }

  function sendMessage(text: string) {
    onSend({ text, answerTo: answered?.id })
    setAnswered(null)
    setChosenId(null)
  }

  // Each part below is one area. To take an area out, delete it.
  return (
    <KeyboardAvoidingView
      behavior="padding"
      // The keyboard covers the home line, so its room isn't kept twice.
      keyboardVerticalOffset={keyboardOffset}
      style={[styles.screen, { paddingTop: insets.top }, style]}
    >
      {insteadOfBar}

      {insteadOfBar == null && (
        <ConversationBar
          group={group == true}
          offline={status == 'offline'}
          person={person}
          {...(typingNames != null && { typingNames })}
          words={passedWords}
          flyingPictureId={flyingPictureId}
          onBack={onBack}
          onCall={onCall}
          onOpenPerson={onOpenPerson}
          onVideoCall={onVideoCall}
        />
      )}

      <MessageList
        {...messageSettings}
        words={passedWords}
        chosenId={chosenId}
        onChosenChange={setChosenId}
        onAnswer={startAnswer}
      />

      <View style={[styles.footer, { paddingBottom: bottomRoom + 8 }]}>
        {status == 'offline' && (
          <View style={styles.offline}>
            <CloudIcon color={design.mutedForeground} height={16} width={16} />
            <Text style={styles.offlineWords}>{words.offline}</Text>
          </View>
        )}

        <AnswerBar
          message={answered}
          personName={person.name}
          words={passedWords}
          onClose={stopAnswer}
        />

        {aboveField}
        {insteadOfField}

        {/* Hidden and not gone, so what somebody started to write stays. */}
        <View style={insteadOfField != null && styles.hiddenField}>
          <DraftField
            defaultDraft={defaultDraft}
            files={files}
            input={input}
            showFieldActions={showFieldActions}
            words={words}
            onAttach={onAttach}
            onDraftChange={onDraftChange}
            onRemoveFile={onRemoveFile}
            onSend={sendMessage}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      minHeight: 0,
      backgroundColor: design.background,
    },
    footer: {
      gap: 8,
      paddingTop: 8,
      paddingHorizontal: 12,
    },
    hiddenField: {
      display: 'none',
    },
    offline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 8,
    },
    offlineWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
