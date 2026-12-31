// How a toggle group works. How it looks is in toggle-group.tsx.
import {
  Children,
  createContext,
  type ElementType,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { scrollsUpAndDown } from '../../device/web-touches'
import {
  type MarkerChoices,
  useMarkerChoices,
} from '../../hooks/use-marker-choices'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSelectionMotion } from '../../hooks/use-selection-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { MarkerPlate, useMarkerPose } from '../../motion/moving-marker'
import {
  isMarkerStill,
  type MarkerGoal,
} from '../../motion/moving-marker-shape'
import { splitPlace } from '../../motion/style-places'
import { SharedToggleFillContext } from '../toggle/fill'
import type { ToggleFace, ToggleSize, ToggleVariant } from '../toggle/parts'

type ToggleGroupKind = 'single' | 'multiple'

type ToggleGroupOrientation = 'horizontal' | 'vertical'

type TogglePlace = 'separate' | 'solo' | 'leading' | 'middle' | 'trailing'

interface ToggleGroupSharedProps {
  children: ReactNode
  // What a screen reader says for the whole group. Nothing is shown.
  label?: string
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

export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps

interface ToggleGroupItemSettings {
  disabled?: boolean
  size?: ToggleSize
  style?: StyleProp<ViewStyle>
  value: string
  variant?: ToggleVariant
}

export type ToggleGroupItemProps = ToggleGroupItemSettings & ToggleFace

// Every look of the group, as toggle-group.tsx writes them.
interface ToggleGroupLooks {
  row: ViewStyle
  column: ViewStyle
  joined: ViewStyle
  fillRoomJoined: ViewStyle
  fill: ViewStyle
  fillCorner: { borderRadius: number }
  square: ViewStyle
  stretched: ViewStyle
  leadingRowCorners: ViewStyle
  trailingRowCorners: ViewStyle
  leadingColumnCorners: ViewStyle
  trailingColumnCorners: ViewStyle
  collapseStart: ViewStyle
  collapseTop: ViewStyle
}

interface ToggleGroupBoxProps {
  groupProps: ToggleGroupProps
  looks: ToggleGroupLooks
}

type ToggleGroupChoiceProps = ToggleGroupItemProps & {
  looks: ToggleGroupLooks
  // Toggle, as the app has it.
  toggle: ElementType
}

interface PlacedToggle {
  orientation: ToggleGroupOrientation
  place: TogglePlace
  variant: ToggleVariant
}

interface TravellingFillProps {
  goal: MarkerGoal
  isJoined: boolean
  onTravel: (isTravelling: boolean) => void
  thickness: number
  looks: ToggleGroupLooks
}

interface TravelStopProps {
  children: ReactNode
  choice: string
  isDisabled: boolean
  isFillTravelling: boolean
  marker: MarkerChoices
}

interface ToggleGroupShare {
  // Nothing where the fill can't travel, as where several are chosen.
  marker: MarkerChoices | null
  isFillTravelling: boolean
  isGroupDisabled: boolean
  orientation: ToggleGroupOrientation
  pressChoice: (choice: string) => void
  selectedKeys: readonly string[]
  size: ToggleSize
  variant: ToggleVariant
}

const JOINED_SPACING = 0

const SharedToggleGroup = createContext<ToggleGroupShare | null>(null)
const SharedTogglePlace = createContext<TogglePlace>('separate')

export function ToggleGroupBox({ groupProps, looks }: ToggleGroupBoxProps) {
  const entrance = groupProps.entrance

  function readStartingKeys() {
    return readInitialKeys(groupProps)
  }

  const passedKeys = readPassedKeys(groupProps)
  const [selectedKeys, setSelectedKeys] = useOwnValue(
    passedKeys,
    readStartingKeys,
  )
  const isGroupDisabled = groupProps.disabled == true

  const variant = groupProps.variant ?? 'default'
  const size = groupProps.size ?? 'md'
  const orientation = groupProps.orientation ?? 'horizontal'
  const spacing = groupProps.spacing ?? JOINED_SPACING
  const isJoined = spacing == JOINED_SPACING

  function pressChoice(choice: string) {
    const nextKeys = pickNextKeys(groupProps.type, selectedKeys, choice)

    setSelectedKeys(nextKeys)
    publishKeys(groupProps, nextKeys)
  }

  const isRightToLeft = useRightToLeft()
  const selectionMotion = useSelectionMotion()
  // One fill can only travel between choices where one of them is chosen.
  const hasOneChoice = groupProps.type == 'single'
  const canFillTravel =
    hasOneChoice && orientation == 'horizontal' && selectionMotion == 'liquid'
  const [isFillTravelling, setIsFillTravelling] = useState(false)
  const marker = useMarkerChoices({
    value: pickTravellingKey(selectedKeys, canFillTravel),
    onChoose: pressChoice,
  })

  const share: ToggleGroupShare = {
    marker: pickSharedMarker(marker, canFillTravel),
    isFillTravelling: isFillTravelling && marker.goal != null,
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
  const { place, look } = splitPlace(groupProps.style, [
    direction,
    gapLook,
    canFillTravel && styles.draggable,
  ])

  // The other direction puts every choice in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <Entrance preset={entrance} style={place}>
      <SharedToggleGroup value={share}>
        <View
          accessibilityLabel={groupProps.label}
          key={String(isRightToLeft)}
          role="group"
          style={look}
          {...(canFillTravel && marker.touches)}
        >
          {marker.goal != null && (
            <TravellingFill
              goal={marker.goal}
              isJoined={isJoined}
              onTravel={setIsFillTravelling}
              thickness={marker.thickness}
              looks={looks}
            />
          )}

          {placedChildren}
        </View>
      </SharedToggleGroup>
    </Entrance>
  )
}

export function ToggleGroupChoice({
  disabled = false,
  size,
  style,
  value: choice,
  variant,
  looks,
  toggle: ToggleKind,
  ...face
}: ToggleGroupChoiceProps) {
  const share = useToggleGroupShare()
  const place = useContext(SharedTogglePlace)
  const chosenVariant = variant ?? share.variant
  const chosenSize = size ?? share.size

  const isChoiceDisabled = share.isGroupDisabled || disabled
  const isPressed = share.selectedKeys.includes(choice)
  const joinedLook = pickJoinedLook(
    { orientation: share.orientation, place, variant: chosenVariant },
    looks,
  )
  const choiceLook = readChoiceLook(joinedLook, style)

  function handlePressedChange() {
    if (isChoiceDisabled) {
      return
    }

    if (share.marker != null) {
      share.marker.readChoiceEvents(choice).onPress()
      return
    }

    share.pressChoice(choice)
  }

  const toggle = (
    <ToggleKind
      {...face}
      disabled={isChoiceDisabled}
      // The group comes in as one.
      entrance="none"
      pressed={isPressed}
      size={chosenSize}
      style={choiceLook}
      variant={chosenVariant}
      onPressedChange={handlePressedChange}
    />
  )

  if (share.marker == null) {
    return toggle
  }

  return (
    <TravelStop
      choice={choice}
      isDisabled={isChoiceDisabled}
      isFillTravelling={share.isFillTravelling}
      marker={share.marker}
    >
      {toggle}
    </TravelStop>
  )
}

// At rest the chosen toggle draws its own fill. This one only takes over while
// it is pressed, carried or on its way.
function TravellingFill({
  goal,
  isJoined,
  onTravel,
  thickness,
  looks,
}: TravellingFillProps) {
  const pose = useMarkerPose(goal)
  const isTravelling = goal.held || isMarkerStill(pose, goal) == false

  useLayoutEffect(
    function hideFillsOfToggles() {
      onTravel(isTravelling)
    },
    [isTravelling, onTravel],
  )

  if (isTravelling == false) {
    return null
  }

  return (
    <View
      pointerEvents="none"
      style={[styles.fillRoom, isJoined && looks.fillRoomJoined]}
    >
      <MarkerPlate
        pose={pose}
        radius={pickFillRadius({
          isJoined,
          lift: pose.lift.at,
          corner: looks.fillCorner.borderRadius,
        })}
        raised={false}
        style={looks.fill}
        thickness={thickness}
      />
    </View>
  )
}

function TravelStop({
  children,
  choice,
  isDisabled,
  isFillTravelling,
  marker,
}: TravelStopProps) {
  const { onLayout, onStartShouldSetResponderCapture, onPressIn, onPressOut } =
    marker.readChoiceEvents(choice)
  const { rememberDisabled } = marker

  useEffect(function tellWhereItCannotLand() {
    rememberDisabled(choice, isDisabled)
  })

  return (
    <SharedToggleFillContext
      value={{ isTravelling: isFillTravelling, onPressIn, onPressOut }}
    >
      <View
        onLayout={onLayout}
        onStartShouldSetResponderCapture={onStartShouldSetResponderCapture}
      >
        {children}
      </View>
    </SharedToggleFillContext>
  )
}

function placeChoices(children: ReactNode, isJoined: boolean): ReactNode {
  const childList = Children.toArray(children)
  const childCount = childList.length

  function wrapChoice(child: ReactNode, index: number) {
    const place = pickPlace(index, childCount, isJoined)

    if (isValidElement(child) == false) {
      return child
    }

    const childKey = readChildKey(child, index)

    return (
      <SharedTogglePlace key={childKey} value={place}>
        {child}
      </SharedTogglePlace>
    )
  }

  return childList.map(wrapChoice)
}

function pickTravellingKey(
  selectedKeys: readonly string[],
  canFillTravel: boolean,
): string | null {
  if (canFillTravel == false) {
    return null
  }

  return selectedKeys[0] ?? null
}

function pickSharedMarker(
  marker: MarkerChoices,
  canFillTravel: boolean,
): MarkerChoices | null {
  if (canFillTravel) {
    return marker
  }

  return null
}

interface FillCorners {
  isJoined: boolean
  lift: number
  corner: number
}

// Between joined toggles the fill ends in straight edges. It rounds them as it
// rises and lands with straight edges again.
function pickFillRadius({ isJoined, lift, corner }: FillCorners): number {
  if (isJoined) {
    return corner * Math.min(Math.max(lift, 0), 1)
  }

  return corner
}

function readInitialSingleKey(
  defaultValue: string | undefined,
): readonly string[] {
  if (defaultValue == null || defaultValue == '') {
    return []
  }

  return [defaultValue]
}

function readInitialMultipleKeys(
  defaultValue: readonly string[] | undefined,
): readonly string[] {
  if (defaultValue == null) {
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

function readPassedKeys(
  groupProps: ToggleGroupProps,
): readonly string[] | undefined {
  if (groupProps.value == null) {
    return undefined
  }

  switch (groupProps.type) {
    case 'single':
      return readInitialSingleKey(groupProps.value)

    case 'multiple':
      return groupProps.value
  }
}

function pickNextSingleKeys(
  selectedKeys: readonly string[],
  pressedChoice: string,
): readonly string[] {
  if (selectedKeys.includes(pressedChoice)) {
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

  if (selectedKeys.includes(pressedChoice)) {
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

function publishKeys(
  groupProps: ToggleGroupProps,
  nextKeys: readonly string[],
): void {
  switch (groupProps.type) {
    case 'single':
      groupProps.onValueChange?.(nextKeys[0] ?? '')
      return

    case 'multiple':
      groupProps.onValueChange?.([...nextKeys])
      return
  }
}

function pickGroupDirection(
  orientation: ToggleGroupOrientation,
  looks: ToggleGroupLooks,
) {
  switch (orientation) {
    case 'horizontal':
      return looks.row

    case 'vertical':
      return looks.column
  }
}

function pickGapLook(
  spacing: number,
  isJoined: boolean,
  looks: ToggleGroupLooks,
) {
  if (isJoined) {
    return looks.joined
  }

  return { gap: spacing }
}

function pickLeadingLook(
  orientation: ToggleGroupOrientation,
  looks: ToggleGroupLooks,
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
  looks: ToggleGroupLooks,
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
  looks: ToggleGroupLooks,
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
  looks: ToggleGroupLooks,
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
  if (isJoined == false) {
    return 'separate'
  }

  if (childCount == 1) {
    return 'solo'
  }

  if (index == 0) {
    return 'leading'
  }

  const lastIndex = childCount - 1

  if (index == lastIndex) {
    return 'trailing'
  }

  return 'middle'
}

function readChildKey(child: ReactElement, index: number): string {
  if (child.key == null) {
    return `choice-${index}`
  }

  return String(child.key)
}

function readChoiceLook(
  joinedLook: StyleProp<ViewStyle> | null,
  callerStyle: StyleProp<ViewStyle> | undefined,
): StyleProp<ViewStyle> {
  if (joinedLook == null) {
    return callerStyle
  }

  if (callerStyle == null) {
    return joinedLook
  }

  return [joinedLook, callerStyle]
}

function useToggleGroupShare(): ToggleGroupShare {
  const share = useContext(SharedToggleGroup)

  if (share == null) {
    throw new Error('ToggleGroupItem must sit inside ToggleGroup')
  }

  return share
}

const styles = StyleSheet.create({
  draggable: {
    ...scrollsUpAndDown,
    userSelect: 'none',
  },
  fillRoom: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
})
