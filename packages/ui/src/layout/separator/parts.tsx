// How a separator works, and the list behind its name. How they look is in
// separator.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useStyles } from '../../design/touchmade'
import { CheckMark } from '../../icons/check-mark'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { describePanelLooks } from '../../overlays/panel-looks'
import { PanelRow } from '../../overlays/panel-row'
import { Text } from '../../words-and-labels/text/text'

export type SeparatorOrientation = 'horizontal' | 'vertical'

export interface SeparatorProps {
  orientation?: SeparatorOrientation
  decorative?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface JumpPlace {
  id: string
  label: string
  // At the end of the line, such as how much follows until the next one.
  detail?: string
}

export interface JumpSeparatorProps {
  // Every part of the list, in order.
  places: readonly JumpPlace[]
  // The part that starts under this line.
  value: string
  onValueChange: (id: string) => void
  style?: StyleProp<ViewStyle>
}

interface JumpLineProps extends JumpSeparatorProps {
  children: ReactNode
}

interface JumpNameProps {
  style: StyleProp<ViewStyle>
  // Is the name under a finger, or is its list open?
  children: (label: string, isHeld: boolean) => ReactNode
}

interface JumpDetailProps {
  style: StyleProp<TextStyle>
}

interface JumpPlacesProps {
  leastWidth: number
  mostWidth: number
  rowStyle: StyleProp<ViewStyle>
  nameStyle: StyleProp<TextStyle>
  detailStyle: StyleProp<TextStyle>
}

interface PlaceRowProps extends JumpPlacesProps {
  place: JumpPlace
  isHere: boolean
  onPress: () => void
}

interface JumpState {
  places: readonly JumpPlace[]
  thisPlace: JumpPlace
  isOpen: boolean
  nameRef: RefObject<ViewInstance | null>
  open: () => void
  close: () => void
  choose: (id: string) => void
}

const SharedJump = createContext<JumpState | null>(null)

export function SeparatorLine({
  decorative = true,
  style,
  entrance,
}: SeparatorProps) {
  if (decorative) {
    return (
      <Entrance preset={entrance} style={style}>
        <View accessibilityRole="none" accessible={false} />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View accessibilityRole="none" />
    </Entrance>
  )
}

export function JumpLine({
  places,
  value,
  onValueChange,
  style,
  children,
}: JumpLineProps) {
  const nameRef = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)
  const chosenId = useRef<string | null>(null)

  const tellChoice = useEffectEvent(function tellChoice() {
    if (chosenId.current != null) {
      onValueChange(chosenId.current)
      chosenId.current = null
    }
  })

  // The closed panel gives the focus back to this line first. A browser would
  // otherwise stop the list on its way.
  useEffect(
    function jumpOnceClosed() {
      if (isOpen == false) {
        tellChoice()
      }
    },
    [isOpen],
  )

  const thisPlace = places.find(function startsHere(place) {
    return place.id == value
  })

  function open() {
    setIsOpen(true)
  }

  function close() {
    setIsOpen(false)
  }

  function choose(id: string) {
    close()
    chosenId.current = id
  }

  if (thisPlace == null) {
    return null
  }

  return (
    <SharedJump
      value={{ places, thisPlace, isOpen, nameRef, open, close, choose }}
    >
      <View style={style}>{children}</View>
    </SharedJump>
  )
}

// The name of this part. A press opens the list of all of them.
export function JumpName({ style, children }: JumpNameProps) {
  const { nameRef, isOpen, thisPlace, open } = useJump()

  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      onPress={open}
      ref={nameRef}
      style={style}
    >
      {function showName({ pressed }) {
        return children(thisPlace.label, pressed || isOpen)
      }}
    </Pressable>
  )
}

export function JumpDetail({ style }: JumpDetailProps) {
  const { thisPlace } = useJump()

  if (thisPlace.detail == null) {
    return null
  }

  return <Text style={style}>{thisPlace.detail}</Text>
}

export function JumpPlaces(looks: JumpPlacesProps) {
  const jump = useJump()
  const { rows } = useStyles(describePanelLooks)

  return (
    <FloatingPanel
      anchorRef={jump.nameRef}
      canShrink
      isOpen={jump.isOpen}
      keys="menu"
      label={jump.thisPlace.label}
      leastWidth={looks.leastWidth}
      mostWidth={looks.mostWidth}
      onClose={jump.close}
      role="listbox"
      scrolls
      style={rows}
    >
      {jump.places.map(function showPlace(place) {
        return (
          <PlaceRow
            {...looks}
            isHere={place.id == jump.thisPlace.id}
            key={place.id}
            onPress={function jumpThere() {
              jump.choose(place.id)
            }}
            place={place}
          />
        )
      })}
    </FloatingPanel>
  )
}

function PlaceRow({
  place,
  isHere,
  onPress,
  rowStyle,
  nameStyle,
  detailStyle,
}: PlaceRowProps) {
  const panel = useStyles(describePanelLooks)

  return (
    <PanelRow
      isChosen={isHere}
      onPress={onPress}
      role="option"
      style={rowStyle}
    >
      <View style={panel.markSlot}>{isHere && <CheckMark />}</View>
      <Text style={[panel.words, isHere && panel.wordsChosen, nameStyle]}>
        {place.label}
      </Text>
      {place.detail != null && <Text style={detailStyle}>{place.detail}</Text>}
    </PanelRow>
  )
}

function useJump(): JumpState {
  const jump = useContext(SharedJump)

  if (jump == null) {
    throw new Error('The parts of a JumpSeparator need to sit inside its line')
  }

  return jump
}
