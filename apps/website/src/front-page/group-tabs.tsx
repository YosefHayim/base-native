import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMarkerPose } from 'touchmade/moving-marker'
import {
  type MarkerGoal,
  readMarkerBox,
  readRestingGoal,
} from 'touchmade/moving-marker-shape'

import { componentGroups } from '@/docs/catalogue/component-groups'
import { GroupSign } from '@/docs/header-menu/group-sign'

const TAB_HEIGHT = 44

interface GroupTabsProps {
  groupId: string
  onChoose: (groupId: string) => void
}

interface TabPlace {
  left: number
  width: number
  rowWidth: number
}

// The groups in a row. A dark drop of liquid lies under the chosen one.
export function GroupTabs({ groupId, onChoose }: GroupTabsProps) {
  const [place, setPlace] = useState<TabPlace | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)

  useLayoutEffect(
    function measureChosenTab() {
      const shownRow = row.current

      if (shownRow == null) {
        return
      }

      function measure() {
        const tab = shownRow?.querySelector<HTMLElement>(
          `button[data-group="${groupId}"]`,
        )

        if (shownRow != null && tab != null) {
          setPlace({
            left: tab.offsetLeft,
            width: tab.offsetWidth,
            rowWidth: shownRow.offsetWidth,
          })
        }
      }

      measure()

      // The words get wider when their font arrives.
      const observer = new ResizeObserver(measure)
      observer.observe(shownRow)

      return function stopMeasuring() {
        observer.disconnect()
      }
    },
    [groupId],
  )

  useEffect(
    function bringChosenTabIntoView() {
      const shownScroller = scroller.current
      const tab = shownScroller?.querySelector(
        `button[data-group="${groupId}"]`,
      )

      if (shownScroller == null || tab == null) {
        return
      }

      const tabEdges = tab.getBoundingClientRect()
      const edges = shownScroller.getBoundingClientRect()
      const tabMiddle = tabEdges.left + tabEdges.width / 2
      const middle = edges.left + edges.width / 2

      // Only the row moves, never the page.
      shownScroller.scrollBy({ left: tabMiddle - middle, behavior: 'smooth' })
    },
    [groupId],
  )

  useEffect(function fadeTheEndsWithMore() {
    const shownScroller = scroller.current

    if (shownScroller == null) {
      return
    }

    function noteMore() {
      if (shownScroller == null) {
        return
      }

      const travelled = Math.abs(shownScroller.scrollLeft)
      const farthest = shownScroller.scrollWidth - shownScroller.clientWidth

      shownScroller.setAttribute('data-before', String(travelled > 2))
      shownScroller.setAttribute('data-after', String(travelled < farthest - 2))
    }

    noteMore()

    const observer = new ResizeObserver(noteMore)
    observer.observe(shownScroller)
    shownScroller.addEventListener('scroll', noteMore, { passive: true })

    return function stopNoting() {
      observer.disconnect()
      shownScroller.removeEventListener('scroll', noteMore)
    }
  }, [])

  return (
    <div id="front-wall-tabs" ref={scroller}>
      <div className="front-tab-row" ref={row}>
        {componentGroups.map(function showGroup({ id, title, components }) {
          return (
            <button
              aria-pressed={id == groupId}
              className="front-tab"
              data-group={id}
              key={id}
              onClick={function chooseThisGroup() {
                onChoose(id)
              }}
              type="button"
            >
              <GroupSign groupId={id} size={18} />
              <span>{title}</span>
              <b>{components.length}</b>
            </button>
          )
        })}

        {place != null && <LiquidMarker place={place} />}
      </div>
    </div>
  )
}

interface LiquidMarkerProps {
  place: TabPlace
}

// A second row in light on dark, seen only through the shape of the marker, so
// words turn light just where the liquid is.
function LiquidMarker({ place }: LiquidMarkerProps) {
  const goal: MarkerGoal = readRestingGoal(place, false)
  const pose = useMarkerPose(goal, 'lively')
  const box = readMarkerBox({ pose, thickness: TAB_HEIGHT, strength: 'lively' })

  const top = (TAB_HEIGHT - box.height) / 2
  const right = place.rowWidth - box.left - box.width
  const clipPath = `inset(${top}px ${right}px ${top}px ${box.left}px round 99px)`

  return (
    <div aria-hidden className="front-tab-marker" style={{ clipPath }}>
      {componentGroups.map(function showGroup({ id, title, components }) {
        return (
          <span className="front-tab" key={id}>
            <GroupSign groupId={id} size={18} />
            <span>{title}</span>
            <b>{components.length}</b>
          </span>
        )
      })}
    </div>
  )
}
