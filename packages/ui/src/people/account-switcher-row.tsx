import {
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { UnreadCount } from '../buttons/unread-count'
import { englishUnreadCountWords } from '../buttons/unread-count-words'
import { useDesign } from '../design/design-provider'
import { Spinner } from '../feedback/spinner'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { PanelRow } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'
import {
  AccountPicture,
  type AccountPictureLooks,
} from './account-switcher-picture'
import { readUnreadCount, type SwitcherAccount } from './account-switcher-rules'
import type { AccountSwitcherWords } from './account-switcher-words'

export type AccountRowState = 'ready' | 'opening' | 'failed' | 'blocked'

export interface AccountRowLooks extends AccountPictureLooks {
  row: StyleProp<ViewStyle>
  words: StyleProp<ViewStyle>
  name: StyleProp<TextStyle>
  line: StyleProp<TextStyle>
  problem: StyleProp<TextStyle>
  signIn: StyleProp<TextStyle>
  failed: StyleProp<TextStyle>
}

interface AccountSwitcherRowProps {
  account: SwitcherAccount
  looks: AccountRowLooks
  words: AccountSwitcherWords
  state: AccountRowState
  isCurrent: boolean
  canSignIn: boolean
  onPress: () => void
}

export function AccountSwitcherRow({
  account,
  looks,
  words,
  state,
  isCurrent,
  canSignIn,
  onPress,
}: AccountSwitcherRowProps) {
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
        <AccountPicture account={account} looks={looks} />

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
          signInStyle={looks.signIn}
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
  signInStyle: StyleProp<TextStyle>
  isCurrent: boolean
  isOpening: boolean
  canSignIn: boolean
}

function EndOfRow({
  account,
  words,
  signInStyle,
  isCurrent,
  isOpening,
  canSignIn,
}: EndOfRowProps) {
  const design = useDesign()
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

    return <Text style={signInStyle}>{words.signIn}</Text>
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
