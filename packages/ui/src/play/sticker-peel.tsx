import { type ReactNode, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { StickerOutline } from './sticker-peel-figure'
import {
  type Frame,
  findEmptiestPlace,
  findLanding,
  findNearestPlace,
  findNextPlace,
  isOverTarget,
  keepWholeInside,
  PLACE_SPOTS,
  type PlacedSticker,
  type Point,
  pickRestingAngle,
  type StickerPlace,
  turnSticker,
} from './sticker-peel-rules'
import {
  LooseSticker,
  type StickerArrival,
  type StickerDrop,
} from './sticker-peel-sticker'
import { englishStickerPeelWords, listPlaceWords } from './sticker-peel-words'

export type { PlacedSticker, StickerPlace } from './sticker-peel-rules'
export type StickerPeelSize = 'sm' | 'md' | 'lg'

export interface Sticker {
  id: string
  label: string
  // Drawn in the middle of the white paper.
  content: ReactNode
  // "square", "circle" or an SVG path in a box of 100 by 100.
  outline?: string
}

interface StickerPeelProps {
  stickers: readonly Sticker[]
  children: ReactNode
  placed?: readonly PlacedSticker[]
  defaultPlaced?: readonly PlacedSticker[]
  onPlacedChange?: (placed: PlacedSticker[]) => void
  max?: number
  // Where a press may put a sticker. A drag goes anywhere.
  freePlaces?: readonly StickerPlace[]
  size?: StickerPeelSize
  disabled?: boolean
  sheetLabel?: string
  hint?: string
  placeLabels?: Partial<Record<StickerPlace, string>>
  placedLabel?: (label: string, place: string) => string
  returnedLabel?: (label: string) => string
  putLabel?: (place: string) => string
  takeOffLabel?: string
  style?: StyleProp<ViewStyle>
}

interface RaisedSticker {
  id: string
  isPlaced: boolean
}

interface StickerMove {
  sticker: PlacedSticker
  // Where its middle was, on the whole control.
  from: Point
  takesFocus: boolean
}

export function StickerPeel({
  stickers,
  children,
  placed,
  defaultPlaced = [],
  onPlacedChange,
  max = stickers.length,
  freePlaces,
  size = 'md',
  disabled = false,
  sheetLabel,
  hint,
  placeLabels,
  placedLabel,
  returnedLabel,
  putLabel,
  takeOffLabel,
  style,
}: StickerPeelProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const side = STICKER_SIDES[size]
  const words = useWords('stickerPeel', englishStickerPeelWords, {
    stickerSheet: sheetLabel,
    howToPlace: hint,
    placeTopLeft: placeLabels?.topLeft,
    placeTop: placeLabels?.top,
    placeTopRight: placeLabels?.topRight,
    placeLeft: placeLabels?.left,
    placeMiddle: placeLabels?.middle,
    placeRight: placeLabels?.right,
    placeBottomLeft: placeLabels?.bottomLeft,
    placeBottom: placeLabels?.bottom,
    placeBottomRight: placeLabels?.bottomRight,
    stickerOnPage: placedLabel,
    stickerBackOnSheet: returnedLabel,
    putOnPage: putLabel,
    putBackOnSheet: takeOffLabel,
  })
  const placeWords = listPlaceWords(words)

  const [storedPlaced, setStoredPlaced] = useState(defaultPlaced)
  const [raised, setRaised] = useState<RaisedSticker>()
  const [arrival, setArrival] = useState<StickerArrival>()
  const [isAimedAtTarget, setIsAimedAtTarget] = useState(false)
  const [spokenNews, setSpokenNews] = useState('')

  const targetFrame = useRef<Frame>(NO_FRAME)
  const sheetFrame = useRef<Frame>(NO_FRAME)
  const slotFrames = useRef(new Map<string, Frame>())

  const shownPlaced = placed ?? storedPlaced
  const isFull = shownPlaced.length >= max

  const waitingStickers = stickers.filter(function isOnSheet(sticker) {
    return findPlaced(sticker.id) == null
  })
  const firstWaiting = waitingStickers[0]

  const putActions = PLACE_SPOTS.map(function toAction({ place }) {
    return { name: place, label: words.putOnPage(placeWords[place]) }
  })

  function findPlaced(id: string) {
    return shownPlaced.find(function hasId(sticker) {
      return sticker.id == id
    })
  }

  function findLabel(id: string) {
    const sticker = stickers.find(function hasId(candidate) {
      return candidate.id == id
    })

    return sticker?.label ?? ''
  }

  function changePlaced(nextPlaced: PlacedSticker[]) {
    setStoredPlaced(nextPlaced)
    onPlacedChange?.(nextPlaced)
  }

  function describePlaced(sticker: PlacedSticker) {
    const { place } = findNearestPlace(sticker)

    return words.stickerOnPage(findLabel(sticker.id), placeWords[place])
  }

  function readSlotCenter(id: string): Point {
    const slot = slotFrames.current.get(id) ?? NO_FRAME

    return {
      x: sheetFrame.current.x + slot.x + slot.width / 2,
      y: sheetFrame.current.y + slot.y + slot.height / 2,
    }
  }

  function readPlacedCenter({ x, y }: Point): Point {
    const target = targetFrame.current

    return { x: target.x + x * target.width, y: target.y + y * target.height }
  }

  function putOnTarget({ sticker, from, takesFocus }: StickerMove) {
    const center = readPlacedCenter(sticker)
    const others = shownPlaced.filter(function isOther({ id }) {
      return id != sticker.id
    })

    setRaised({ id: sticker.id, isPlaced: true })
    setArrival({ id: sticker.id, from: subtract(from, center), takesFocus })
    setSpokenNews(describePlaced(sticker))
    changePlaced([...others, sticker])
  }

  function putInPlace(id: string, share: Point) {
    const wholeShare = keepWholeInside(share, {
      target: targetFrame.current,
      size: side,
    })

    putOnTarget({
      sticker: { id, ...wholeShare, angle: pickAngle(id) },
      from: readSlotCenter(id),
      takesFocus: true,
    })
  }

  function putInEmptiestPlace(id: string) {
    const { x, y } = findEmptiestPlace(shownPlaced, freePlaces)

    putInPlace(id, { x, y })
  }

  function returnToSheet(id: string, { from, takesFocus }: Arrival) {
    const others = shownPlaced.filter(function isOther(sticker) {
      return sticker.id != id
    })

    setRaised({ id, isPlaced: false })
    setArrival({ id, from: subtract(from, readSlotCenter(id)), takesFocus })
    setSpokenNews(words.stickerBackOnSheet(findLabel(id)))
    changePlaced(others)
  }

  function pickAngle(id: string) {
    const order = stickers.findIndex(function hasId(sticker) {
      return sticker.id == id
    })

    return pickRestingAngle(Math.max(order, 0))
  }

  function changeInPlace(sticker: PlacedSticker) {
    const wholeShare = keepWholeInside(sticker, {
      target: targetFrame.current,
      size: side,
    })
    const movedSticker = { ...sticker, ...wholeShare }

    setSpokenNews(describePlaced(movedSticker))
    changePlaced(
      shownPlaced.map(function moveOne(candidate) {
        if (candidate.id == sticker.id) {
          return movedSticker
        }

        return candidate
      }),
    )
  }

  function aim(center: Point) {
    setIsAimedAtTarget(isOverTarget(center, targetFrame.current))
  }

  function drawWaiting({ id, label, content, outline = 'square' }: Sticker) {
    const isLocked = disabled || isFull

    function carry(pull: Point) {
      aim(add(readSlotCenter(id), pull))
    }

    function drop({ pull, angle }: StickerDrop) {
      const center = add(readSlotCenter(id), pull)
      const target = targetFrame.current

      setIsAimedAtTarget(false)

      if (isLocked || isOverTarget(center, target) == false) {
        return undefined
      }

      const landing = findLanding({ center, target, size: side })

      putOnTarget({
        sticker: { id, ...landing, angle },
        from: center,
        takesFocus: false,
      })
      return undefined
    }

    function press() {
      if (isLocked == false) {
        putInEmptiestPlace(id)
      }
    }

    function raise() {
      setRaised({ id, isPlaced: false })
    }

    function handleAction({ nativeEvent }: AccessibilityActionEvent) {
      const spot = findSpot(nativeEvent.actionName)

      if (spot == null || isLocked) {
        press()
        return
      }

      putInPlace(id, spot)
    }

    function handleKey(event: KeyDownEvent) {
      const { key, repeat } = event.nativeEvent

      if ((key != 'Enter' && key != ' ') || repeat) {
        return
      }

      event.preventDefault()
      press()
    }

    return (
      <LooseSticker
        actions={[{ name: 'activate' }, ...putActions]}
        angle={0}
        arrival={findArrival(id, false)}
        carriedAngle={pickAngle(id)}
        cornerUp={firstWaiting?.id == id && isLocked == false}
        hint={words.howToPlace}
        locked={isLocked}
        onAction={handleAction}
        onCarry={carry}
        onDrop={drop}
        onGrab={raise}
        onKeyDown={handleKey}
        onPress={press}
        onScreenReaderPress={press}
        outline={outline}
        size={side}
        spokenLabel={label}
      >
        {content}
      </LooseSticker>
    )
  }

  function drawPlaced(sticker: PlacedSticker) {
    const { id } = sticker
    const stickerDesign = stickers.find(function hasId(candidate) {
      return candidate.id == id
    })

    if (stickerDesign == null) {
      return null
    }

    function carry(pull: Point) {
      aim(add(readPlacedCenter(sticker), pull))
    }

    function drop({ pull, angle }: StickerDrop) {
      const center = add(readPlacedCenter(sticker), pull)
      const target = targetFrame.current

      setIsAimedAtTarget(false)

      if (disabled) {
        return undefined
      }

      if (isOverTarget(center, target) == false) {
        returnToSheet(id, { from: center, takesFocus: false })
        return undefined
      }

      const landing = findLanding({ center, target, size: side })

      putOnTarget({
        sticker: { id, ...landing, angle },
        from: center,
        takesFocus: false,
      })
      return subtract(center, readPlacedCenter(landing))
    }

    function takeOff() {
      if (disabled == false) {
        returnToSheet(id, {
          from: readPlacedCenter(sticker),
          takesFocus: true,
        })
      }
    }

    function raise() {
      setRaised({ id, isPlaced: true })
    }

    function moveOn() {
      const nextSpot = findNextPlace(sticker)

      if (nextSpot == null || disabled) {
        takeOff()
        return
      }

      changeInPlace({ ...sticker, x: nextSpot.x, y: nextSpot.y })
    }

    function handleAction({ nativeEvent }: AccessibilityActionEvent) {
      const spot = findSpot(nativeEvent.actionName)

      if (spot == null || disabled) {
        takeOff()
        return
      }

      changeInPlace({ ...sticker, x: spot.x, y: spot.y })
    }

    function handleKey(event: KeyDownEvent) {
      const { key, shiftKey } = event.nativeEvent

      if (disabled) {
        return
      }

      if (key == 'Escape' || key == 'Delete' || key == 'Backspace') {
        event.preventDefault()
        takeOff()
        return
      }

      const step = ARROW_STEPS.find(function isForKey(candidate) {
        return candidate.key == key
      })

      if (step == null) {
        return
      }

      // The arrow keys would also scroll the page.
      event.preventDefault()

      if (shiftKey) {
        const angle = turnSticker(sticker.angle, step.degrees)

        changeInPlace({ ...sticker, angle })
        return
      }

      changeInPlace({
        ...sticker,
        x: sticker.x + step.x,
        y: sticker.y + step.y,
      })
    }

    const place = {
      left: `${sticker.x * 100}%` as const,
      top: `${sticker.y * 100}%` as const,
      marginLeft: -side / 2,
      marginTop: -side / 2,
    }

    return (
      <View key={id} pointerEvents="box-none" style={[looks.placed, place]}>
        <LooseSticker
          actions={[
            ...putActions,
            { name: TAKE_OFF, label: words.putBackOnSheet },
          ]}
          angle={sticker.angle}
          arrival={findArrival(id, true)}
          carriedAngle={sticker.angle}
          locked={disabled}
          onAction={handleAction}
          onCarry={carry}
          onDrop={drop}
          onGrab={raise}
          onKeyDown={handleKey}
          onPress={doNothing}
          onScreenReaderPress={moveOn}
          outline={stickerDesign.outline ?? 'square'}
          size={side}
          spokenLabel={describePlaced(sticker)}
        >
          {stickerDesign.content}
        </LooseSticker>
      </View>
    )
  }

  // The app may also clear the page itself, and then nothing flies.
  function findArrival(id: string, isPlaced: boolean) {
    if (arrival?.id == id && raised?.isPlaced == isPlaced) {
      return arrival
    }

    return undefined
  }

  function rememberTarget(event: LayoutChangeEvent) {
    targetFrame.current = event.nativeEvent.layout
  }

  function rememberSheet(event: LayoutChangeEvent) {
    sheetFrame.current = event.nativeEvent.layout
  }

  function drawSlot(sticker: Sticker) {
    const { id, outline = 'square' } = sticker
    const isRaised = raised?.id == id && raised.isPlaced == false

    function rememberSlot(event: LayoutChangeEvent) {
      slotFrames.current.set(id, event.nativeEvent.layout)
    }

    return (
      <View
        key={id}
        onLayout={rememberSlot}
        style={[{ width: side, height: side }, isRaised && looks.raised]}
      >
        <View pointerEvents="none" style={looks.outline}>
          <StickerOutline
            fill={design.secondaryPressed}
            outline={outline}
            size={side}
            stroke={design.switchTrack}
          />
        </View>

        {findPlaced(id) == null && drawWaiting(sticker)}
      </View>
    )
  }

  return (
    <View style={[looks.frame, style]}>
      <View
        onLayout={rememberTarget}
        style={[looks.target, raised?.isPlaced && looks.raised]}
      >
        {children}

        <View
          pointerEvents="none"
          style={[looks.aim, isAimedAtTarget && looks.aimed]}
        />

        <View dir="ltr" pointerEvents="box-none" style={looks.layer}>
          {shownPlaced.map(drawPlaced)}
        </View>
      </View>

      <View
        accessibilityLabel={words.stickerSheet}
        onLayout={rememberSheet}
        role="group"
        style={[
          looks.sheet,
          raised?.isPlaced == false && looks.raised,
          disabled && looks.disabled,
        ]}
      >
        {stickers.map(drawSlot)}
      </View>

      <Announcement words={spokenNews} />
    </View>
  )
}

type Arrival = Pick<StickerArrival, 'from' | 'takesFocus'>

const NO_FRAME: Frame = { x: 0, y: 0, width: 1, height: 1 }
const TAKE_OFF = 'takeOff'
const STICKER_SIDES = { sm: 56, md: 72, lg: 100 }

const ARROW_STEPS = [
  { key: 'ArrowLeft', x: -0.04, y: 0, degrees: -4 },
  { key: 'ArrowRight', x: 0.04, y: 0, degrees: 4 },
  { key: 'ArrowUp', x: 0, y: -0.04, degrees: 4 },
  { key: 'ArrowDown', x: 0, y: 0.04, degrees: -4 },
]

function findSpot(actionName: string) {
  return PLACE_SPOTS.find(function hasName({ place }) {
    return place == actionName
  })
}

function add(first: Point, second: Point): Point {
  return { x: first.x + second.x, y: first.y + second.y }
}

function subtract(from: Point, removed: Point): Point {
  return { x: from.x - removed.x, y: from.y - removed.y }
}

function doNothing() {}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 16,
    },
    target: {
      zIndex: 0,
    },
    raised: {
      zIndex: 2,
    },
    layer: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    aim: {
      position: 'absolute',
      top: -5,
      right: -5,
      bottom: -5,
      left: -5,
      borderWidth: 2,
      borderColor: design.primaryInk,
      borderRadius: design.radiusExtraLarge + 5,
      borderCurve: 'continuous',
      opacity: 0,
    },
    aimed: {
      opacity: 0.5,
    },
    placed: {
      position: 'absolute',
    },
    sheet: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      columnGap: 10,
      rowGap: 12,
      paddingHorizontal: 8,
      paddingVertical: 16,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    outline: {
      position: 'absolute',
      top: 0,
      left: 0,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
