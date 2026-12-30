import {
  type ComponentType,
  createElement,
  lazy,
  type RefObject,
  Suspense,
  useEffect,
  useRef,
  useState,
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

// A lazy part costs nothing until it is drawn, so all of them are named here.
const wallParts = new Map<CatalogueHref, ComponentType>(
  componentGroups.flatMap(function listParts({ components }) {
    return components.map(function namePart({ href }) {
      const Part = lazy(async function loadPart() {
        let loadShowcase = showcaseLoaders[href] ?? sampleLoaders[href]

        if (OPEN_BY_THEMSELVES.includes(href)) {
          loadShowcase = sampleLoaders[href]
        }

        return { default: await loadShowcase() }
      })

      return [href, Part] as const
    })
  }),
)

interface WallTileProps {
  href: CatalogueHref
  name: string
  wall: RefObject<HTMLDivElement | null>
}

// One component of the wall: live while it is close, an empty room of the same
// size when it is not.
export function WallTile({ href, name, wall }: WallTileProps) {
  const tile = useRef<HTMLDivElement>(null)
  const part = useRef<HTMLDivElement>(null)
  const [isClose, setIsClose] = useState(false)
  const [rows, setRows] = useState(FIRST_ROWS)
  const isScreenPicture =
    showcaseLoaders[href] == null && href.endsWith('-screen')

  useEffect(
    function followTile() {
      if (tile.current == null) {
        return
      }

      const observer = new IntersectionObserver(
        function noticeDistance(entries) {
          setIsClose(entries.at(-1)?.isIntersecting == true)
        },
        { root: wall.current, rootMargin: '0px 400px' },
      )

      observer.observe(tile.current)

      return function stopFollowing() {
        observer.disconnect()
      }
    },
    [wall],
  )

  useEffect(
    function takeTheRoomItNeeds() {
      const shownPart = part.current

      if (shownPart == null || isClose == false) {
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
        setRows(Math.min(neededRows, MOST_ROWS))
      })

      observer.observe(shownPart)

      return function stopMeasuring() {
        observer.disconnect()
      }
    },
    [isClose, isScreenPicture],
  )

  const Part = wallParts.get(href)

  return (
    <div
      className="next-tile"
      data-screen-picture={isScreenPicture}
      ref={tile}
      style={{ gridRowEnd: `span ${rows}` }}
    >
      <div className="next-tile-room">
        {isClose && Part != null && (
          <div ref={part}>
            <Suspense fallback={null}>{createElement(Part)}</Suspense>
          </div>
        )}
      </div>

      <HoverLink hoveredStyle={null} href={href} style={null}>
        <span className="next-tile-name">{name}</span>
      </HoverLink>
    </div>
  )
}
