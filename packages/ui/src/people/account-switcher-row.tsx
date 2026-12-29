import { StyleSheet, View } from 'react-native'
import { UnreadCount } from '../buttons/unread-count'
import { englishUnreadCountWords } from '../buttons/unread-count-words'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Spinner } from '../feedback/spinner'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { PanelRow } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'
import { AccountPicture } from './account-switcher-picture'
import { readUnreadCount, type SwitcherAccount } from './account-switcher-rules'
import type { AccountSwitcherWords } from './account-switcher-words'

export type AccountRowState = 'ready' | 'opening' | 'failed' | 'blocked'

interface AccountSwitcherRowProps {
  account: SwitcherAccount
  words: AccountSwitcherWords
  state: AccountRowState
  isCurrent: boolean
  canSignIn: boolean
  onPress: () => void
}

export function AccountSwitcherRow({
  account,
  words,
  state,
  isCurrent,
  canSignIn,
  onPress,
}: AccountSwitcherRowProps) {
  const looks = useLooks(describeLooks)
  const { name, signedOut = false } = account
  const isLocked = signedOut && canSignIn == false
  let line = account.line

  if (signedOut) {
    line = words.signedOut
  }

  return (
    <View>
      <PanelRow
        disabled={state == 'blocked' || isLocked}
        isChosen={isCurrent}
        role="menuitemradio"
        style={looks.row}
        onPress={onPress}
      >
        <AccountPicture account={account} />

        <View style={looks.words}>
          <Text numberOfLines={2} style={looks.name}>
            {name}
          </Text>
          {line != null && (
            <Text
              ellipsizeMode="middle"
              numberOfLines={1}
              style={[looks.line, signedOut && looks.problem]}
            >
              {line}
            </Text>
          )}
        </View>

        <EndOfRow
          account={account}
          canSignIn={canSignIn}
          isCurrent={isCurrent}
          isOpening={state == 'opening'}
          words={words}
        />
      </PanelRow>

      {state == 'failed' && (
        <Text role="alert" style={looks.failed}>
          {words.notSwitched(name)}
        </Text>
      )}
    </View>
  )
}

interface EndOfRowProps {
  account: SwitcherAccount
  words: AccountSwitcherWords
  isCurrent: boolean
  isOpening: boolean
  canSignIn: boolean
}

function EndOfRow({
  account,
  words,
  isCurrent,
  isOpening,
  canSignIn,
}: EndOfRowProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const { unread: describeUnread } = useWords(
    'unreadCount',
    englishUnreadCountWords,
  )

  if (isOpening) {
    return <Spinner entrance="none" size="sm" />
  }

  if (account.signedOut) {
    if (canSignIn == false) {
      return null
    }

    return <Text style={looks.signIn}>{words.signIn}</Text>
  }

  if (isCurrent) {
    return <CheckMark color={design.primaryInk} />
  }

  const unreadCount = readUnreadCount(account)

  if (unreadCount == 0) {
    return null
  }

  return (
    <View aria-label={describeUnread(unreadCount)} role="img">
      <UnreadCount count={unreadCount} variant="quiet" />
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      minHeight: 56,
      gap: 12,
      paddingStart: 8,
      paddingEnd: 12,
      paddingVertical: 8,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: Math.round(design.labelSize * 1.4),
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    problem: {
      color: design.destructiveInk,
    },
    signIn: {
      color: design.primaryInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    // Under the first letter of the name.
    failed: {
      paddingStart: 8 + design.controlHeightLarge + 12,
      paddingEnd: 12,
      paddingBottom: 8,
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
