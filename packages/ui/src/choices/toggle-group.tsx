import {
  Children,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { scrollsUpAndDown } from '../device/web-touches'
import {
  type MarkerChoices,
  useMarkerChoices,
} from '../hooks/use-marker-choices'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MarkerPlate, useMarkerPose } from '../motion/moving-marker'
import { isMarkerStill, type MarkerGoal } from '../motion/moving-marker-shape'
import { Toggle, type ToggleFace } from './toggle'
import { SharedToggleFillContext } from './toggle-fill'

type ToggleGroupKind = 'single' | 'multiple'

type ToggleGroupOrientation = 'horizontal' | 'vertical'

type ToggleVariant = 'default' | 'outline'

type ToggleSize = 'md' | 'sm' | 'lg'

type TogglePlace = 'separate' | 'solo' | 'leading' | 'middle' | 'trailing'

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

type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps

interface ToggleGroupItemSettings {
  disabled?: boolean
  size?: ToggleSize
  style?: StyleProp<ViewStyle>
  value: string
  variant?: ToggleVariant
}

type ToggleGroupItemProps = ToggleGroupItemSettings & ToggleFace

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

export function ToggleGroup(groupProps: ToggleGroupProps) {
  const styles = useStyles(createStyles)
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

  const direction = pickGroupDirection(orientation, styles)
  const gapLook = pickGapLook(spacing, isJoined, styles)
  const placedChildren = placeChoices(groupProps.children, isJoined)

  // The other direction puts every choice in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <Entrance preset={entrance}>
      <SharedToggleGroup value={share}>
        <View
          accessibilityLabel={groupProps.label}
          key={String(isRightToLeft)}
          role="group"
          style={[
            direction,
            gapLook,
            canFillTravel && styles.draggable,
            groupProps.style,
          ]}
          {...(canFillTravel && marker.touches)}
        >
          {marker.goal != null && (
            <TravellingFill
              goal={marker.goal}
              isJoined={isJoined}
              onTravel={setIsFillTravelling}
              thickness={marker.thickness}
            />
          )}

          {placedChildren}
        </View>
      </SharedToggleGroup>
    </Entrance>
  )
}

// At rest the chosen toggle draws its own fill. This one only takes over while
// it is pressed, carried or on its way.
function TravellingFill({
  goal,
  isJoined,
  onTravel,
  thickness,
}: TravellingFillProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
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
      style={[styles.fillRoom, isJoined && styles.fillRoomJoined]}
    >
      <MarkerPlate
        pose={pose}
        radius={pickFillRadius({ isJoined, lift: pose.lift.at, design })}
        raised={false}
        style={styles.fill}
        thickness={thickness}
      />
    </View>
  )
}

export function ToggleGroupItem({
  disabled = false,
  size,
  style,
  value: choice,
  variant,
  ...face
}: ToggleGroupItemProps) {
  const styles = useStyles(createStyles)
  const share = useToggleGroupShare()
  const place = useContext(SharedTogglePlace)
  const chosenVariant = pickChoiceVariant(share.variant, variant)
  const chosenSize = pickChoiceSize(share.size, size)

  const isChoiceDisabled = readIsChoiceDisabled(share.isGroupDisabled, disabled)
  const isPressed = share.selectedKeys.includes(choice)
  const joinedLook = pickJoinedLook(
    { orientation: share.orientation, place, variant: chosenVariant },
    styles,
  )
  const choiceLook = readChoiceLook(joinedLook, style, styles)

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
    <Toggle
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
  design: Design
}

// Between joined toggles the fill ends in straight edges. It rounds them as it
// rises and lands with straight edges again.
function pickFillRadius({ isJoined, lift, design }: FillCorners): number {
  if (isJoined) {
    return design.radiusMedium * Math.min(Math.max(lift, 0), 1)
  }

  return design.radiusMedium
}

