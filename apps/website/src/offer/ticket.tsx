import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useDirection } from 'touchmade/direction'
import {
  bendPoint,
  listBend,
  listOutline,
  NOTCH_RADIUS,
  type PaperPlace,
  placeOnScreen,
  readShadeEnd,
  readTear,
  readTurnDegrees,
  type Tear,
  turnPoint,
  writeHoles,
  writePath,
} from 'touchmade/parts/tear-ticket-paper'

import { type TearStage, useTear } from './use-tear'

interface TicketProps {
  children: ReactNode
  stub: ReactNode
  stage: TearStage
  canTear: boolean
  onTornByHand: () => void
}

interface BoxSize {
  width: number
  height: number
}

interface PaperProps {
  place: PaperPlace
  tear: Tear
  isStub: boolean
}

const CORNER = 28
const ROOM = 4
const SHADE_GROWTH = 5

// One sheet with a dotted line. The offer stays with the visitor, the stub with
// the email is torn off and handed in. The paper is the kit's own Tear ticket.
export function Ticket({
  children,
  stub,
  stage,
  canTear,
  onTornByHand,
}: TicketProps) {
  const isRightToLeft = useDirection() == 'rtl'
  const mainElement = useRef<HTMLDivElement>(null)
  const stubElement = useRef<HTMLDivElement>(null)
  const mainBox = useBoxSize(mainElement)
  const stubBox = useBoxSize(stubElement)
  const { progress, isLoose, isHeld, takeStub, pullStub, letGo } = useTear({
    stage,
    canTear,
    onTornByHand,
  })

  const tear = readTear({ progress, length: Math.max(stubBox.width, 1) })
  const mainPlace = describePlace(mainBox, true, isRightToLeft)
  const stubPlace = describePlace(stubBox, false, isRightToLeft)
  const isMeasured = mainBox.width > 0 && stubBox.width > 0
  const stubTurn = describeStubTurn(stubPlace, tear)
  const stubHeight = { '--stub-height': `${stubBox.height}px` } as CSSProperties

  return (
    <div className="offer-ticket" data-loose={isLoose} style={stubHeight}>
      <div className="offer-shadow offer-main-shadow" />

      <div className="offer-fold">
        <div
          className="offer-stub"
          data-held={isHeld}
          inert={stage == 'loose'}
          ref={stubElement}
          onPointerCancel={letGo}
          onPointerDown={takeStub}
          onPointerMove={pullStub}
          onPointerUp={letGo}
        >
          <div className="offer-shadow offer-stub-shadow" style={stubTurn} />
          {isMeasured && <Paper isStub place={stubPlace} tear={tear} />}
          <div className="offer-stub-content" style={stubTurn}>
            {stub}
          </div>
          <div className="offer-fold-shade" />
        </div>
      </div>

      <div className="offer-main" ref={mainElement}>
        {isMeasured && <Paper isStub={false} place={mainPlace} tear={tear} />}
        {children}
      </div>
    </div>
  )
}

function Paper({ place, tear, isStub }: PaperProps) {
  // A paint address breaks on the colons that useId puts in.
  const shadeId = `offer-ticket-shade-${useId().replaceAll(':', '')}`
  let outline = listOutline({
    width: place.width,
    length: place.length,
    corner: CORNER,
    tornTo: tear.tornTo,
    keepsFibres: isStub,
  })

  if (isStub) {
    outline = outline.map(function bend(point) {
      return bendPoint(point, tear)
    })
  }

  const edge = writePath(outline, place)
  const shadeStart = placeOnScreen({ across: 0, along: place.length }, place)
  const shadeEnd = placeOnScreen(readShadeEnd(place, tear), place)
  const isAttached = tear.tornTo < place.length
  const joint = [
    { across: -0.5, along: tear.tornTo + 2 },
    { across: -0.5, along: Math.max(place.length - NOTCH_RADIUS, tear.tornTo) },
  ]
  const width = place.length + ROOM * 2
  const height = place.width + ROOM * 2

  return (
    <svg
      aria-hidden="true"
      className="offer-paper"
      height={height}
      viewBox={`${-ROOM} ${-ROOM} ${width} ${height}`}
      width={width}
    >
      <path className="offer-paper-face" d={edge} />

      {isStub == false && isAttached && (
        <>
          {/* Closes the thin gap that the bend leaves below the dots. */}
          <path className="offer-joint" d={writePath(joint, place)} />
          <path className="offer-holes" d={writeHoles(place, tear.tornTo)} />
        </>
      )}

      {isStub && isAttached && (
        <>
          <defs>
            <linearGradient
              gradientUnits="userSpaceOnUse"
              id={shadeId}
              x1={shadeStart.x}
              x2={shadeEnd.x}
              y1={shadeStart.y}
              y2={shadeEnd.y}
            >
              <stop offset="0" stopOpacity="0.4" />
              <stop offset="1" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={writePath(listBend(place, tear), place)}
            fill={`url(#${shadeId})`}
            fillOpacity={Math.min(tear.radians * SHADE_GROWTH, 1)}
          />
        </>
      )}
    </svg>
  )
}

function describePlace(
  box: BoxSize,
  areDotsAtTheEnd: boolean,
  isTornFromTheEnd: boolean,
): PaperPlace {
  return {
    width: Math.max(box.height, 1),
    length: Math.max(box.width, 1),
    isSideBySide: false,
    areDotsAtTheEnd,
    isTornFromTheEnd,
  }
}

// What is written on the stub stays flat and turns with its middle.
function describeStubTurn(place: PaperPlace, tear: Tear): CSSProperties {
  const middle = { across: place.width / 2, along: place.length / 2 }
  const from = placeOnScreen(middle, place)
  const to = placeOnScreen(turnPoint(middle, tear), place)
  const degrees = readTurnDegrees(tear.radians, place)

  return {
    transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) rotate(${degrees}deg)`,
  }
}

function useBoxSize(element: RefObject<HTMLElement | null>): BoxSize {
  const [boxSize, setBoxSize] = useState<BoxSize>({ width: 0, height: 0 })

  useLayoutEffect(
    function followSize() {
      const measuredElement = element.current

      if (measuredElement == null) {
        return
      }

      function measure() {
        if (measuredElement != null) {
          setBoxSize({
            width: measuredElement.offsetWidth,
            height: measuredElement.offsetHeight,
          })
        }
      }

      const observer = new ResizeObserver(measure)

      measure()
      observer.observe(measuredElement)

      return function stopMeasuring() {
        observer.disconnect()
      }
    },
    [element],
  )

  return boxSize
}
