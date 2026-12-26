import {
  Children,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { Toggle } from './toggle'

type ToggleGroupKind = 'single' | 'multiple'

type ToggleGroupOrientation = 'horizontal' | 'vertical'

type ToggleVariant = 'default' | 'outline'

type ToggleSize = 'default' | 'sm' | 'lg'

type TogglePlace = 'separate' | 'solo' | 'leading' | 'middle' | 'trailing'

interface PlacedToggle {
  orientation: ToggleGroupOrientation
  place: TogglePlace
  variant: ToggleVariant
}

interface ToggleGroupShare {
  isGroupDisabled: boolean
  orientation: ToggleGroupOrientation
  pressChoice: (choice: string) => void
  selectedKeys: readonly string[]
  size: ToggleSize
  variant: ToggleVariant
}

interface ToggleGroupSharedProps {
  children: ReactNode
  disabled?: boolean
  orientation?: ToggleGroupOrientation
  size?: ToggleSize
  spacing?: number
  style?: StyleProp<ViewStyle>
  variant?: ToggleVariant
  entrance?: EntrancePreset
}

interface ToggleGroupSingleProps extends ToggleGroupSharedProps {
  defaultValue?: string
  onValueChange?: (selected: string) => void
  type: 'single'
  value?: string
}

interface ToggleGroupMultipleProps extends ToggleGroupSharedProps {
  defaultValue?: string[]
  onValueChange?: (selected: string[]) => void
  type: 'multiple'
  value?: string[]
}

type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps

interface ToggleGroupItemProps {
  children: ReactNode
  disabled?: boolean
  size?: ToggleSize
  style?: StyleProp<ViewStyle>
  value: string
  variant?: ToggleVariant
}

function placeChoices(children: ReactNode, isJoined: boolean): ReactNode {
  const childList = Children.toArray(children)
  const childCount = childList.length

  function wrapChoice(child: ReactNode, index: number) {
    const place = pickPlace(index, childCount, isJoined)
    const isElement = isValidElement(child)

    const isNotElement = isElement == false

    if (isNotElement) {
      return child
    }

    const childKey = readChildKey(child, index)

    return (
      <sharedTogglePlace.Provider key={childKey} value={place}>
        {child}
      </sharedTogglePlace.Provider>
    )
  }

  return childList.map(wrapChoice)
}

export function ToggleGroup(groupProps: ToggleGroupProps) {
  const looks = useLooks(describeLooks)
  const entrance = groupProps.entrance ?? 'rise'

  function createStoredKeys() {
    return readInitialKeys(groupProps)
  }

  const [storedKeys, setStoredKeys] = useState(createStoredKeys)
  const selectedKeys = readShownKeys(groupProps, storedKeys)
  const isGroupDisabled = groupProps.disabled == true

  const variant = groupProps.variant ?? 'default'
  const size = groupProps.size ?? 'default'
  const orientation = groupProps.orientation ?? 'horizontal'
  const spacing = groupProps.spacing ?? JOINED_SPACING
  const isJoined = spacing == JOINED_SPACING

  function pressChoice(choice: string) {
    const nextKeys = pickNextKeys(groupProps.type, selectedKeys, choice)
    const isUncontrolled = groupProps.value == null

    if (isUncontrolled) {
      setStoredKeys(nextKeys)
    }

    publishKeys(groupProps, nextKeys)
  }

  const share: ToggleGroupShare = {
    isGroupDisabled,
    orientation,
    pressChoice,
    selectedKeys,
    size,
    variant,
  }

  const direction = pickGroupDirection(orientation, looks)
  const gapLook = pickGapLook(spacing, isJoined, looks)
  const placedChildren = placeChoices(groupProps.children, isJoined)

  return (
    <Entrance preset={entrance}>
      <sharedToggleGroup.Provider value={share}>
        <View style={[direction, gapLook, groupProps.style]}>
          {placedChildren}
        </View>
      </sharedToggleGroup.Provider>
    </Entrance>
  )
}

export function ToggleGroupItem({
  children,
  disabled = false,
  size,
  style,
  value: choice,
  variant,
}: ToggleGroupItemProps) {
  const looks = useLooks(describeLooks)
  const share = useToggleGroupShare()
  const place = useContext(sharedTogglePlace)
  const chosenVariant = pickChoiceVariant(share.variant, variant)
  const chosenSize = pickChoiceSize(share.size, size)

  const isChoiceDisabled = readIsChoiceDisabled(share.isGroupDisabled, disabled)
  const isPressed = share.selectedKeys.includes(choice)
  const joinedLook = pickJoinedLook(
    { orientation: share.orientation, place, variant: chosenVariant },
    looks,
  )
  const choiceLook = readChoiceLook(joinedLook, style, looks)

  function handlePressedChange() {
    const isPressBlocked = isChoiceDisabled

    if (isPressBlocked) {
      return
    }

    share.pressChoice(choice)
  }

  return (
    <Toggle
      disabled={isChoiceDisabled}
      pressed={isPressed}
      size={chosenSize}
      style={choiceLook}
      variant={chosenVariant}
      onPressedChange={handlePressedChange}
    >
      {children}
    </Toggle>
  )
}

const JOINED_SPACING = 0

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    row: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'row',
    },
    column: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'column',
    },
    joined: {
      gap: JOINED_SPACING,
    },
    plain: {},
    square: {
      borderRadius: JOINED_SPACING,
    },
    stretched: {
      alignSelf: 'stretch',
    },
    leadingRowCorners: {
      borderBottomStartRadius: theme.radiusMedium,
      borderTopStartRadius: theme.radiusMedium,
    },
    trailingRowCorners: {
      borderBottomEndRadius: theme.radiusMedium,
      borderTopEndRadius: theme.radiusMedium,
    },
    leadingColumnCorners: {
      borderTopEndRadius: theme.radiusMedium,
      borderTopStartRadius: theme.radiusMedium,
    },
    trailingColumnCorners: {
      borderBottomEndRadius: theme.radiusMedium,
      borderBottomStartRadius: theme.radiusMedium,
    },
    collapseStart: {
      borderStartWidth: JOINED_SPACING,
    },
    collapseTop: {
      borderTopWidth: JOINED_SPACING,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readInitialSingleKey(
  defaultValue: string | undefined,
): readonly string[] {
  const isMissingDefault = defaultValue == null

  if (isMissingDefault) {
    return []
  }

  const isCleared = defaultValue == ''

  if (isCleared) {
    return []
  }

  return [defaultValue]
}

function readInitialMultipleKeys(
  defaultValue: readonly string[] | undefined,
): readonly string[] {
  const isMissingDefault = defaultValue == null

  if (isMissingDefault) {
    return []
  }

  return [...defaultValue]
}

function readInitialKeys(groupProps: ToggleGroupProps): readonly string[] {
  switch (groupProps.type) {
    case 'single':
      return readInitialSingleKey(groupProps.defaultValue)

    case 'multiple':
      return readInitialMultipleKeys(groupProps.defaultValue)
  }
}

function readControlledSingleKeys(
  selected: string | undefined,
): readonly string[] | null {
  const isUncontrolled = selected == null

  if (isUncontrolled) {
    return null
  }

  const isCleared = selected == ''

  if (isCleared) {
    return []
  }

  return [selected]
}

function readControlledMultipleKeys(
  selectedKeys: readonly string[] | undefined,
): readonly string[] | null {
  const isUncontrolled = selectedKeys == null

  if (isUncontrolled) {
    return null
  }

  return selectedKeys
}

function pickShownKeys(
  controlledKeys: readonly string[] | null,
  storedKeys: readonly string[],
): readonly string[] {
  const isUncontrolled = controlledKeys == null

  if (isUncontrolled) {
    return storedKeys
  }

  return controlledKeys
}

function readShownKeys(
  groupProps: ToggleGroupProps,
  storedKeys: readonly string[],
): readonly string[] {
  switch (groupProps.type) {
    case 'single': {
      const controlledKeys = readControlledSingleKeys(groupProps.value)

      return pickShownKeys(controlledKeys, storedKeys)
    }

    case 'multiple': {
      const controlledKeys = readControlledMultipleKeys(groupProps.value)

      return pickShownKeys(controlledKeys, storedKeys)
    }
  }
}

function pickNextSingleKeys(
  selectedKeys: readonly string[],
  pressedChoice: string,
): readonly string[] {
  const isAlreadyPressed = selectedKeys.includes(pressedChoice)

  if (isAlreadyPressed) {
    return []
  }

  return [pressedChoice]
}

function pickNextMultipleKeys(
  selectedKeys: readonly string[],
  pressedChoice: string,
): string[] {
  function keepOtherChoice(choice: string) {
    return choice != pressedChoice
  }

  const isAlreadyPressed = selectedKeys.includes(pressedChoice)

  if (isAlreadyPressed) {
    return selectedKeys.filter(keepOtherChoice)
  }

  return [...selectedKeys, pressedChoice]
}

function pickNextKeys(
  kind: ToggleGroupKind,
  selectedKeys: readonly string[],
  pressedChoice: string,
): readonly string[] {
  switch (kind) {
    case 'single':
      return pickNextSingleKeys(selectedKeys, pressedChoice)

    case 'multiple':
      return pickNextMultipleKeys(selectedKeys, pressedChoice)
  }
}

function readSingleSelected(nextKeys: readonly string[]): string {
  const firstKey = nextKeys[0]

  return firstKey ?? ''
}

function publishSingleKey(
  onValueChange: ((selected: string) => void) | undefined,
  nextKeys: readonly string[],
) {
  const isMissingChange = onValueChange == null

  if (isMissingChange) {
    return
  }

  const selected = readSingleSelected(nextKeys)

  onValueChange(selected)
}

function publishMultipleKeys(
  onValueChange: ((selected: string[]) => void) | undefined,
  nextKeys: readonly string[],
) {
  const isMissingChange = onValueChange == null

  if (isMissingChange) {
    return
  }

  const selectedKeys = [...nextKeys]

  onValueChange(selectedKeys)
}

function publishKeys(
  groupProps: ToggleGroupProps,
  nextKeys: readonly string[],
): void {
  switch (groupProps.type) {
    case 'single':
      publishSingleKey(groupProps.onValueChange, nextKeys)
      return

    case 'multiple':
      publishMultipleKeys(groupProps.onValueChange, nextKeys)
      return
  }
}

function pickGroupDirection(
  orientation: ToggleGroupOrientation,
  looks: Looks,
): Looks['row'] | Looks['column'] {
  switch (orientation) {
    case 'horizontal':
      return looks.row

    case 'vertical':
      return looks.column
  }
}

function pickGapLook(spacing: number, isJoined: boolean, looks: Looks) {
  const isGapJoined = isJoined

  if (isGapJoined) {
    return looks.joined
  }

  const separatedLook = StyleSheet.create({
    plate: {
      gap: spacing,
    },
  })

  return separatedLook.plate
}

function pickLeadingLook(
  orientation: ToggleGroupOrientation,
  looks: Looks,
): StyleProp<ViewStyle> {
  switch (orientation) {
    case 'horizontal':
      return [looks.square, looks.leadingRowCorners, looks.stretched]

    case 'vertical':
      return [looks.square, looks.leadingColumnCorners, looks.stretched]
  }
}

function pickTrailingLook(
  orientation: ToggleGroupOrientation,
  looks: Looks,
): StyleProp<ViewStyle> {
  switch (orientation) {
    case 'horizontal':
      return [looks.square, looks.trailingRowCorners, looks.stretched]

    case 'vertical':
      return [looks.square, looks.trailingColumnCorners, looks.stretched]
  }
}

// Joined outline items share an edge, so the inner border would draw twice.
function pickCollapsedEdgeLook(
  { orientation, variant }: PlacedToggle,
  looks: Looks,
): ViewStyle | null {
  if (variant != 'outline') {
    return null
  }

  switch (orientation) {
    case 'horizontal':
      return looks.collapseStart

    case 'vertical':
      return looks.collapseTop
  }
}

function pickJoinedLook(
  toggle: PlacedToggle,
  looks: Looks,
): StyleProp<ViewStyle> | null {
  const collapsedEdgeLook = pickCollapsedEdgeLook(toggle, looks)

  switch (toggle.place) {
    case 'separate':
      return null

    case 'solo':
      return null

    case 'leading':
      return pickLeadingLook(toggle.orientation, looks)

    case 'middle':
      return [looks.square, looks.stretched, collapsedEdgeLook]

    case 'trailing':
      return [pickTrailingLook(toggle.orientation, looks), collapsedEdgeLook]
  }
}

function pickPlace(
  index: number,
  childCount: number,
  isJoined: boolean,
): TogglePlace {
  const isSeparate = isJoined == false

  if (isSeparate) {
    return 'separate'
  }

  const isSolo = childCount == 1

  if (isSolo) {
    return 'solo'
  }

  const isLeading = index == 0

  if (isLeading) {
    return 'leading'
  }

  const lastIndex = childCount - 1
  const isTrailing = index == lastIndex

  if (isTrailing) {
    return 'trailing'
  }

  return 'middle'
}

function readChildKey(child: ReactElement, index: number): string {
  const isKeyMissing = child.key == null

  if (isKeyMissing) {
    return `choice-${index}`
  }

  return String(child.key)
}

function pickChoiceVariant(
  groupVariant: ToggleVariant,
  choiceVariant: ToggleVariant | undefined,
): ToggleVariant {
  const isChoiceVariantMissing = choiceVariant == null

  if (isChoiceVariantMissing) {
    return groupVariant
  }

  return choiceVariant
}

function pickChoiceSize(
  groupSize: ToggleSize,
  choiceSize: ToggleSize | undefined,
): ToggleSize {
  const isChoiceSizeMissing = choiceSize == null

  if (isChoiceSizeMissing) {
    return groupSize
  }

  return choiceSize
}

function readIsChoiceDisabled(
  isGroupDisabled: boolean,
  isChoiceDisabled: boolean,
): boolean {
  const isBlockedByGroup = isGroupDisabled

  if (isBlockedByGroup) {
    return true
  }

  return isChoiceDisabled
}

function readCallerLook(
  callerStyle: StyleProp<ViewStyle> | undefined,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isCallerMissing = callerStyle == null

  if (isCallerMissing) {
    return looks.plain
  }

  return callerStyle
}

function readChoiceLook(
  joinedLook: StyleProp<ViewStyle> | null,
  callerStyle: StyleProp<ViewStyle> | undefined,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isJoinedMissing = joinedLook == null

  if (isJoinedMissing) {
    return readCallerLook(callerStyle, looks)
  }

  const isCallerMissing = callerStyle == null

  if (isCallerMissing) {
    return joinedLook
  }

  return [joinedLook, callerStyle]
}

function useToggleGroupShare(): ToggleGroupShare {
  const share = useContext(sharedToggleGroup)

  const isShareMissing = share == null

  if (isShareMissing) {
    throw new Error('ToggleGroupItem must sit inside ToggleGroup')
  }

  return share
}

const sharedToggleGroup = createContext<ToggleGroupShare | null>(null)
const sharedTogglePlace = createContext<TogglePlace>('separate')

prepareLooks(describeLooks)