const JOINED_SPACING = 0

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      gap: 0,
    },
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
    fillRoomJoined: {
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    fill: {
      backgroundColor: design.secondary,
    },
    plain: {},
    square: {
      borderRadius: 0,
    },
    stretched: {
      alignSelf: 'stretch',
    },
    leadingRowCorners: {
      borderBottomStartRadius: design.radiusMedium,
      borderTopStartRadius: design.radiusMedium,
    },
    trailingRowCorners: {
      borderBottomEndRadius: design.radiusMedium,
      borderTopEndRadius: design.radiusMedium,
    },
    leadingColumnCorners: {
      borderTopEndRadius: design.radiusMedium,
      borderTopStartRadius: design.radiusMedium,
    },
    trailingColumnCorners: {
      borderBottomEndRadius: design.radiusMedium,
      borderBottomStartRadius: design.radiusMedium,
    },
    collapseStart: {
      borderStartWidth: 0,
    },
    collapseTop: {
      borderTopWidth: 0,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function readInitialSingleKey(
  defaultValue: string | undefined,
): readonly string[] {
  if (defaultValue == null) {
    return []
  }

  if (defaultValue == '') {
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

function readSingleSelected(nextKeys: readonly string[]): string {
  const firstKey = nextKeys[0]

  return firstKey ?? ''
}

function publishSingleKey(
  onValueChange: ((selected: string) => void) | undefined,
  nextKeys: readonly string[],
) {
  if (onValueChange == null) {
    return
  }

  const selected = readSingleSelected(nextKeys)

  onValueChange(selected)
}

function publishMultipleKeys(
  onValueChange: ((selected: string[]) => void) | undefined,
  nextKeys: readonly string[],
) {
  if (onValueChange == null) {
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
  styles: Styles,
): Styles['row'] | Styles['column'] {
  switch (orientation) {
    case 'horizontal':
      return styles.row

    case 'vertical':
      return styles.column
  }
}

function pickGapLook(spacing: number, isJoined: boolean, styles: Styles) {
  if (isJoined) {
    return styles.joined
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
  styles: Styles,
): StyleProp<ViewStyle> {
  switch (orientation) {
    case 'horizontal':
      return [styles.square, styles.leadingRowCorners, styles.stretched]

    case 'vertical':
      return [styles.square, styles.leadingColumnCorners, styles.stretched]
  }
}

function pickTrailingLook(
  orientation: ToggleGroupOrientation,
  styles: Styles,
): StyleProp<ViewStyle> {
  switch (orientation) {
    case 'horizontal':
      return [styles.square, styles.trailingRowCorners, styles.stretched]

    case 'vertical':
      return [styles.square, styles.trailingColumnCorners, styles.stretched]
  }
}

// Joined outline items share an edge, so the inner border would draw twice.
function pickCollapsedEdgeLook(
  { orientation, variant }: PlacedToggle,
  styles: Styles,
): ViewStyle | null {
  if (variant != 'outline') {
    return null
  }

  switch (orientation) {
    case 'horizontal':
      return styles.collapseStart

    case 'vertical':
      return styles.collapseTop
  }
}

function pickJoinedLook(
  toggle: PlacedToggle,
  styles: Styles,
): StyleProp<ViewStyle> | null {
  const collapsedEdgeLook = pickCollapsedEdgeLook(toggle, styles)

  switch (toggle.place) {
    case 'separate':
      return null

    case 'solo':
      return null

    case 'leading':
      return pickLeadingLook(toggle.orientation, styles)

    case 'middle':
      return [styles.square, styles.stretched, collapsedEdgeLook]

    case 'trailing':
      return [pickTrailingLook(toggle.orientation, styles), collapsedEdgeLook]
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

function pickChoiceVariant(
  groupVariant: ToggleVariant,
  choiceVariant: ToggleVariant | undefined,
): ToggleVariant {
  if (choiceVariant == null) {
    return groupVariant
  }

  return choiceVariant
}

function pickChoiceSize(
  groupSize: ToggleSize,
  choiceSize: ToggleSize | undefined,
): ToggleSize {
  if (choiceSize == null) {
    return groupSize
  }

  return choiceSize
}

function readIsChoiceDisabled(
  isGroupDisabled: boolean,
  isChoiceDisabled: boolean,
): boolean {
  if (isGroupDisabled) {
    return true
  }

  return isChoiceDisabled
}

function readCallerLook(
  callerStyle: StyleProp<ViewStyle> | undefined,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (callerStyle == null) {
    return styles.plain
  }

  return callerStyle
}

function readChoiceLook(
  joinedLook: StyleProp<ViewStyle> | null,
  callerStyle: StyleProp<ViewStyle> | undefined,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (joinedLook == null) {
    return readCallerLook(callerStyle, styles)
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

const SharedToggleGroup = createContext<ToggleGroupShare | null>(null)
const SharedTogglePlace = createContext<TogglePlace>('separate')

prepareStyles(createStyles)
