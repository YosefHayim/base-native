import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { StyleSheet } from 'react-native'
import { Avatar, type AvatarDrawingFamily } from 'touchmade/avatar'
import {
  FlyingPictureRoom,
  FlyingPictureScreen,
} from 'touchmade/flying-picture'
import { InboxScreen } from 'touchmade/inbox-screen'
import {
  type CallKind,
  IncomingCallScreen,
} from 'touchmade/incoming-call-screen'
import { writeCallTime } from 'touchmade/parts/call-rules'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'

import { silenceSounds } from '@/sound/one-at-a-time'

import { CameraScreen } from './camera-screen'
import { listSharedFiles } from './chat-rules'
import { ChatScreen } from './chat-screen'
import type { SentFile } from './file-rules'
import { FileScreen } from './file-screen'
import { localFiles } from './local-files'
import { type Chat, messagesWords, NOA, writeInboxRow } from './messages-data'
import { MovingScreen } from './moving-screen'
import { OngoingCall } from './ongoing-call'
import { PersonScreen } from './person-screen'
import { PortraitScreen } from './portrait-screen'
import { type MovesLike, pickOwnMoves, pickPace } from './screen-movements'
import { type ScreenMoves, ScreenStack, useScreenStack } from './screen-stack'
import { SharedScreen } from './shared-screen'
import { useAttachments } from './use-attachments'
import { useCall } from './use-call'
import { useChats } from './use-chats'

