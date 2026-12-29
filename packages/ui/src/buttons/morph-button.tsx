import { type ReactNode, useRef, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useSharedWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import type { PanelAlign } from '../overlays/floating-panel-rules'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow, PanelWords } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'
import { Button } from './button'
import {
  MorphButtonFace,
  type MorphButtonLayout,
  type MorphButtonSize,
  type MorphButtonVariant,
  pickPlateColor,
  pickPressedColor,
} from './morph-button-face'
import { MorphButtonWindow, PANEL_PADDING } from './morph-button-window'

export interface MorphButtonItem {
  id: string
  label: string
  icon?: IconName
  variant?: 'default' | 'destructive'
  disabled?: boolean
  onPress?: () => void
}

interface MorphButtonProps {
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

interface MorphMenuProps {
  items: readonly MorphButtonItem[]
  hasTitle: boolean
  onClose: () => void
}

interface MorphPanelProps {
  description: string | undefined
  children: ReactNode
  confirmLabel: string | undefined
  isConfirmDisabled: boolean
  cancelLabel: string
  isDestructive: boolean
  onConfirm: () => void
  onClose: () => void
}

// The button itself becomes its menu, a small form or a question, and goes back
// into its shape.
export function MorphButton({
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
}: MorphButtonProps) {
  const looks = useLooks(describeLooks)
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
      looks.button,
      { backgroundColor: color },
      variant == 'outline' && looks.outline,
      pressed && looks.pressed,
      disabled && looks.disabled,
      isCovered && looks.covered,
    ]
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: isOpen }}
        aria-expanded={isOpen}
        aria-haspopup={pickPopup(isMenu)}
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
          width={panelWidth ?? pickPanelWidth(isMenu)}
        >
          {items != null && (
            <MorphMenu
              hasTitle={title != null}
              items={items}
              onClose={closeWindow}
            />
          )}

          {items == null && (
            <MorphPanel
              cancelLabel={words.cancel}
              confirmLabel={confirmLabel}
              description={description}
              isConfirmDisabled={confirmDisabled}
              isDestructive={variant == 'destructive'}
              onClose={closeWindow}
              onConfirm={confirm}
            >
              {children}
            </MorphPanel>
          )}
        </MorphButtonWindow>
      )}
    </Entrance>
  )
}

function MorphMenu({ items, hasTitle, onClose }: MorphMenuProps) {
  const looks = useLooks(describeLooks)
  const rowLooks = useLooks(describePanelLooks)

  function showItem(item: MorphButtonItem) {
    const isDestructive = item.variant == 'destructive'
    let ink: 'foreground' | 'destructiveInk' = 'foreground'

    if (isDestructive) {
      ink = 'destructiveInk'
    }

    function chooseItem() {
      item.onPress?.()
      onClose()
    }

    return (
      <PanelRow
        disabled={item.disabled == true}
        key={item.id}
        onPress={chooseItem}
        role="menuitem"
        style={looks.menuRow}
      >
        {item.icon != null && (
          <Icon color={ink} height={18} name={item.icon} width={18} />
        )}
        <PanelWords style={isDestructive && rowLooks.wordsDestructive}>
          {item.label}
        </PanelWords>
      </PanelRow>
    )
  }

  return (
    <View style={[looks.menu, hasTitle && looks.menuUnderTitle]}>
      {items.map(showItem)}
    </View>
  )
}

function MorphPanel({
  description,
  children,
  confirmLabel,
  isConfirmDisabled,
  cancelLabel,
  isDestructive,
  onConfirm,
  onClose,
}: MorphPanelProps) {
  const looks = useLooks(describeLooks)
  let confirmVariant: 'primary' | 'destructive' = 'primary'

  if (isDestructive) {
    confirmVariant = 'destructive'
  }

  return (
    <View style={looks.panel}>
      {description != null && (
        <Text style={looks.description}>{description}</Text>
      )}

      {children != null && <View style={looks.children}>{children}</View>}

      {confirmLabel != null && (
        <View style={looks.buttons}>
          <Button
            entrance="none"
            label={cancelLabel}
            onPress={onClose}
            size="lg"
            style={looks.panelButton}
            variant="secondary"
          />
          <Button
            disabled={isConfirmDisabled}
            entrance="none"
            label={confirmLabel}
            onPress={onConfirm}
            size="lg"
            style={looks.panelButton}
            variant={confirmVariant}
          />
        </View>
      )}
    </View>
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

function pickPopup(isMenu: boolean) {
  return pickKind(isMenu)
}

function pickPanelWidth(isMenu: boolean): number {
  if (isMenu) {
    return MENU_WIDTH
  }

  return FORM_WIDTH
}

// A finger needs 44 points, also where the button is lower than that.
function readHitSlop(size: MorphButtonSize, design: Design): number {
  const heights = {
    sm: design.controlHeightSmall,
    md: design.controlHeight,
    lg: design.controlHeightLarge,
  }

  return Math.max((LEAST_TOUCH - heights[size]) / 2, 0)
}

const LEAST_TOUCH = 44
const MENU_WIDTH = 220
const FORM_WIDTH = 300

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      alignSelf: 'flex-start',
    },
    button: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    outline: {
      boxShadow: `inset 0 0 0 1px ${design.border}`,
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    covered: {
      opacity: 0,
    },
    menu: {
      padding: design.captionGap,
    },
    menuUnderTitle: {
      marginTop: 4,
    },
    menuRow: {
      gap: 12,
      paddingHorizontal: 10,
    },
    panel: {
      gap: 14,
      paddingTop: 4,
      paddingBottom: PANEL_PADDING,
      paddingHorizontal: PANEL_PADDING,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.45,
    },
    children: {
      gap: 12,
      paddingTop: 4,
    },
    buttons: {
      flexDirection: 'row',
      gap: 8,
    },
    panelButton: {
      flex: 1,
    },
  })

  return looks
}

prepareLooks(describeLooks)
