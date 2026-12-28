import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Avatar, type AvatarDrawingFamily } from 'touchmade/avatar'
import { writeCallTime } from 'touchmade/call-rules'
import {
  type ChatFile,
  ConversationScreen,
} from 'touchmade/conversation-screen'
import { copyText } from 'touchmade/copy-text'
import { Icon } from 'touchmade/icon'
import { InboxScreen } from 'touchmade/inbox-screen'
import {
  type CallKind,
  IncomingCallScreen,
} from 'touchmade/incoming-call-screen'
import { ProfileScreen } from 'touchmade/profile-screen'
import { ScreenFrame, type ScreenInsets } from 'touchmade/screen-frame'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'

import {
  type Chat,
  exampleFile,
  listNumbers,
  messagesWords,
  NOA,
  readPresence,
  writeInboxRow,
} from './messages-data'
import { MovingScreen } from './moving-screen'
import { OngoingCall } from './ongoing-call'
import { type MovesLike, pickOwnMoves } from './screen-movements'
import { type ScreenMoves, ScreenStack, useScreenStack } from './screen-stack'
import { useCall } from './use-call'
import { useChats } from './use-chats'

type MessagesScreen =
  | { name: 'inbox' }
  | { name: 'new-message' }
  | { name: 'conversation'; personId: string }
  | { name: 'profile'; personId: string }

type MessagesMoves = ScreenMoves<MessagesScreen>

export type MessagesStart = 'inbox' | 'conversation' | 'incoming-call' | 'call'

interface MessagesWalkProps {
  startsAt: MessagesStart
  callKind?: CallKind
  insets: ScreenInsets
  // Light signs in the status bar are for a dark picture below them.
  onLightSignsChange: (hasLightSigns: boolean) => void
  // Whether somebody has left the screen where the app started.
  onAwayChange: (isAway: boolean) => void
  // The way this device moves its screens.
  movesLike?: MovesLike
  // For a back button outside the app, as in a browser. Null: nothing to leave.
  onBackChange?: (goBack: (() => void) | null) => void
}

const CONNECT_MILLISECONDS = 900
const CALLS_AFTER_MILLISECONDS = 1600
// "Let me call you, that's quicker"
const ANSWER_BEFORE_CALL = 1

