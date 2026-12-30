import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { ShareIcon } from '../icons/single/share-glyph'
import { Text } from '../words-and-labels/text'
import { InviteLink } from './invite-link'
import { type InviteGuest, InviteTable } from './invite-screen-table'
import { type InviteWords, useInviteWords } from './invite-screen-words'
import { type InvitedFriend, InvitedPeople } from './invited-people'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

export type { InviteGuest } from './invite-screen-table'
export type { InviteWords } from './invite-screen-words'
export type { InvitedFriend } from './invited-people'

interface InviteScreenProps {
  // Who invites. They stand first at the table.
  person: InviteGuest
  link: string
  code?: string | undefined
  friends?: readonly InvitedFriend[]
  // Open the phone's own share sheet here.
  onShare: () => ScreenAnswer | Promise<ScreenAnswer>
  // React Native has no clipboard of its own, so on a phone the app copies here.
  onCopy?: ((text: string) => void | Promise<void>) | undefined
  onBack?: (() => void) | undefined
  insets?: ScreenInsets
  words?: Partial<InviteWords>
  style?: StyleProp<ViewStyle>
}

export function InviteScreen({
  person,
  link,
  code,
  friends = [],
  onShare,
  onCopy,
  onBack,
  insets = NO_INSETS,
  words: passedWords,
  style,
}: InviteScreenProps) {
  const words = useInviteWords(passedWords)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { isSending, problem, send } = useScreenSend(words.failed)

  const joinedFriends = friends.filter(function hasCome(friend) {
    return friend.hasJoined
  })
  const joinedNames = joinedFriends.map(function readName(friend) {
    return friend.name
  })

  let line = words.line

  if (joinedNames.length > 0) {
    line = words.joinedLine(joinedNames)
  }

  function share() {
    send(onShare)
  }

  // Inside the frame, each element is one area. To take one out, delete it.
  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <>
          <View accessibilityLiveRegion="polite">
            {problem != null && (
              <Text style={styles.problem}>{problem.message}</Text>
            )}
          </View>

          <ScreenButton
            isWaiting={isSending}
            label={words.share}
            sign={
              <ShareIcon
                color={design.primaryForeground}
                height={20}
                width={20}
              />
            }
            onPress={share}
          />
        </>
      }
      insets={insets}
      line={line}
      picture={
        <InviteTable
          joinedFriends={joinedFriends}
          person={person}
          onFreeSeat={share}
        />
      }
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <Announcement words={line} />

      <InviteLink code={code} link={link} words={passedWords} onCopy={onCopy} />

      <InvitedPeople friends={friends} words={passedWords} />
    </ScreenFrame>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
