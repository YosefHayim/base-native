import { useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { UnreadCount } from '../buttons/unread-count'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { Spinner } from '../feedback/spinner'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { PlusIcon } from '../icons/single/plus-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import type { PanelSide } from '../overlays/floating-panel-rules'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'
import { AccountPicture } from './account-switcher-picture'
import {
  type AccountRowState,
  AccountSwitcherRow,
} from './account-switcher-row'
import {
  countUnreadElsewhere,
  findAccount,
  hasSomethingToChoose,
  type SwitcherAccount,
} from './account-switcher-rules'
import {
  type AccountSwitcherWords,
  englishAccountSwitcherWords,
} from './account-switcher-words'
import { useAccountSwitch } from './use-account-switch'

export type { SwitcherAccount } from './account-switcher-rules'

interface AccountSwitcherProps {
  // Shown in this order. An account never changes its place by itself.
  accounts: readonly SwitcherAccount[]
  // The account that is open.
  value?: string | null
  defaultValue?: string | null
  // Opens another account. The old one stays until this is done, and when it
  // fails.
  onSwitch?: (accountId: string) => Promise<void> | void
  // For an account that is signed out. Without it, it can't be pressed.
  onSignInPress?: (accountId: string) => void
  onAddPress?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  // Over the button, as at the bottom of a sidebar.
  side?: PanelSide
  disabled?: boolean
  words?: SomeWords<AccountSwitcherWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ShownLine {
  text: string
  isProblem: boolean
}

export function AccountSwitcher({
  accounts,
  value,
  defaultValue = null,
  onSwitch,
  onSignInPress,
  onAddPress,
  open,
  defaultOpen = false,
  onOpenChange,
  side = 'bottom',
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: AccountSwitcherProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const panelLooks = useStyles(describePanelLooks)
  const vibrate = useVibration()
  const words = useWords(
    'accountSwitcher',
    englishAccountSwitcherWords,
    passedWords,
  )
  const buttonRef = useRef<ViewInstance | null>(null)
  const [spokenWords, setSpokenWords] = useState('')
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const { currentId, openingId, failedId, switchTo, forgetFailure } =
    useAccountSwitch({
      value,
      defaultValue,
      onSwitch,
      onOpened: function goOnInAccount(accountId) {
        vibrate('success')
        setSpokenWords(words.switchedTo(nameAccount(accountId)))
        changeOpen(false)
      },
      onFail: function sayFailure(accountId) {
        vibrate('warning')
        setSpokenWords(words.notSwitched(nameAccount(accountId)))
      },
    })

  const current = findAccount(accounts, currentId)
  const failedAccount = findAccount(accounts, failedId)
  const openingAccount = findAccount(accounts, openingId)
  const unreadElsewhere = countUnreadElsewhere(accounts, currentId)
  // Then the button adds the first one, without a panel in between.
  const isEmpty = accounts.length == 0
  const canPress =
    onAddPress != null ||
    hasSomethingToChoose(accounts, currentId, onSignInPress != null)
  const shownName = pickShownName()
  const shownLine = pickShownLine()

  function nameAccount(accountId: string): string {
    return findAccount(accounts, accountId)?.name ?? ''
  }

  function pickShownName(): string {
    if (current != null) {
      return current.name
    }

    if (isEmpty == false) {
      return words.choose
    }

    if (onAddPress != null) {
      return words.add
    }

    return words.empty
  }

  // The panel can be closed while an account opens, so the button tells how
  // that goes on.
  function pickShownLine(): ShownLine | null {
    if (openingAccount != null) {
      return {
        text: words.switchingTo(openingAccount.name),
        isProblem: false,
      }
    }

    if (failedAccount != null) {
      return { text: words.notSwitched(failedAccount.name), isProblem: true }
    }

    if (current?.signedOut) {
      return { text: words.signedOut, isProblem: true }
    }

    if (current?.line != null) {
      return { text: current.line, isProblem: false }
    }

    return null
  }

  function describeButton(): string {
    if (isEmpty) {
      return shownName
    }

    const spokenParts = [words.switchAccount, shownName]

    if (shownLine != null) {
      spokenParts.push(shownLine.text)
    }

    if (unreadElsewhere > 0) {
      spokenParts.push(words.unreadElsewhere(unreadElsewhere))
    }

    return spokenParts.join(', ')
  }

  function closePanel() {
    forgetFailure()
    changeOpen(false)
  }

  function chooseAccount(account: SwitcherAccount) {
    if (account.signedOut) {
      closePanel()
      onSignInPress?.(account.id)
      return
    }

    if (account.id == currentId) {
      closePanel()
      return
    }

    vibrate('tick')
    setSpokenWords(words.switchingTo(account.name))
    switchTo(account.id)
  }

  function pressButton() {
    if (isEmpty) {
      onAddPress?.()
      return
    }

    changeOpen(true)
  }

  function addAccount() {
    closePanel()
    onAddPress?.()
  }

  function readRowState(accountId: string): AccountRowState {
    if (accountId == openingId) {
      return 'opening'
    }

    if (openingId != null) {
      return 'blocked'
    }

    if (accountId == failedId) {
      return 'failed'
    }

    return 'ready'
  }

  const face = (
    <>
      {current != null && <AccountPicture account={current} />}
      {isEmpty && onAddPress != null && (
        <View style={styles.addPicture}>
          <PlusIcon color={design.mutedForeground} width={16} />
        </View>
      )}

      <View style={styles.words}>
        <Text numberOfLines={1} style={styles.name}>
          {shownName}
        </Text>
        {shownLine != null && (
          <Text
            numberOfLines={2}
            style={[styles.line, shownLine.isProblem && styles.problem]}
          >
            {shownLine.text}
          </Text>
        )}
      </View>
    </>
  )

  if (canPress == false) {
    return (
      <Entrance preset={entrance} style={[styles.outside, style]}>
        <View style={[styles.button, isEmpty && styles.withoutPicture]}>
          {face}
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <Pressable
        accessibilityLabel={describeButton()}
        accessibilityRole="button"
        aria-busy={openingId != null}
        aria-disabled={disabled}
        {...describePanel(isEmpty, isOpen)}
        disabled={disabled}
        ref={buttonRef}
        style={function pickButtonLook({ pressed }) {
          return [
            styles.button,
            current == null && isEmpty == false && styles.withoutPicture,
            (pressed || isOpen) && styles.pressedButton,
            disabled && styles.disabled,
          ]
        }}
        onPress={pressButton}
      >
        {face}
        <UnreadCount count={unreadElsewhere} />
        {openingId != null && <Spinner entrance="none" size="sm" />}
        {openingId == null && isEmpty == false && (
          <ChevronDownIcon color={design.mutedForeground} width={16} />
        )}
      </Pressable>

      <FloatingPanel
        anchorRef={buttonRef}
        canShrink={true}
        isAsWideAsAnchor={true}
        isOpen={isOpen}
        keys="menu"
        label={words.switchAccount}
        leastWidth={LEAST_PANEL_WIDTH}
        mostWidth={MOST_PANEL_WIDTH}
        role="menu"
        scrolls={true}
        side={side}
        style={panelLooks.rows}
        onClose={closePanel}
      >
        {accounts.map(function showAccount(account) {
          return (
            <AccountSwitcherRow
              account={account}
              canSignIn={onSignInPress != null}
              isCurrent={account.id == currentId}
              key={account.id}
              state={readRowState(account.id)}
              words={words}
              onPress={function choose() {
                chooseAccount(account)
              }}
            />
          )
        })}

        {onAddPress != null && (
          <View
            accessible={false}
            role="separator"
            style={panelLooks.separator}
          />
        )}

        {onAddPress != null && (
          <PanelRow
            disabled={openingId != null}
            role="menuitem"
            style={styles.add}
            onPress={addAccount}
          >
            <View style={styles.addPicture}>
              <PlusIcon color={design.mutedForeground} width={16} />
            </View>
            <Text style={styles.name}>{words.add}</Text>
          </PanelRow>
        )}
      </FloatingPanel>

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

// Without accounts the button opens nothing.
function describePanel(isEmpty: boolean, isOpen: boolean) {
  if (isEmpty) {
    return {}
  }

  if (Platform.OS != 'web') {
    return { 'aria-expanded': isOpen }
  }

  return { 'aria-expanded': isOpen, 'aria-haspopup': 'menu' } as const
}

const LEAST_PANEL_WIDTH = 260
const MOST_PANEL_WIDTH = 420

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    button: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingStart: 8,
      paddingEnd: 12,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    withoutPicture: {
      paddingStart: 14,
    },
    pressedButton: {
      backgroundColor: design.accent,
    },
    disabled: {
      opacity: design.disabledOpacity,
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
    add: {
      minHeight: 56,
      gap: 12,
      paddingStart: 8,
      paddingEnd: 12,
    },
    addPicture: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