// Messages and calls: an inbox, conversations, profiles and one call over it all.
export function MessagesWalk({
  startsAt,
  callKind = 'video',
  insets,
  onLightSignsChange,
  onAwayChange,
  movesLike = pickOwnMoves(),
  onBackChange,
}: MessagesWalkProps) {
  const stack = useScreenStack<MessagesScreen>(listFirstScreens(startsAt))
  const calling = useCall(pickFirstMoment(startsAt), callKind)
  const [isCallOnPicture, setIsCallOnPicture] = useState(false)
  const callsBack = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const { topScreen } = stack
  const { call } = calling
  let shownPersonId: string | null = null

  if (topScreen?.name == 'conversation') {
    shownPersonId = topScreen.personId
  }

  const chats = useChats({
    shownPersonId,
    onAnswered(personId, answerNumber) {
      if (personId == NOA && answerNumber == ANSWER_BEFORE_CALL) {
        callsBack.current = setTimeout(function ring() {
          calling.start({ moment: 'ringing', personId, kind: 'voice' })
        }, CALLS_AFTER_MILLISECONDS)
      }
    },
  })

  useEffect(function stayQuietAfterwards() {
    return function stopCallingBack() {
      clearTimeout(callsBack.current)
    }
  }, [])

  const isAway = stack.isAtStart == false || calling.isAtStart == false
  const hasLightSigns = calling.isCovering && isCallOnPicture
  const tellAway = useEffectEvent(onAwayChange)
  const tellLightSigns = useEffectEvent(onLightSignsChange)

  useEffect(
    function followAway() {
      tellAway(isAway)
    },
    [isAway],
  )

  useEffect(
    function followLightSigns() {
      tellLightSigns(hasLightSigns)
    },
    [hasLightSigns],
  )

  let backLeaves: 'screen' | 'call' | 'nothing' = 'nothing'

  if (calling.isCovering == false && stack.canGoBack) {
    backLeaves = 'screen'
  }

  if (calling.isCovering && call?.moment == 'talking') {
    backLeaves = 'call'
  }

  const tellBack = useEffectEvent(function tellBack(
    leaves: typeof backLeaves,
    topScreenId: number | undefined,
  ) {
    if (leaves == 'nothing') {
      onBackChange?.(null)
      return
    }

    onBackChange?.(function goBack() {
      if (leaves == 'screen') {
        stack.close(topScreenId)
        return
      }

      // The call goes on when people leave its screen.
      calling.makeSmall(true)
    })
  })

  useEffect(
    function followBack() {
      tellBack(backLeaves, stack.topId)
    },
    [backLeaves, stack.topId],
  )

  function callPerson(personId: string, kind: CallKind) {
    calling.start({ moment: 'talking', personId, kind })
  }

  function showScreen(
    screen: MessagesScreen,
    moves: MessagesMoves,
    screenInsets: ScreenInsets,
  ) {
    function openChat(personId: string) {
      chats.markOpened(personId)
      moves.open({ name: 'conversation', personId })
    }

    if (screen.name == 'inbox') {
      const shownChats = chats.chats.filter(function isInInbox(chat) {
        return chat.isArchived == false
      })

      return (
        <InboxScreen
          conversations={shownChats.map(writeInboxRow)}
          insets={insets}
          onArchive={chats.archive}
          onCompose={function compose() {
            moves.open({ name: 'new-message' }, 'sheet')
          }}
          onOpen={openChat}
          onPinnedChange={chats.pin}
          onReadChange={chats.markRead}
          onUndoArchive={chats.bringBack}
        />
      )
    }

    if (screen.name == 'new-message') {
      return (
        <NewMessageScreen
          chats={chats.chats}
          insets={screenInsets}
          onBack={moves.goBack}
          onChoose={function choose(personId) {
            chats.markOpened(personId)
            moves.replace({ name: 'conversation', personId })
          }}
        />
      )
    }

    const chat = chats.find(screen.personId)

    if (chat == null) {
      return null
    }

    if (screen.name == 'profile') {
      return (
        <PersonScreen
          chat={chat}
          insets={insets}
          onBack={moves.goBack}
          onCall={callPerson}
        />
      )
    }

    return (
      <ChatScreen
        chat={chat}
        chats={chats}
        insets={insets}
        moves={moves}
        onCall={callPerson}
      />
    )
  }

  function nameScreen(screen: MessagesScreen) {
    if (screen.name == 'inbox') {
      return messagesWords.inbox
    }

    if (screen.name == 'new-message') {
      return messagesWords.newMessage
    }

    const personName = chats.find(screen.personId)?.person.name ?? ''

    if (screen.name == 'profile') {
      return `${messagesWords.profile}, ${personName}`
    }

    return personName
  }

  function nameCallScreen() {
    if (call == null) {
      return ''
    }

    const personName = chats.find(call.personId)?.person.name ?? ''

    if (call.moment == 'ringing') {
      return `${messagesWords.incomingCall}, ${personName}`
    }

    return `${nameCall(call.kind)}, ${personName}`
  }

  // Under the call, so hanging up leads to the conversation.
  function openChatBelow(personId: string) {
    if (shownPersonId != personId) {
      chats.markOpened(personId)
      stack.openAtOnce({ name: 'conversation', personId })
    }
  }

  function showCall() {
    if (call == null) {
      return null
    }

    const { personId, kind, isAnswered } = call
    const chat = chats.find(personId)

    if (chat == null) {
      return null
    }

    if (call.moment == 'ringing') {
      return (
        <IncomingCallScreen
          callId={personId}
          insets={insets}
          note={messagesWords.callNote}
          person={{ name: chat.person.name }}
          onAccept={async function accept(answeredKind) {
            await new Promise(function connect(finish) {
              setTimeout(finish, CONNECT_MILLISECONDS)
            })

            calling.accept(answeredKind)
            openChatBelow(personId)
          }}
          onCallBack={calling.callBack}
          onClose={calling.leave}
          onDecline={function decline() {
            chats.noteCall(personId, messagesWords.missedCall, false)
            calling.leave()
          }}
          onReply={function reply(text) {
            chats.send(chat, { text, answerTo: undefined })
            openChatBelow(personId)
          }}
          onSilence={function stopRinging() {}}
        />
      )
    }

    return (
      <OngoingCall
        insets={insets}
        isAnswered={isAnswered}
        isSmall={call.isSmall}
        kind={kind}
        person={chat.person}
        onEnd={function hangUp(seconds) {
          const line = `${nameCall(kind)}, ${describeLength(seconds)}`

          chats.noteCall(personId, line, isAnswered == false)
          calling.leave()
        }}
        onPictureChange={setIsCallOnPicture}
        onSmallChange={calling.makeSmall}
      />
    )
  }

  return (
    <View style={looks.app}>
      <ScreenStack
        insets={insets}
        isCovered={calling.isCovering}
        movesLike={movesLike}
        nameScreen={nameScreen}
        showScreen={showScreen}
        stack={stack}
      />

      {call != null && (
        <MovingScreen
          isBehind={call.isLeaving}
          isLeaving={call.isLeaving}
          isSeeThrough={true}
          motion={call.motion}
          movement="cover"
          movesLike={movesLike}
          name={nameCallScreen()}
          takesFocus={calling.isAtStart == false}
          onGone={calling.forget}
          onLeaving={call.focusPressed}
        >
          {showCall()}
        </MovingScreen>
      )}
    </View>
  )
}

