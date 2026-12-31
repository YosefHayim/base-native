import { type ReactNode, useRef, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import type { SharedWords, SomeWords } from '../../design/language'
import { useDesign } from '../../design/touchmade'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useSharedWords } from '../../hooks/use-words'
import type { IconName } from '../../icons/icon/icon'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import type { PanelAlign } from '../../overlays/floating-panel/rules'
import {
  MorphButtonFace,
  type MorphButtonLayout,
  type MorphButtonSize,
  type MorphButtonVariant,
  pickPlateColor,
  pickPressedColor,
} from './face'
import { MorphButtonWindow } from './window'

export interface MorphButtonItem {
  id: string
  label: string
  icon?: IconName
  variant?: 'default' | 'destructive'
  disabled?: boolean
  onPress?: () => void
}

export interface MorphButtonProps {
  label: string
  icon?: IconName
  // With items, the button becomes a menu.
  items?: readonly MorphButtonItem[]
  // Without items, it becomes a panel with these.
  title?: string
  description?: string
  children?: ReactNode
  confirmLabel?: string
  confirmDisabled?: boolean
  onConfirm?: () => void
  words?: SomeWords<Pick<SharedWords, 'cancel'>>
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  align?: PanelAlign
  panelWidth?: number
  layout?: MorphButtonLayout
  variant?: MorphButtonVariant
  size?: MorphButtonSize
  disabled?: boolean
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

export interface MorphMenuContents {
  items: readonly MorphButtonItem[]
  hasTitle: boolean
  onClose: () => void
}

export interface MorphPanelContents {
  description: string | undefined
  children: ReactNode
  confirmLabel: string | undefined
  isConfirmDisabled: boolean
  cancelLabel: string
  isDestructive: boolean
  onConfirm: () => void
  onClose: () => void
}

interface MorphButtonBoxProps extends MorphButtonProps {
  buttonStyle: StyleProp<ViewStyle>
  outlineStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  coveredStyle: StyleProp<ViewStyle>
  menuWidth: number
  formWidth: number
  renderMenu: (menu: MorphMenuContents) => ReactNode
  renderPanel: (panel: MorphPanelContents) => ReactNode
}

// The button, whether it is open, and the window that it turns into.
export function MorphButtonBox({
  label,
  icon,
  items,
  title,
  description,
  children,
  confirmLabel,
  confirmDisabled = false,
  onConfirm,
  words: passedWords,
  open,
  defaultOpen = false,
  onOpenChange,
  align = 'start',
  panelWidth,
  layout = 'label',
  variant = 'primary',
  size = 'md',
  disabled = false,
  entrance,
  style,
  buttonStyle,
  outlineStyle,
  pressedStyle,
  disabledStyle,
  coveredStyle,
  menuWidth,
  formWidth,
  renderMenu,
  renderPanel,
}: MorphButtonBoxProps) {
  const design = useDesign()
  const words = useSharedWords(passedWords)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const buttonNode = useRef<ViewInstance>(null)
  const labelNode = useRef<ViewInstance>(null)
  // The window stays until the plate is a button again.
  const [isWindowShown, setIsWindowShown] = useState(false)
  const [isCovered, setIsCovered] = useState(false)

  if (isOpen && isWindowShown == false) {
    setIsWindowShown(true)
  }

  const isMenu = items != null
  const look = { label, icon, variant, size, layout }
  let usualWidth = formWidth

  if (isMenu) {
    usualWidth = menuWidth
  }

  function openWindow() {
    changeOpen(true)
  }

  function closeWindow() {
    if (isOpen) {
      changeOpen(false)
    }
  }

  function confirm() {
    onConfirm?.()
    closeWindow()
  }

  function forgetWindow() {
    setIsWindowShown(false)
    setIsCovered(false)
  }

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    let color = pickPlateColor(variant, design)

    if (pressed) {
      color = pickPressedColor(variant, design)
    }

    return [
      buttonStyle,
      { backgroundColor: color },
      variant == 'outline' && outlineStyle,
      pressed && pressedStyle,
      disabled && disabledStyle,
      isCovered && coveredStyle,
    ]
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup={pickKind(isMenu)}
        disabled={disabled}
        hitSlop={readHitSlop(size, design)}
        onPress={openWindow}
        ref={buttonNode}
        style={pickButtonLook}
      >
        <MorphButtonFace {...look} labelRef={labelNode} />
      </Pressable>

      {isWindowShown && (
        <MorphButtonWindow
          align={align}
          buttonRef={buttonNode}
          isClosing={isOpen == false}
          kind={pickKind(isMenu)}
          labelRef={labelNode}
          look={look}
          onClose={closeWindow}
          onCover={function hideButton() {
            setIsCovered(true)
          }}
          onGone={forgetWindow}
          title={pickTitle({ title, label, isMenu })}
          width={panelWidth ?? usualWidth}
        >
          {items != null &&
            renderMenu({
              items,
              hasTitle: title != null,
              onClose: closeWindow,
            })}

          {items == null &&
            renderPanel({
              description,
              children,
              confirmLabel,
              isConfirmDisabled: confirmDisabled,
              cancelLabel: words.cancel,
              isDestructive: variant == 'destructive',
              onConfirm: confirm,
              onClose: closeWindow,
            })}
        </MorphButtonWindow>
      )}
    </Entrance>
  )
}

interface TitleChoice {
  title: string | undefined
  label: string
  isMenu: boolean
}

// A menu says by its rows what it is. A form or a question keeps the words of
// its button as the title.
function pickTitle({ title, label, isMenu }: TitleChoice): string | null {
  if (title != null) {
    return title
  }

  if (isMenu) {
    return null
  }

  return label
}

function pickKind(isMenu: boolean): 'menu' | 'dialog' {
  if (isMenu) {
    return 'menu'
  }

  return 'dialog'
}

// A finger needs 44 points, also where the button is lower than that.
function readHitSlop(size: MorphButtonSize, design: Design): number {
  const heights = {
    sm: design.controlHeightSmall,
    md: design.controlHeight,
    lg: design.controlHeightLarge,
  }

  return Math.max((TOUCH_SIDE - heights[size]) / 2, 0)
}
