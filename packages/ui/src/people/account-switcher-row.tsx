import { StyleSheet, View } from 'react-native'
import { UnreadCount } from '../buttons/unread-count'
import { englishUnreadCountWords } from '../buttons/unread-count-words'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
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
  const styles = useStyles(createStyles)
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
        style={styles.row}
        onPress={onPress}
      >
        <AccountPicture account={account} />

        <View style={styles.words}>
          <Text numberOfLines={2} style={styles.name}>
            {name}
          </Text>
          {line != null && (
            <Text
              ellipsizeMode="middle"
              numberOfLines={1}
              style={[styles.line, signedOut && styles.problem]}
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
        <Text role="alert" style={styles.failed}>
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
  const styles = useStyles(createStyles)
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

    return <Text style={styles.signIn}>{words.signIn}</Text>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
