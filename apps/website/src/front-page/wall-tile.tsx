import {
  type ComponentType,
  createElement,
  lazy,
  memo,
  type RefObject,
  Suspense,
  useEffect,
  useRef,
} from 'react'

import { sampleLoaders } from '@/docs/catalogue/card-picture-loaders'
import {
  type CatalogueHref,
  componentGroups,
} from '@/docs/catalogue/component-groups'
import { HoverLink } from '@/docs/shell/hover-link'

import { showcaseLoaders } from './wall-loaders'

// The wall is a grid of low rows, and a tile takes as many as it needs.
const ROW_STEP = 24
const MOST_ROWS = 27
const FIRST_ROWS = 13
const NAME_AND_EDGES = 76

// Their showcases open over the whole page as soon as they are drawn.
const OPEN_BY_THEMSELVES: readonly string[] = ['/components/hint']

// Besides the screens, a part whose showcase is a whole phone with a switch.
const PHONE_SHOWCASES: readonly string[] = ['/components/language-picker']

// A part with one of these in its name is dragged sideways by a finger.
const DRAGGED_PARTS = [
  'slider',
  'carousel',
  'swipe',
  'confirm',
  'wheel',
  'dial',
  'knob',
  'sortable',
  'scratch',
  'signature',
  'deck',
  'crop',
  'draw',
  'joystick',
  'ruler',
]

// A lazy part costs nothing until it is drawn, so all of them are named here.
const wallParts = new Map<CatalogueHref, ComponentType>(
  componentGroups.flatMap(function listParts({ components }) {
    return components.map(function namePart({ href }) {
      const Part = lazy(async function loadPart() {
        let loadShowcase = showcaseLoaders[href] ?? sampleLoaders[href]

        // Such a showcase is made for a whole page. The wall shows the picture.
        if (OPEN_BY_THEMSELVES.includes(href) || isPhonePicture(href)) {
          loadShowcase = sampleLoaders[href]
        }

        return { default: await loadShowcase() }
      })

      return [href, Part] as const
    })
  }),
)

function isPhonePicture(href: CatalogueHref) {
  return href.endsWith('-screen') || PHONE_SHOWCASES.includes(href)
}

interface WallTileProps {
  href: CatalogueHref
  name: string
  // The wall holds every part twice, so that its end runs into its start.
  copy: number
  // Drawn when either copy is close, and as tall in both, so the step from one
  // copy to the other cannot be seen.
  isDrawn: boolean
  rows: number | undefined
  onClose: (copy: number, href: CatalogueHref, isClose: boolean) => void
  onRows: (href: CatalogueHref, rows: number) => void
  wall: RefObject<HTMLDivElement | null>
}

// One component of the wall: live while it is close, an empty room of the same
// size when it is not.
export const WallTile = memo(function WallTile({
  href,
  name,
  copy,
  isDrawn,
  rows = FIRST_ROWS,
  onClose,
  onRows,
  wall,
}: WallTileProps) {
  const tile = useRef<HTMLDivElement>(null)
  const part = useRef<HTMLDivElement>(null)
  const isScreenPicture = isPhonePicture(href)

  useEffect(
    function followTile() {
      if (tile.current == null) {
        return
      }

      const observer = new IntersectionObserver(
        function noticeDistance(entries) {
          onClose(copy, href, entries.at(-1)?.isIntersecting == true)
        },
        { root: wall.current, rootMargin: '0px 400px' },
      )

      observer.observe(tile.current)

      return function stopFollowing() {
        observer.disconnect()
      }
    },
    [wall, copy, href, onClose],
  )

  useEffect(
    function takeTheRoomItNeeds() {
      const shownPart = part.current

      if (shownPart == null || isDrawn == false) {
        return
      }

      const observer = new ResizeObserver(function measure(entries) {
        // A screen's card picture is made to be looked at. On the wall it is
        // pressed.
        if (isScreenPicture) {
          for (const stillPart of shownPart.querySelectorAll('[inert]')) {
            stillPart.removeAttribute('inert')
          }
        }

        const height = entries.at(-1)?.contentRect.height ?? 0

        // Nothing is drawn yet.
        if (height < ROW_STEP) {
          return
        }

        const neededRows = Math.ceil((height + NAME_AND_EDGES) / ROW_STEP)
        onRows(href, Math.min(neededRows, MOST_ROWS))
      })

      observer.observe(shownPart)

      return function stopMeasuring() {
        observer.disconnect()
      }
    },
    [isDrawn, isScreenPicture, href, onRows],
  )

  const Part = wallParts.get(href)
  const isDragged = DRAGGED_PARTS.some(function isInName(word) {
    return href.includes(word)
  })

  return (
    <div
      className="front-tile"
      data-dragged={isDragged}
      data-screen-picture={isScreenPicture}
      ref={tile}
      style={{ gridRowEnd: `span ${rows}` }}
    >
      <div className="front-tile-room">
        {isDrawn && Part != null && (
          <div ref={part}>
            <Suspense fallback={null}>{createElement(Part)}</Suspense>
          </div>
        )}
      </div>

      <HoverLink hoveredStyle={null} href={href} style={null}>
        <span className="front-tile-name">{name}</span>
      </HoverLink>
    </div>
  )
})