function listFirstScreens(startsAt: MessagesStart): MessagesScreen[] {
  if (startsAt == 'conversation' || startsAt == 'call') {
    return [{ name: 'inbox' }, { name: 'conversation', personId: NOA }]
  }

  return [{ name: 'inbox' }]
}

function pickFirstMoment(startsAt: MessagesStart) {
  if (startsAt == 'incoming-call') {
    return 'ringing'
  }

  if (startsAt == 'call') {
    return 'talking'
  }

  return null
}

function nameCall(kind: CallKind) {
  if (kind == 'video') {
    return messagesWords.videoCall
  }

  return messagesWords.call
}

function describeLength(seconds: number | null) {
  if (seconds == null) {
    return messagesWords.noAnswer.toLowerCase()
  }

  return writeCallTime(seconds)
}

interface ChatScreenProps {
  chat: Chat
  chats: ReturnType<typeof useChats>
  insets: ScreenInsets
  moves: MessagesMoves
  onCall: (personId: string, kind: CallKind) => void
}

function ChatScreen({ chat, chats, insets, moves, onCall }: ChatScreenProps) {
  const [files, setFiles] = useState<readonly ChatFile[]>([])
  const { person } = chat
  let line: string | undefined = person.line
  const presence = readPresence(person.id)

  if (presence != null) {
    line = messagesWords.online
  }

  // A group has no page of its own, and nobody calls six people at once here.
  const personActions = person.isGroup == false && {
    onOpenPerson() {
      moves.open({ name: 'profile', personId: person.id })
    },
    onCall() {
      onCall(person.id, 'voice')
    },
    onVideoCall() {
      onCall(person.id, 'video')
    },
  }

  return (
    <ConversationScreen
      conversationId={person.id}
      defaultDraft={chat.draft}
      files={files}
      firstUnreadId={chat.firstUnreadId}
      group={person.isGroup}
      insets={insets}
      messages={chat.messages}
      person={{ name: person.name, line, presence }}
      typingNames={chat.typingNames}
      onAttach={function attach() {
        setFiles([{ ...exampleFile, id: 'photo', status: 'complete' }])
      }}
      onBack={moves.goBack}
      onCopy={function copyMessage({ text }) {
        copyText(text)
      }}
      onDraftChange={function keepDraft(draft) {
        chats.saveDraft(person.id, draft)
      }}
      onRemoveFile={function removeFile() {
        setFiles([])
      }}
      onSend={function send(written) {
        chats.send(chat, written, files.length > 0)
        setFiles([])
      }}
      {...personActions}
    />
  )
}

interface PersonScreenProps {
  chat: Chat
  insets: ScreenInsets
  onBack: () => void
  onCall: (personId: string, kind: CallKind) => void
}

function PersonScreen({ chat, insets, onBack, onCall }: PersonScreenProps) {
  const { id, name, userName, line } = chat.person

  return (
    <ProfileScreen
      insets={insets}
      numbers={listNumbers(id)}
      person={{ name, line, ...(userName != null && { userName }) }}
      sections={[
        {
          id: 'talk',
          title: messagesWords.talkTo,
          children: (
            <ScreenRowGroup>
              <ScreenRow
                sign={<Icon height={22} name="phone" width={22} />}
                title={messagesWords.call}
                onPress={function callThem() {
                  onCall(id, 'voice')
                }}
              />
              <ScreenRow
                sign={<Icon height={22} name="video" width={22} />}
                title={messagesWords.videoCall}
                onPress={function callThemWithVideo() {
                  onCall(id, 'video')
                }}
              />
            </ScreenRowGroup>
          ),
        },
      ]}
      onBack={onBack}
    />
  )
}

interface NewMessageScreenProps {
  chats: readonly Chat[]
  insets: ScreenInsets
  onChoose: (personId: string) => void
  onBack: () => void
}

function NewMessageScreen({
  chats,
  insets,
  onChoose,
  onBack,
}: NewMessageScreenProps) {
  const peopleByName = chats
    .map(function readPerson({ person }) {
      return person
    })
    .sort(function compareNames(person, otherPerson) {
      return person.name.localeCompare(otherPerson.name)
    })

  return (
    <ScreenFrame
      backSign="close"
      insets={insets}
      line={messagesWords.newMessageLine}
      title={messagesWords.newMessage}
      onBack={onBack}
    >
      <ScreenRowGroup>
        {peopleByName.map(function showPerson({ id, name, line, isGroup }) {
          let drawing: AvatarDrawingFamily = 'characters'

          if (isGroup) {
            drawing = 'forms'
          }

          return (
            <ScreenRow
              key={id}
              line={line}
              sign={<Avatar drawing={drawing} entrance="none" name={name} />}
              title={name}
              onPress={function choose() {
                onChoose(id)
              }}
            />
          )
        })}
      </ScreenRowGroup>
    </ScreenFrame>
  )
}

const looks = StyleSheet.create({
  app: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    overflow: 'hidden',
  },
})
