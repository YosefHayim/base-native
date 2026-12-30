import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { CopyButton } from '../buttons/copy-button'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Avatar } from '../people/avatar'
import { Text } from '../words-and-labels/text'
import { type InviteGuest, InviteTable } from './invite-screen-table'
import {
  englishInviteScreenWords,
  type InviteWords,
} from './invite-screen-words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenRow, ScreenRowGroup } from './screen-row'

export interface InvitedFriend extends InviteGuest {
  id: string
  hasJoined: boolean
  // When it happened, such as Joined yesterday.
  line?: string
}

export type { InviteGuest } from './invite-screen-table'
export type { InviteWords } from './invite-screen-words'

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
  const words = useWords('inviteScreen', englishInviteScreenWords, passedWords)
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
              <Icon
                color={design.primaryForeground}
                height={20}
                name="share"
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

      <View>
        <CopyLine
          copiedLabel={words.copied}
          copyLabel={words.copyLink}
          label={words.link}
          text={link}
          onCopy={onCopy}
        />

        {code != null && (
          <CopyLine
            copiedLabel={words.copied}
            copyLabel={words.copyCode}
            isLarge
            label={words.code}
            text={code}
            onCopy={onCopy}
          />
        )}
      </View>

      {friends.length > 0 && (
        <ScreenRowGroup title={words.friends}>
          {friends.map(function showFriend(friend) {
            let friendLine = words.waiting

            if (friend.hasJoined) {
              friendLine = words.joined
            }

            return (
              <ScreenRow
                key={friend.id}
                line={friend.line ?? friendLine}
                sign={
                  friend.picture ?? (
                    <Avatar
                      name={friend.name}
                      person={friend.person}
                      size="md"
                    />
                  )
                }
                title={friend.name}
              />
            )
          })}
        </ScreenRowGroup>
      )}
    </ScreenFrame>
  )
}

interface CopyLineProps {
  label: string
  text: string
  // For a code, which people read aloud.
  isLarge?: boolean
  copyLabel: string
  copiedLabel: string
  onCopy: ((text: string) => void | Promise<void>) | undefined
}

function CopyLine({
  label,
  text,
  isLarge = false,
  copyLabel,
  copiedLabel,
  onCopy,
}: CopyLineProps) {
  const styles = useStyles(createStyles)

  function giveToApp(copiedText: string) {
    return onCopy?.(copiedText)
  }

  return (
    <View style={styles.copyLine}>
      <View style={styles.copyWords}>
        <Text style={styles.copyLabel}>{label}</Text>
        <Text
          numberOfLines={1}
          selectable
          style={[styles.link, isLarge && styles.code]}
        >
          {text}
        </Text>
      </View>

      <CopyButton
        words={{ copied: copiedLabel }}
        entrance="none"
        label={copyLabel}
        size="lg"
        text={text}
        variant="icon"
        onCopy={giveToApp}
      />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    copyLine: {
      minHeight: 72,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    copyWords: {
      flex: 1,
      gap: 2,
    },
    copyLabel: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    link: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '500',
      lineHeight: 24,
    },
    code: {
      fontSize: 30,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: 2,
      lineHeight: 38,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