type MessagesScreen =
  | { name: 'inbox' }
  | { name: 'new-message' }
  | { name: 'conversation'; personId: string }
  | { name: 'profile'; personId: string }
  | { name: 'portrait'; personId: string }
  | { name: 'shared'; personId: string }
  | { name: 'camera'; personId: string }
  | { name: 'file'; personId: string; fileId: string }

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
  const [searchedPersonId, setSearchedPersonId] = useState<string | null>(null)
  const callsBack = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const isBusy = useRef(false)

  const { topScreen } = stack
  const { call } = calling
  let shownPersonId: string | null = null

  // A photo or the camera over a conversation still belongs to it.
  if (
    topScreen?.name == 'conversation' ||
    topScreen?.name == 'file' ||
    topScreen?.name == 'camera'
  ) {
    shownPersonId = topScreen.personId
  }

  const attachments = useAttachments()
  const [isChatBusy, setIsChatBusy] = useState(false)
  const [hasAgreed, setHasAgreed] = useState(false)
  const chats = useChats({
    shownPersonId,
    onAnswered(personId, answerNumber) {
      if (personId == NOA && answerNumber == ANSWER_BEFORE_CALL) {
        callsBack.current = setTimeout(function ring() {
          // Nobody is interrupted while they choose a file or take a photo.
          if (isBusy.current == false) {
            calling.start({ moment: 'ringing', personId, kind: 'voice' })
          }
        }, CALLS_AFTER_MILLISECONDS)
      }
    },
  })

  useEffect(function noticeWork() {
    isBusy.current =
      topScreen?.name != 'conversation' || attachments.hasDrafts || isChatBusy
  })

  useEffect(function stayQuietAfterwards() {
    return function stopCallingBack() {
      clearTimeout(callsBack.current)
    }
  }, [])

  // Nobody hears a voice note under a ringing phone.
  const isInCall = call != null

  useEffect(
    function listenToTheCall() {
      if (isInCall) {
        silenceSounds()
      }
    },
    [isInCall],
  )

  const isAway = stack.isAtStart == false || calling.isAtStart == false
  let hasLightSigns = isDarkScreen(topScreen, chats.chats)

  if (calling.isCovering) {
    hasLightSigns = isCallOnPicture
  }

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
    // You are talking to them already.
    if (call?.personId == personId && call.moment == 'talking') {
      calling.makeSmall(false)
      return
    }

    calling.start({ moment: 'talking', personId, kind })
  }

  function showScreen(
    screen: MessagesScreen,
    moves: ScreenMoves<MessagesScreen>,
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
          flyingPictures={true}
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

    const { personId } = screen

    function openFile(file: SentFile) {
      moves.open({ name: 'file', personId, fileId: file.id }, 'cover')
    }

    if (screen.name == 'profile') {
      // Back to the conversation that lies below, or to a new one.
      function goToChat() {
        const screenBelow = stack.stack.open.at(-2)?.screen

        if (
          screenBelow?.name == 'conversation' &&
          screenBelow.personId == personId
        ) {
          moves.goBack()
          return
        }

        openChat(personId)
      }

      return (
        <PersonScreen
          chat={chat}
          insets={insets}
          members={chats.listMembers(chat)}
          onBack={moves.goBack}
          onBlockedChange={function block(isBlocked) {
            chats.block(personId, isBlocked)
          }}
          onCall={function call(kind) {
            callPerson(personId, kind)
          }}
          onMutedChange={function mute(isMuted) {
            chats.mute(personId, isMuted)
          }}
          onOpenFile={openFile}
          onOpenPerson={function openMember(memberId) {
            moves.open({ name: 'profile', personId: memberId })
          }}
          onOpenPicture={function openPicture() {
            moves.open({ name: 'portrait', personId }, 'cover')
          }}
          onOpenShared={function openShared() {
            moves.open({ name: 'shared', personId })
          }}
          onReport={function report() {
            chats.report(personId)
          }}
          onSearch={function searchChat() {
            setSearchedPersonId(personId)
            goToChat()
          }}
          onWrite={goToChat}
        />
      )
    }

    if (screen.name == 'portrait') {
      return (
        <PortraitScreen
          insets={insets}
          person={chat.person}
          onBack={moves.goBack}
        />
      )
    }

    if (screen.name == 'shared') {
      return (
        <SharedScreen
          chat={chat}
          insets={insets}
          onBack={moves.goBack}
          onOpenFile={openFile}
        />
      )
    }

    if (screen.name == 'camera') {
      return (
        <CameraScreen
          insets={insets}
          onBack={moves.goBack}
          onChooseInstead={async function choosePhoto() {
            const photos = await localFiles.choose('photo')

            attachments.add(personId, photos, 'photo')
            moves.goBack()
          }}
          onPhoto={function addPhoto(photo) {
            attachments.add(personId, [photo], 'photo')
            moves.goBack()
          }}
        />
      )
    }

    if (screen.name == 'file') {
      const file = findFile(chat, screen.fileId)

      if (file == null) {
        return null
      }

      return (
        <FileScreen
          file={file}
          insets={insets}
          photos={listSharedFiles(chat.messages).filter(function isPhoto({
            kind,
          }) {
            return kind == 'photo'
          })}
          onBack={moves.goBack}
        />
      )
    }

    return (
      <ChatScreen
        attachments={attachments}
        dictationAgreement={{
          hasAgreed,
          onAgree() {
            setHasAgreed(true)
          },
        }}
        chat={chat}
        chats={chats}
        insets={insets}
        onBack={moves.goBack}
        onBusyChange={setIsChatBusy}
        onCall={callPerson}
        onOpenCamera={function openCamera() {
          moves.open({ name: 'camera', personId }, 'cover')
        }}
        isSearching={searchedPersonId == personId}
        onOpenFile={openFile}
        onOpenPerson={function openPerson() {
          moves.open({ name: 'profile', personId })
        }}
        onSearchEnd={function endSearch() {
          setSearchedPersonId(null)
        }}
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

    if (screen.name == 'camera') {
      return messagesWords.camera
    }

    const chat = chats.find(screen.personId)
    const personName = chat?.person.name ?? ''

    if (screen.name == 'file' && chat != null) {
      return findFile(chat, screen.fileId)?.name ?? ''
    }

    if (screen.name == 'profile') {
      return `${messagesWords.profile}, ${personName}`
    }

    if (screen.name == 'portrait') {
      return `${messagesWords.photo}, ${personName}`
    }

    if (screen.name == 'shared') {
      return `${messagesWords.shared}, ${personName}`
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
          person={{ name: chat.person.name, person: chat.person.face }}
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
        onOpenPerson={function openPerson() {
          const isOnTheirPage =
            topScreen?.name == 'profile' && topScreen.personId == personId

          calling.makeSmall(true)

          if (isOnTheirPage == false) {
            stack.openAtOnce({ name: 'profile', personId })
          }
        }}
        onPictureChange={setIsCallOnPicture}
        onSmallChange={calling.makeSmall}
      />
    )
  }

  return (
    <FlyingPictureRoom
      milliseconds={pickPace(movesLike, 'push', false).milliseconds}
      style={styles.app}
    >
      <ScreenStack
        insets={insets}
        isCovered={calling.isCovering}
        movesLike={movesLike}
        nameScreen={nameScreen}
        showScreen={function showWithPictures(screen, moves, screenInsets) {
          return (
            <FlyingPictureScreen
              inFront={screen == topScreen && calling.isCovering == false}
            >
              {showScreen(screen, moves, screenInsets)}
            </FlyingPictureScreen>
          )
        }}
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
          <FlyingPictureScreen
            inFront={calling.isCovering}
            style={styles.overTheApp}
          >
            {showCall()}
          </FlyingPictureScreen>
        </MovingScreen>
      )}
    </FlyingPictureRoom>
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

function findFile(chat: Chat, fileId: string) {
  return listSharedFiles(chat.messages).find(function isWanted({ id }) {
    return id == fileId
  })
}

// Photos, videos and the camera stand on black.
function isDarkScreen(
  screen: MessagesScreen | undefined,
  chats: readonly Chat[],
) {
  if (screen?.name == 'camera' || screen?.name == 'portrait') {
    return true
  }

  if (screen?.name != 'file') {
    return false
  }

  const chat = chats.find(function isTheirs({ person }) {
    return person.id == screen.personId
  })

  if (chat == null) {
    return false
  }

  const kind = findFile(chat, screen.fileId)?.kind

  return kind == 'photo' || kind == 'video'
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
        {peopleByName.map(function showPerson(person) {
          const { id, name, line, isGroup, face } = person
          let drawing: AvatarDrawingFamily = 'people'

          if (isGroup) {
            drawing = 'forms'
          }

          return (
            <ScreenRow
              key={id}
              line={line}
              sign={
                <Avatar
                  drawing={drawing}
                  entrance="none"
                  name={name}
                  person={face}
                />
              }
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

const styles = StyleSheet.create({
  app: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    overflow: 'hidden',
  },
  // The app is used beside a small call.
  overTheApp: {
    pointerEvents: 'box-none',
  },
})
