import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { useChosenRow } from './menu-button-chosen-row'
import { focusOn, letPageHaveFocus } from './menu-button-focus'
import {
  describeWebLink,
  openOnPhone,
  opensBesidePage,
} from './menu-button-link'
import { readScale, readTouchSize } from './menu-button-place'
import { drawClosedThread, readPenWidth } from './menu-button-thread'
import { MenuWindow } from './menu-button-window'

interface MenuButtonProps {
  // What a screen reader calls the button and the menu.
  label: string
  children: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  // How large the three lines are. The button never gets smaller than a finger.
  iconSize?: number
  // From the button to the edge of the menu.
  gap?: number
  // What a phone keeps free for its clock and for the bar at the bottom.
  topInset?: number
  bottomInset?: number
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MenuButtonItemProps {
  label: string
  note?: string
  // Makes a real link of the row on the web. With onPress too, the app opens the
  // page itself, and the address stays for a new tab.
  href?: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface ClosedThreadProps {
  iconSize: number
}

interface ItemFace {
  pressed: boolean
}

const sharedChooseRow = createContext(function runWithoutMenu(
  runRow: () => void,
) {
  runRow()
})

// Three lines that are one thread. A press pulls it out: its loop becomes the
// edge of the menu, and its two ends cross in the button.
export function MenuButton({
  label,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  iconSize = 24,
  gap = 12,
  topInset = 0,
  bottomInset = 0,
  style,
  entrance,
}: MenuButtonProps) {
  const buttonRef = useRef<ViewInstance>(null)
  const crossRef = useRef<ViewInstance>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [isThreadAway, setIsThreadAway] = useState(false)
  const touchSize = readTouchSize(iconSize)
  const isWindowOpen = isOpen || isThreadAway
  const { forgetRow, isRowWaiting, keepRow, needsWindow, runKeptRow } =
    useChosenRow({
      isOpen,
      isWindowOpen,
    })

  function openMenu() {
    // Safari doesn't focus a button that is pressed, and the window gives the
    // focus back to what had it.
    if (Platform.OS == 'web') {
      focusOn(buttonRef.current)
    }

    changeOpen(true)
  }

  // The cross, a press beside the menu, Escape and Back. A row still waits in an
  // open menu only if the app kept it open, and this close isn't meant for it.
  function changeByHand(nextOpen: boolean) {
    if (isOpen) {
      forgetRow()
    }

    changeOpen(nextOpen)
  }

  // A browser runs the row at once, so it can still open a new tab.
  function chooseRow(runRow: () => void) {
    changeOpen(false)

    if (Platform.OS != 'web') {
      keepRow(runRow)
      return
    }

    letPageHaveFocus(crossRef.current, buttonRef.current)
    runRow()
  }

  function takeThread() {
    setIsThreadAway(true)
  }

  function putThreadBack() {
    setIsThreadAway(false)

    if (Platform.OS != 'web') {
      focusOn(buttonRef.current)
    }
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={openMenu}
        ref={buttonRef}
        style={[looks.button, { width: touchSize, height: touchSize }]}
      >
        {isThreadAway == false && <ClosedThread iconSize={iconSize} />}
      </Pressable>

      {needsWindow && (
        <sharedChooseRow.Provider value={chooseRow}>
          <MenuWindow
            bottomInset={bottomInset}
            buttonRef={buttonRef}
            crossRef={crossRef}
            gap={gap}
            hasThread={isThreadAway}
            iconSize={iconSize}
            isHurried={isRowWaiting && isOpen == false}
            isOpen={isOpen}
            isWindowOpen={isWindowOpen}
            label={label}
            onGiveThreadBack={putThreadBack}
            onGone={runKeptRow}
            onOpenChange={changeByHand}
            onTakeThread={takeThread}
            topInset={topInset}
          >
            {children}
          </MenuWindow>
        </sharedChooseRow.Provider>
      )}
    </Entrance>
  )
}

// One row of the menu. Anything else can stand between the rows too.
export function MenuButtonItem({
  label,
  note,
  href,
  onPress,
  style,
}: MenuButtonItemProps) {
  const rowLooks = useLooks(describeRowLooks)
  const chooseRow = useContext(sharedChooseRow)
  let role: 'button' | 'link' = 'button'

  if (href != null) {
    role = 'link'
  }

  function choose(event: GestureResponderEvent) {
    if (href != null && opensBesidePage(event)) {
      return
    }

    // The app opens the page itself, so the browser must not.
    if (onPress != null) {
      event.preventDefault()
    }

    chooseRow(runRow)
  }

  function runRow() {
    if (onPress != null) {
      onPress()
      return
    }

    if (href != null) {
      openOnPhone(href)
    }
  }

  function pickRowLook({ pressed }: ItemFace) {
    return [rowLooks.row, pressed && rowLooks.rowPressed, style]
  }

  return (
    <Pressable
      {...describeWebLink(href)}
      accessibilityRole={role}
      onPress={choose}
      style={pickRowLook}
    >
      <Text style={rowLooks.name}>{label}</Text>
      {note != null && <Text style={rowLooks.note}>{note}</Text>}
    </Pressable>
  )
}

function ClosedThread({ iconSize }: ClosedThreadProps) {
  const design = useDesign()
  const scale = readScale(iconSize)
  const middle = readTouchSize(iconSize) / 2

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg height="100%" width="100%">
        <G transform={`translate(${middle} ${middle})`}>
          <Path
            d={drawClosedThread(scale)}
            fill="none"
            stroke={design.foreground}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={readPenWidth(scale)}
          />
        </G>
      </Svg>
    </View>
  )
}

const LEAST_ROW_HEIGHT = 54

const looks = StyleSheet.create({
  button: {
    borderRadius: 12,
  },
})

function describeRowLooks(design: Design) {
  const rowLooks = StyleSheet.create({
    row: {
      minHeight: LEAST_ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
      paddingVertical: 8,
    },
    rowPressed: {
      opacity: 0.5,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 22,
      fontWeight: '500',
      letterSpacing: -0.4,
    },
    note: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return rowLooks
}

prepareLooks(describeRowLooks)
