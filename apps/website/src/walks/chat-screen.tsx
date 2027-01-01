import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
} from 'touchmade/action-sheet'
import { Button } from 'touchmade/button'
import {
  type ConversationMessage,
  ConversationScreen,
  type FieldDraft,
  type MessageTool,
} from 'touchmade/conversation-screen'
import { design as lightDesign } from 'touchmade/design'
import { useDesign } from 'touchmade/design-provider'
import { DictationButton } from 'touchmade/dictation-button'
import type { CallKind } from 'touchmade/incoming-call-screen'
import { CloseMark } from 'touchmade/marks'
import { copyText } from 'touchmade/parts/copy-text'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'

import { AccessNote } from './access-note'
import { ChatRecorder } from './chat-recorder'
import { findMessages } from './chat-rules'
import { ChatSearch } from './chat-search'
import { DictationNote } from './dictation-note'
import { FileDrop } from './file-drop'
import type { FileChoice, SentFile } from './file-rules'
import { localFiles } from './local-files'
import {
  type Chat,
  type ChatMessage,
  messagesWords,
  readPresence,
} from './messages-data'
import { RecordButton } from './record-button'
import { OpenSentFile, SentFiles } from './sent-files'
import type { useAttachments } from './use-attachments'
import type { useChats } from './use-chats'
import { type DictationAgreement, useDictation } from './use-dictation'
import { useIsAway } from './use-is-away'
import { useListeningTurn } from './use-listening-turn'
import { useReadAloud } from './use-read-aloud'

// What the message field is used for right now.
type FieldActivity = 'writing' | 'choosing' | 'recording'

interface ChatScreenProps {
  chat: Chat
  chats: ReturnType<typeof useChats>
  attachments: ReturnType<typeof useAttachments>
  dictationAgreement: DictationAgreement
  // Somebody does more here than write, so nothing may interrupt them.
  onBusyChange: (isBusy: boolean) => void
  isSearching: boolean
  onSearchEnd: () => void
  insets: ScreenInsets
  onOpenCamera: () => void
  onOpenFile: (file: SentFile) => void
  onOpenPerson: () => void
  onCall: (personId: string, kind: CallKind) => void
  onBack: () => void
}

