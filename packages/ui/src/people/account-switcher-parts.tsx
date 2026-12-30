// How an account switcher works. How it looks is in account-switcher.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import type { PanelSide } from '../overlays/floating-panel-rules'
import { PanelRow } from '../overlays/panel-row'
import {
  type AccountRowLooks,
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

export interface AccountSwitcherProps {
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

interface AccountSwitcherBoxProps extends AccountSwitcherProps {
  children: ReactNode
}

// What the button says about the open account.
export interface ShownAccount {
  current: SwitcherAccount | null
  name: string
  line: { text: string; isProblem: boolean } | null
  unreadElsewhere: number
  isOpening: boolean
  // There is no account yet.
  isEmpty: boolean
  // There is no account yet, and one can be added.
  canAddFirst: boolean
  // A press does something.
  canPress: boolean
}

const SharedAccountSwitcher = createContext<ReturnType<
  typeof useAccountSwitcher
> | null>(null)

function useShared() {
  const shared = useContext(SharedAccountSwitcher)

  if (shared == null) {
    throw new Error('This piece belongs inside an AccountSwitcher')
  }

  return shared
}

function useAccountSwitcher({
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
}: AccountSwitcherProps) {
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
  // Then the button adds the first one, without a panel in between.
  const isEmpty = accounts.length == 0
  const canPress =
    onAddPress != null ||
    hasSomethingToChoose(accounts, currentId, onSignInPress != null)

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
  function pickShownLine(): ShownAccount['line'] {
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

  const shown: ShownAccount = {
    current,
    name: pickShownName(),
    line: pickShownLine(),
    unreadElsewhere: countUnreadElsewhere(accounts, currentId),
    isOpening: openingId != null,
    isEmpty,
    canAddFirst: isEmpty && onAddPress != null,
    canPress,
  }

  function describeButton(): string {
    if (isEmpty) {
      return shown.name
    }

    const spokenParts = [words.switchAccount, shown.name]

    if (shown.line != null) {
      spokenParts.push(shown.line.text)
    }

    if (shown.unreadElsewhere > 0) {
      spokenParts.push(words.unreadElsewhere(shown.unreadElsewhere))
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

  return {
    accounts,
    words,
    shown,
    buttonRef,
    spokenWords,
    isOpen,
    currentId,
    side,
    disabled,
    canSignIn: onSignInPress != null,
    canAdd: onAddPress != null,
    describeButton,
    closePanel,
    chooseAccount,
    pressButton,
    addAccount,
    readRowState,
  }
}

export function AccountSwitcherBox({
  children,
  style,
  entrance,
  ...settings
}: AccountSwitcherBoxProps) {
  const switcher = useAccountSwitcher(settings)

  return (
    <SharedAccountSwitcher value={switcher}>
      <Entrance preset={entrance} style={style}>
        {children}
        {switcher.shown.canPress && (
          <Announcement words={switcher.spokenWords} />
        )}
      </Entrance>
    </SharedAccountSwitcher>
  )
}

interface AccountButtonProps {
  style: StyleProp<ViewStyle>
  // For a button that starts with words.
  withoutPictureStyle: StyleProp<ViewStyle>
  // Also while the list is open.
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  // What the button shows.
  children: (shown: ShownAccount) => ReactNode
}

// With nothing to choose or add, it is no button.
export function AccountButton({
  style,
  withoutPictureStyle,
  pressedStyle,
  disabledStyle,
  children,
}: AccountButtonProps) {
  const { shown, isOpen, disabled, buttonRef, describeButton, pressButton } =
    useShared()
  const { current, isEmpty, isOpening, canPress } = shown

  if (canPress == false) {
    return (
      <View style={[style, isEmpty && withoutPictureStyle]}>
        {children(shown)}
      </View>
    )
  }

  return (
    <Pressable
      accessibilityLabel={describeButton()}
      accessibilityRole="button"
      aria-busy={isOpening}
      aria-disabled={disabled}
      {...describePanel(isEmpty, isOpen)}
      disabled={disabled}
      ref={buttonRef}
      style={function pickButtonLook({ pressed }) {
        return [
          style,
          current == null && isEmpty == false && withoutPictureStyle,
          (pressed || isOpen) && pressedStyle,
          disabled && disabledStyle,
        ]
      }}
      onPress={pressButton}
    >
      {children(shown)}
    </Pressable>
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

interface AccountPanelProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  leastWidth: number
  mostWidth: number
}

export function AccountPanel({
  children,
  style,
  leastWidth,
  mostWidth,
}: AccountPanelProps) {
  const { shown, buttonRef, isOpen, words, side, closePanel } = useShared()

  if (shown.canPress == false) {
    return null
  }

  return (
    <FloatingPanel
      anchorRef={buttonRef}
      canShrink={true}
      isAsWideAsAnchor={true}
      isOpen={isOpen}
      keys="menu"
      label={words.switchAccount}
      leastWidth={leastWidth}
      mostWidth={mostWidth}
      role="menu"
      scrolls={true}
      side={side}
      style={style}
      onClose={closePanel}
    >
      {children}
    </FloatingPanel>
  )
}

export function AccountRows({ looks }: { looks: AccountRowLooks }) {
  const switcher = useShared()

  return switcher.accounts.map(function showAccount(account) {
    return (
      <AccountSwitcherRow
        account={account}
        canSignIn={switcher.canSignIn}
        isCurrent={account.id == switcher.currentId}
        key={account.id}
        looks={looks}
        state={switcher.readRowState(account.id)}
        words={switcher.words}
        onPress={function choose() {
          switcher.chooseAccount(account)
        }}
      />
    )
  })
}

interface AddAccountRowProps {
  style: StyleProp<ViewStyle>
  separatorStyle: StyleProp<ViewStyle>
  // What stands before the words.
  children: ReactNode
  // Writes the words of the row.
  showWords: (words: string) => ReactNode
}

// Under the accounts. Without onAddPress there is none.
export function AddAccountRow({
  style,
  separatorStyle,
  children,
  showWords,
}: AddAccountRowProps) {
  const { canAdd, words, shown, addAccount } = useShared()

  if (canAdd == false) {
    return null
  }

  return (
    <>
      <View accessible={false} role="separator" style={separatorStyle} />
      <PanelRow
        disabled={shown.isOpening}
        role="menuitem"
        style={style}
        onPress={addAccount}
      >
        {children}
        {showWords(words.add)}
      </PanelRow>
    </>
  )
}
