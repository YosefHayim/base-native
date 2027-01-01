import { type RefObject, useCallback, useEffect, useState } from 'react'

import type {
  CatalogueHref,
  ComponentGroup,
} from '@/docs/catalogue/component-groups'

import { WallTile } from './wall-tile'

const COPIES = [0, 1]

interface EndlessWallProps {
  components: ComponentGroup['components']
  wall: RefObject<HTMLDivElement | null>
}

// The parts of a group stand on the wall twice. When the second copy reaches
// the place of the first, the wall steps back by one copy: the same picture.
export function EndlessWall({ components, wall }: EndlessWallProps) {
  const [closeTiles, setCloseTiles] = useState<ReadonlySet<string>>(new Set())
  const [rowsOfParts, setRowsOfParts] = useState<Record<string, number>>({})

  const noteCloseness = useCallback(function noteCloseness(
    copy: number,
    href: CatalogueHref,
    isClose: boolean,
  ) {
    setCloseTiles(function markTile(known) {
      const marked = new Set(known)

      if (isClose) {
        marked.add(`${copy}:${href}`)
      } else {
        marked.delete(`${copy}:${href}`)
      }

      return marked
    })
  }, [])

  const noteRows = useCallback(function noteRows(
    href: CatalogueHref,
    rows: number,
  ) {
    setRowsOfParts(function keepRows(known) {
      if (known[href] == rows) {
        return known
      }

      return { ...known, [href]: rows }
    })
  }, [])

  useEffect(
    function joinTheEnds() {
      const shownWall = wall.current

      if (shownWall == null) {
        return
      }

      function stepBack() {
        if (shownWall != null) {
          stepBackOneCopy(shownWall)
        }
      }

      // While the hand still moves, only the very end needs the step.
      function stepBackAtTheEnd() {
        if (shownWall == null) {
          return
        }

        const farthest = shownWall.scrollWidth - shownWall.clientWidth

        if (Math.abs(shownWall.scrollLeft) >= farthest - 2) {
          stepBackOneCopy(shownWall)
        }
      }

      shownWall.addEventListener('scroll', stepBackAtTheEnd)
      shownWall.addEventListener('scrollend', stepBack)

      return function stopJoining() {
        shownWall.removeEventListener('scroll', stepBackAtTheEnd)
        shownWall.removeEventListener('scrollend', stepBack)
      }
    },
    [wall],
  )

  return (
    <div id="front-wall" ref={wall}>
      {COPIES.map(function showCopy(copy) {
        return (
          <div className="front-wall-copy" key={copy}>
            {components.map(function showPart({ name, href }) {
              const isDrawn =
                closeTiles.has(`0:${href}`) || closeTiles.has(`1:${href}`)

              return (
                <WallTile
                  copy={copy}
                  href={href}
                  isDrawn={isDrawn}
                  key={href}
                  name={name}
                  onClose={noteCloseness}
                  onRows={noteRows}
                  rows={rowsOfParts[href]}
                  wall={wall}
                />
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

// How far the second copy stands from the first.
export function measureCopy(wall: HTMLDivElement) {
  const [first, second] = wall.querySelectorAll<HTMLElement>('.front-wall-copy')

  if (first == null || second == null) {
    return 0
  }

  return Math.abs(second.offsetLeft - first.offsetLeft)
}

export function stepBackOneCopy(wall: HTMLDivElement) {
  const copyWidth = measureCopy(wall)
  const travelled = Math.abs(wall.scrollLeft)

  // Exactly one copy along is where going back begins, so it stays there.
  if (copyWidth > 0 && travelled > copyWidth) {
    // A right to left wall counts its scroll below zero.
    wall.scrollLeft -= copyWidth * Math.sign(wall.scrollLeft)
  }
}