// One conversation, with everything that can go along with a message.
export function ChatScreen({
  chat,
  chats,
  attachments,
  dictationAgreement,
  onBusyChange,
  isSearching,
  onSearchEnd,
  insets,
  onOpenCamera,
  onOpenFile,
  onOpenPerson,
  onCall,
  onBack,
}: ChatScreenProps) {
  const { person, isBlocked } = chat
  // Each chat has its own, because another one can lie over it.
  const [activity, setActivity] = useState<FieldActivity>('writing')
  const [isHeld, setIsHeld] = useState(false)
  const dictation = useDictation(dictationAgreement)
  const readAloud = useReadAloud()
  const isAway = useIsAway()
  const isBusy = activity != 'writing' || dictation.status != 'off'
  const tellBusy = useEffectEvent(onBusyChange)

  useListeningTurn(
    dictation.status == 'loading' || dictation.status == 'listening',
    dictation.close,
  )

  useEffect(
    function followWork() {
      if (isAway == false) {
        tellBusy(isBusy)
      }
    },
    [isAway, isBusy],
  )

  function startRecording() {
    if (isAway == false) {
      setActivity('recording')
    }
  }

  const [search, setSearch] = useState('')
  const [foundPlace, setFoundPlace] = useState(0)
  const foundIds = findMessages(chat.messages, search)
  const problem = attachments.readProblem(person.id)
  let presence = readPresence(person.id)
  let line: string | undefined = person.line

  if (isBlocked) {
    presence = undefined
  }

  if (presence != null) {
    line = messagesWords.online
  }

  // Drawn again only when a message changes, and not with every letter.
  const messages = useMemo(
    function addFiles() {
      return chat.messages.map(showFilesOf)
    },
    [chat.messages],
  )

  async function choose(choice: FileChoice) {
    const files = await localFiles.choose(choice)

    attachments.add(person.id, files, choice)
  }

  // Nobody calls a whole group here, or somebody they blocked.
  const callActions = person.isGroup == false &&
    isBlocked == false && {
      onCall() {
        onCall(person.id, 'voice')
      },
      onVideoCall() {
        onCall(person.id, 'video')
      },
    }

  function showFieldTools({ text, onChangeText }: FieldDraft) {
    return (
      <>
        {dictation.isSupported && (
          <DictationButton
            entrance="none"
            heardWords={dictation.heardWords}
            hidesWhileTyping={true}
            level={dictation.level}
            listening={dictation.status == 'listening'}
            text={text}
            onChangeText={onChangeText}
            onListeningChange={function listenOrStop(isListening) {
              if (isListening) {
                dictation.start()
                return
              }

              dictation.stop()
            }}
          />
        )}

        {/* Written words are sent as words. */}
        {text == '' && (
          <RecordButton
            onHeldChange={function recordWhileHeld(isDown) {
              setIsHeld(isDown)

              if (isDown) {
                startRecording()
              }
            }}
            onTap={startRecording}
          />
        )}
      </>
    )
  }

  function listTools({ id, text }: ConversationMessage): MessageTool[] {
    if (readAloud.isSupported == false || text == '') {
      return []
    }

    if (readAloud.readId == id) {
      return [
        {
          id: 'read-aloud',
          icon: 'pause',
          label: messagesWords.stopReading,
          onPress: readAloud.stop,
        },
      ]
    }

    return [
      {
        id: 'read-aloud',
        icon: 'volume',
        label: messagesWords.readAloud,
        onPress() {
          readAloud.read(id, text)
        },
      },
    ]
  }

  let insteadOfField: ReactNode

  if (dictation.status != 'off' && dictation.status != 'listening') {
    insteadOfField = <DictationNote dictation={dictation} />
  }

  if (isBlocked) {
    insteadOfField = (
      <AccessNote
        line={messagesWords.blockedLine}
        title={messagesWords.blocked}
      >
        <Button
          label={messagesWords.unblock}
          size="sm"
          variant="outline"
          onPress={function unblock() {
            chats.block(person.id, false)
          }}
        />
      </AccessNote>
    )
  }

  if (activity == 'recording') {
    insteadOfField = (
      <ChatRecorder
        isHeld={isHeld}
        attachments={attachments}
        onClose={function writeAgain() {
          setActivity('writing')
        }}
        onSend={function sendNote(note) {
          chats.send(chat, { text: '', answerTo: undefined }, [note])
        }}
      />
    )
  }

  return (
    <FileDrop
      hint={messagesWords.dropHere}
      onFiles={function takeFiles(files) {
        attachments.add(person.id, files, 'file')
      }}
    >
      <OpenSentFile value={onOpenFile}>
        <ConversationScreen
          conversationId={person.id}
          defaultDraft={chat.draft}
          files={attachments.listDrafts(person.id)}
          firstUnreadId={chat.firstUnreadId}
          flyingPictureId={person.id}
          group={person.isGroup}
          insets={insets}
          messages={messages}
          person={{ name: person.name, person: person.face, line, presence }}
          typingNames={chat.typingNames}
          listMessageTools={listTools}
          showFieldActions={showFieldTools}
          onAttach={function openChoice() {
            setActivity('choosing')
          }}
          onBack={onBack}
          onCopy={function copyMessage({ text }) {
            copyText(text)
          }}
          onDraftChange={function keepDraft(draft) {
            chats.saveDraft(person.id, draft)
          }}
          onReact={function react(messageId, emoji) {
            chats.react({ personId: person.id, messageId }, emoji)
          }}
          onRemoveFile={attachments.remove}
          onSend={function send(written) {
            dictation.close()
            chats.send(chat, written, attachments.take(person.id))
          }}
          {...(problem != null && {
            aboveField: (
              <ProblemNote
                words={problem}
                onClose={attachments.forgetProblem}
              />
            ),
          })}
          insteadOfField={insteadOfField}
          {...(isSearching && {
            insteadOfBar: (
              <ChatSearch
                foundCount={foundIds.length}
                place={foundPlace}
                search={search}
                onClose={function stopSearching() {
                  setSearch('')
                  setFoundPlace(0)
                  onSearchEnd()
                }}
                onPlaceChange={setFoundPlace}
                onSearchChange={function searchAgain(nextSearch) {
                  setSearch(nextSearch)
                  setFoundPlace(0)
                }}
              />
            ),
            shownMessageId: foundIds[foundPlace],
          })}
          onOpenPerson={onOpenPerson}
          {...callActions}
        />
      </OpenSentFile>

      <ActionSheet
        entrance="none"
        open={activity == 'choosing'}
        style={styles.choice}
        onOpenChange={function closeChoice() {
          setActivity('writing')
        }}
      >
        <ActionSheetPanel docked={true} style={styles.choiceRoom}>
          <View style={{ paddingBottom: insets.bottom }}>
            <ActionSheetGroup
              description={messagesWords.staysHere}
              title={messagesWords.attachTitle}
            >
              <ActionSheetChoice
                label={messagesWords.photoOrVideo}
                onPress={function choosePhoto() {
                  choose('photo')
                }}
              />
              <ActionSheetChoice
                label={messagesWords.camera}
                onPress={onOpenCamera}
              />
              <ActionSheetChoice
                label={messagesWords.file}
                onPress={function chooseFile() {
                  choose('file')
                }}
              />
            </ActionSheetGroup>
            <ActionSheetCancel label={messagesWords.cancel} />
          </View>
        </ActionSheetPanel>
      </ActionSheet>
    </FileDrop>
  )
}

function showFilesOf({ files, ...message }: ChatMessage) {
  if (files == null) {
    return message
  }

  return { ...message, attachment: <SentFiles files={files} /> }
}

interface ProblemNoteProps {
  words: string
  onClose: () => void
}

function ProblemNote({ words, onClose }: ProblemNoteProps) {
  const design = useDesign()

  return (
    <View style={[styles.problem, { backgroundColor: design.secondary }]}>
      <Text
        role="alert"
        style={[styles.problemWords, { color: design.foreground }]}
      >
        {words}
      </Text>
      <Pressable
        accessibilityLabel={messagesWords.hideProblem}
        accessibilityRole="button"
        style={styles.closeProblem}
        onPress={onClose}
      >
        <CloseMark color={design.mutedForeground} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  choice: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'box-none',
  },
  choiceRoom: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
    backgroundColor: lightDesign.transparent,
  },
  problem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderCurve: 'continuous',
    paddingStart: 14,
  },
  problemWords: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    lineHeight: 20,
  },
  closeProblem: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
