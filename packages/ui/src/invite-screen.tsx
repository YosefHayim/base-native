import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Announcement } from './announcement'
import { Avatar } from './avatar'
import { CopyButton } from './copy-button'
import { Icon } from './icon'
import { InviteTable } from './invite-screen-table'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { ScreenRow, ScreenRowGroup } from './screen-row'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'

export interface InvitedFriend {
  id: string
  name: string
  hasJoined: boolean
  // When it happened, such as Joined yesterday.
  line?: string
  // Without a picture, the friend gets their own drawing.
  picture?: ReactNode
}

export interface InviteWords {
  back: string
  title: string
  line: string
  // Takes the place of the line once somebody came.
  joinedLine: (names: readonly string[]) => string
  link: string
  code: string
  copyLink: string
  copyCode: string
  copied: string
  share: string
  friends: string
  waiting: string
  joined: string
  failed: string
}

interface InviteScreenProps {
  // Who invites. They stand first at the table.
  person: { name: string; picture?: ReactNode }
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

const englishWords: InviteWords = {
  back: 'Back',
  title: 'Invite your friends',
  line: 'Send them your link. They’ll land right next to you.',
  joinedLine: writeWhoCame,
  link: 'Your link',
  code: 'Or say the code',
  copyLink: 'Copy the link',
  copyCode: 'Copy the code',
  copied: 'Copied',
  share: 'Share my link',
  friends: 'Friends you invited',
  waiting: 'Not here yet',
  joined: 'Joined',
  failed: 'We couldn’t share it. Copy the link instead.',
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

export function InviteScreen({
  person,
  link,
  code,
  friends = [],
  onShare,
  onCopy,
  onBack,
  insets = NO_INSETS,
  words: ownWords,
  style,
}: InviteScreenProps) {
  const words = { ...englishWords, ...ownWords }
  const theme = useTheme()
  const looks = useLooks(describeLooks)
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
      backLabel={words.back}
      footer={
        <>
          <View accessibilityLiveRegion="polite">
            {problem != null && (
              <Text style={looks.problem}>{problem.message}</Text>
            )}
          </View>

          <ScreenButton
            isWaiting={isSending}
            label={words.share}
            sign={
              <Icon
                color={theme.primaryForeground}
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
                sign={friend.picture ?? <Avatar name={friend.name} size="md" />}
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
  const looks = useLooks(describeLooks)

  function giveToApp(copiedText: string) {
    return onCopy?.(copiedText)
  }

  return (
    <View style={looks.copyLine}>
      <View style={looks.copyWords}>
        <Text style={looks.copyLabel}>{label}</Text>
        <Text
          numberOfLines={1}
          selectable
          style={[looks.link, isLarge && looks.code]}
        >
          {text}
        </Text>
      </View>

      <CopyButton
        copiedLabel={copiedLabel}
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

function writeWhoCame(names: readonly string[]) {
  const [firstName, secondName, thirdName] = names
  const otherCount = names.length - 2

  if (secondName == null) {
    return `${firstName} is here because of you.`
  }

  if (thirdName == null) {
    return `${firstName} and ${secondName} are here because of you.`
  }

  if (otherCount == 1) {
    return `${firstName}, ${secondName} and ${thirdName} are here because of you.`
  }

  return `${firstName}, ${secondName} and ${otherCount} more are here because of you.`
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    copyLine: {
      minHeight: 72,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
    },
    copyWords: {
      flex: 1,
      gap: 2,
    },
    copyLabel: {
      color: theme.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    link: {
      color: theme.foreground,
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
      color: theme.destructive,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return looks
}

prepareLooks(describeLooks)
