import { useRef, useState } from 'react'

import { componentGroups } from '@/docs/catalogue/component-groups'

import { EndlessWall, measureCopy } from './endless-wall'
import { WallRules } from './wall-rules'
import { WhenInReach } from './when-in-reach'
import words from './words.json'

const WALL_HEIGHT = 662

// Every part of a group, live, on a wall that runs sideways.
export function GroupStage() {
  const [groupId, setGroupId] = useState('actions')
  const wall = useRef<HTMLDivElement>(null)

  const openGroup = componentGroups.find(function isOpen({ id }) {
    return id == groupId
  })

  function moveWall(direction: number) {
    const shownWall = wall.current

    if (shownWall == null) {
      return
    }

    let forward = 1

    // A right to left page counts its scroll the other way.
    if (getComputedStyle(shownWall).direction == 'rtl') {
      forward = -1
    }

    const step = shownWall.clientWidth * 0.8

    // Going back from the start begins at the same picture one copy further.
    if (direction < 0 && Math.abs(shownWall.scrollLeft) < step) {
      shownWall.scrollLeft += measureCopy(shownWall) * forward
    }

    shownWall.scrollBy({
      left: step * direction * forward,
      behavior: 'smooth',
    })
  }

  return (
    <section className="rows-section" id="next-groups">
      <WallRules />
      <h2>{words.groups.title}</h2>
      <p className="next-line">{words.groups.line}</p>

      <div id="next-wall-tabs">
        {componentGroups.map(function showGroup({ id, title, components }) {
          return (
            <button
              aria-pressed={id == groupId}
              key={id}
              onClick={function openThisGroup() {
                setGroupId(id)
              }}
              type="button"
            >
              <span>{title}</span>
              <b>{components.length}</b>
            </button>
          )
        })}
      </div>

      <WhenInReach height={WALL_HEIGHT} key={groupId}>
        {openGroup != null && (
          <EndlessWall components={openGroup.components} wall={wall} />
        )}
      </WhenInReach>

      <div id="next-wall-moves">
        <button
          aria-label={words.groups.back}
          onClick={function goBack() {
            moveWall(-1)
          }}
          type="button"
        />
        <button
          aria-label={words.groups.on}
          onClick={function goOn() {
            moveWall(1)
          }}
          type="button"
        />
      </div>
    </section>
  )
}
