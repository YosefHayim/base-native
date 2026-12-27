import { Icon, type IconName } from 'base-native/icon'
import { MovingMarker, useIsRightToLeft } from 'base-native/moving-marker'
import type { MarkerStrength } from 'base-native/moving-marker-shape'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import { useMarkerChoices } from 'base-native/use-marker-choices'
import { useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
} from 'react-native'

export interface LiquidChoice {
  name: string
  label: string
  icon?: IconName
}

type LiquidChoicesVariant = 'group' | 'tabs' | 'tab-bar'

interface LiquidChoicesProps {
  choices: readonly LiquidChoice[]
  label: string
  strength: MarkerStrength
  variant: LiquidChoicesVariant
}

export function LiquidChoices({
  choices,
  label,
  strength,
  variant,
}: LiquidChoicesProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const buttons = useRef(new Map<string, ViewInstance>())
  const [value, setValue] = useState(choices[0]?.name ?? '')

  const isTabBar = variant == 'tab-bar'
  const roles = pickRoles(variant)

  const { goal, shownValue, followMarker, touches, readChoiceEvents } =
    useMarkerChoices({
      value,
      onChoose: setValue,
      ...(isTabBar && { markerWidth: TAB_BAR_MARKER_WIDTH }),
    })

  function chooseWithKeys(event: KeyDownEvent) {
    const steps = readKeySteps(event.nativeEvent.key, isRightToLeft)

    if (steps == 0) {
      return
    }

    event.preventDefault()

    const place = choices.findIndex(function isChosen(choice) {
      return choice.name == value
    })
    const nextPlace = (place + steps + choices.length) % choices.length
    const nextChoice = choices[nextPlace]

    if (nextChoice == null) {
      return
    }

    setValue(nextChoice.name)
    buttons.current.get(nextChoice.name)?.focus()
  }

  function showChoice(choice: LiquidChoice) {
    const isChosen = choice.name == value
    const isShown = choice.name == shownValue

    function rememberButton(button: ViewInstance | null) {
      if (button != null) {
        buttons.current.set(choice.name, button)
      }
    }

    return (
      <Pressable
        accessibilityLabel={choice.label}
        accessibilityRole={roles.choice}
        accessibilityState={{ checked: isChosen, selected: isChosen }}
        key={choice.name}
        ref={rememberButton}
        style={[looks.choice, pickChoiceLook(variant, looks)]}
        tabIndex={pickTabIndex(isChosen)}
        {...readChoiceEvents(choice.name)}
      >
        {choice.icon != null && (
          <View style={looks.iconSeat}>
            <Icon
              color={pickInk(isShown)}
              height={22}
              name={choice.icon}
              width={22}
            />
          </View>
        )}

        <Text
          numberOfLines={1}
          style={[looks.label, isShown && looks.labelShown]}
        >
          {choice.label}
        </Text>
      </Pressable>
    )
  }

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole={roles.list}
      onKeyDown={chooseWithKeys}
      style={[looks.track, isTabBar && looks.bar]}
      {...touches}
    >
      <View
        pointerEvents="none"
        style={[looks.markerRoom, isTabBar && looks.barMarkerRoom]}
      >
        {goal != null && (
          <MovingMarker
            goal={goal}
            onMove={followMarker}
            radius={pickRadius(variant)}
            raised={isTabBar == false}
            strength={strength}
            style={isTabBar && looks.barMarker}
            thickness={MARKER_THICKNESS}
          />
        )}
      </View>

      {choices.map(showChoice)}
    </View>
  )
}

const MARKER_THICKNESS = 32
const TAB_BAR_MARKER_WIDTH = 56

function pickRoles(variant: LiquidChoicesVariant) {
  if (variant == 'group') {
    return { list: 'radiogroup', choice: 'radio' } as const
  }

  return { list: 'tablist', choice: 'tab' } as const
}

function pickRadius(variant: LiquidChoicesVariant) {
  if (variant == 'tab-bar') {
    return MARKER_THICKNESS / 2
  }

  return 8
}

function pickInk(isShown: boolean) {
  if (isShown) {
    return 'foreground'
  }

  return 'mutedForeground'
}

function pickTabIndex(isChosen: boolean) {
  if (isChosen) {
    return 0
  }

  return -1
}

export function readKeySteps(key: string, isRightToLeft: boolean): number {
  if (key == 'ArrowRight' && isRightToLeft) {
    return -1
  }

  if (key == 'ArrowLeft' && isRightToLeft) {
    return 1
  }

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return 1

    case 'ArrowLeft':
    case 'ArrowUp':
      return -1

    default:
      return 0
  }
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    track: {
      flexDirection: 'row',
      alignSelf: 'center',
      padding: 3,
      borderRadius: 11,
      borderCurve: 'continuous',
      backgroundColor: theme.secondary,
      userSelect: 'none',
      touchAction: 'pan-y',
    },
    bar: {
      width: '100%',
      padding: 0,
      paddingVertical: 8,
      borderRadius: 0,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      backgroundColor: theme.transparent,
    },
    markerRoom: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    barMarkerRoom: {
      top: 8,
      bottom: 'auto',
      height: MARKER_THICKNESS,
    },
    iconSeat: {
      height: MARKER_THICKNESS,
      justifyContent: 'center',
    },
    barMarker: {
      backgroundColor: theme.secondary,
    },
    choice: {
      height: MARKER_THICKNESS,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
    },
    group: {
      minWidth: 72,
      paddingHorizontal: 14,
    },
    tabs: {
      paddingHorizontal: 14,
    },
    barTab: {
      flex: 1,
      height: 60,
      gap: 6,
      justifyContent: 'flex-start',
    },
    label: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    labelShown: {
      color: theme.foreground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickChoiceLook(variant: LiquidChoicesVariant, looks: Looks) {
  switch (variant) {
    case 'group':
      return looks.group

    case 'tabs':
      return looks.tabs

    case 'tab-bar':
      return looks.barTab
  }
}

prepareLooks(describeLooks)
