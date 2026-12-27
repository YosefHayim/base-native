import {
  createRestingGrowth,
  type GrowingPose,
  isGrowthStill,
  mix,
  moveGrowth,
  readFade,
  readGrowingFrame,
} from 'base-native/growing-shape'
import { Icon, type IconName } from 'base-native/icon'
import { useIsRightToLeft } from 'base-native/moving-marker'
import type { MarkerStrength } from 'base-native/moving-marker-shape'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import { useMovingPose } from 'base-native/use-moving-pose'
import { useEffect, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
} from 'react-native'

import { readKeySteps } from './choices'

export interface MenuChoice {
  icon: IconName
  label: string
}

interface LiquidMenuProps {
  choices: readonly MenuChoice[]
  label: string
  strength: MarkerStrength
}

export function LiquidMenu({ choices, label, strength }: LiquidMenuProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const button = useRef<ViewInstance>(null)
  const rows = useRef(new Map<number, ViewInstance>())
  const hasOpened = useRef(false)
  const [isOpen, setIsOpen] = useState(false)
  const goal = Number(isOpen)

  const pose = useMovingPose<GrowingPose>({
    restingPose: createRestingGrowth(goal),
    movePose: function growOrShrink(frame) {
      return moveGrowth({ ...frame, goal, strength })
    },
    isStill: function isFullyThere(shownPose) {
      return isGrowthStill(shownPose, goal)
    },
  })

  const panelHeight = choices.length * ROW_HEIGHT + PANEL_PADDING * 2
  const { width, height } = readGrowingFrame({
    from: { left: 0, top: 0, width: BUTTON_WIDTH, height: BUTTON_HEIGHT },
    to: { left: 0, top: 0, width: PANEL_WIDTH, height: panelHeight },
    pose,
  })
  const share = pose.down.at
  const isGone = isOpen == false && share < 0.02
  const buttonShare = 1 - readFade({ share, startsAt: 0, endsAt: 0.3 })
  const panelShare = readFade({ share, startsAt: 0.3, endsAt: 0.8 })
  const lift = Math.min(Math.max(share, 0), 1)
  const shadow = `0 ${lift * 12}px ${lift * 32}px rgba(0, 0, 0, ${lift * 0.14})`

  useEffect(
    function moveFocus() {
      if (isOpen) {
        hasOpened.current = true
        rows.current.get(0)?.focus()
        return
      }

      if (hasOpened.current) {
        button.current?.focus()
      }
    },
    [isOpen],
  )

  function open() {
    setIsOpen(true)
  }

  function close() {
    setIsOpen(false)
  }

  function moveWithKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (isOpen && key == 'Escape') {
      close()
      return
    }

    const steps = readKeySteps(key, isRightToLeft)

    if (isOpen == false || steps == 0) {
      return
    }

    event.preventDefault()

    const focusedPlace = [...rows.current].find(function hasFocus([, row]) {
      return row == event.target
    })
    const place = focusedPlace?.[0] ?? 0
    const nextPlace = (place + steps + choices.length) % choices.length

    rows.current.get(nextPlace)?.focus()
  }

  function showRow(choice: MenuChoice, place: number) {
    function rememberRow(row: ViewInstance | null) {
      if (row != null) {
        rows.current.set(place, row)
      }
    }

    function pickRowLook({ pressed }: PressableStateCallbackType) {
      return [looks.row, pressed && looks.rowPressed]
    }

    return (
      <Pressable
        accessibilityRole="menuitem"
        key={choice.label}
        onPress={close}
        ref={rememberRow}
        style={pickRowLook}
      >
        <Icon
          color="mutedForeground"
          height={18}
          name={choice.icon}
          width={18}
        />
        <Text style={looks.rowLabel}>{choice.label}</Text>
      </Pressable>
    )
  }

  return (
    <View onKeyDown={moveWithKeys} style={looks.place}>
      {isOpen && (
        <Pressable
          aria-hidden={true}
          onPress={close}
          style={looks.outside}
          tabIndex={-1}
        />
      )}

      <View
        style={[
          looks.shape,
          {
            width,
            height,
            borderRadius: mix(8, 14, lift),
            boxShadow: shadow,
          },
        ]}
      >
        {isGone == false && (
          <View
            accessibilityLabel={label}
            accessibilityRole="menu"
            pointerEvents={pickTouches(isOpen)}
            style={[
              looks.panel,
              {
                opacity: panelShare,
                transform: [{ translateY: (1 - panelShare) * -8 }],
              },
            ]}
          >
            {choices.map(showRow)}
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isOpen }}
          aria-expanded={isOpen}
          aria-hidden={isOpen}
          disabled={isOpen}
          onPress={open}
          pointerEvents={pickTouches(isOpen == false)}
          ref={button}
          style={[looks.button, { opacity: buttonShare }]}
        >
          <Text style={looks.buttonLabel}>{label}</Text>
          <Icon color="mutedForeground" height={16} name="plus" width={16} />
        </Pressable>
      </View>
    </View>
  )
}

const BUTTON_WIDTH = 104
const BUTTON_HEIGHT = 36
const PANEL_WIDTH = 196
const PANEL_PADDING = 6
const ROW_HEIGHT = 38

function pickTouches(takesTouches: boolean) {
  if (takesTouches) {
    return 'auto'
  }

  return 'none'
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    place: {
      width: BUTTON_WIDTH,
      height: BUTTON_HEIGHT,
    },
    outside: {
      position: 'absolute',
      top: -80,
      bottom: -160,
      start: -300,
      end: -300,
      cursor: 'auto',
    },
    shape: {
      overflow: 'hidden',
      borderWidth: 1,
      borderCurve: 'continuous',
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    panel: {
      position: 'absolute',
      top: 0,
      start: 0,
      width: PANEL_WIDTH - 2,
      padding: PANEL_PADDING - 1,
    },
    row: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 10,
      // The shape cuts off what is outside it, so the focus line stays inside.
      outlineOffset: -2,
      borderRadius: 9,
      borderCurve: 'continuous',
    },
    rowPressed: {
      backgroundColor: theme.accent,
    },
    rowLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    button: {
      position: 'absolute',
      top: -1,
      start: -1,
      width: BUTTON_WIDTH,
      height: BUTTON_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      outlineOffset: -4,
      borderRadius: 8,
    },
    buttonLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
