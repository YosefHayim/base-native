import { useRef, useState } from 'react'
import { Icon } from 'touchmade/icon'

import { componentGroups } from '@/docs/catalogue/component-groups'

import { EndlessWall, measureCopy } from './endless-wall'
import { GroupTabs } from './group-tabs'
import { WallRules } from './wall-rules'
import { WhenInReach } from './when-in-reach'
import words from './words.json'

const WALL_HEIGHT = 662

// Every part of a group, live, on a wall that runs sideways.
export function GroupStage() {
  const [groupId, setGroupId] = useState('actions')
  // The side that the next wall comes in from.
  const [comesFrom, setComesFrom] = useState<'start' | 'end'>('end')
  const wall = useRef<HTMLDivElement>(null)

  const openGroup = componentGroups.find(function isOpen({ id }) {
    return id == groupId
  })

  function chooseGroup(nextId: string) {
    const groupIds = componentGroups.map(function readId({ id }) {
      return id
    })

    setComesFrom('end')

    if (groupIds.indexOf(nextId) < groupIds.indexOf(groupId)) {
      setComesFrom('start')
    }

    setGroupId(nextId)
  }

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
    <section className="front-section" id="front-groups">
      <WallRules />
      <h2>{words.groups.title}</h2>
      <p className="front-line">{words.groups.line}</p>

      <GroupTabs groupId={groupId} onChoose={chooseGroup} />

      <div id="front-wall-frame">
        <div className="front-wall-arrival" data-from={comesFrom} key={groupId}>
          <WhenInReach height={WALL_HEIGHT}>
            {openGroup != null && (
              <EndlessWall components={openGroup.components} wall={wall} />
            )}
          </WhenInReach>
        </div>

        <div id="front-wall-moves">
          <button
            aria-label={words.groups.back}
            onClick={function goBack() {
              moveWall(-1)
            }}
            type="button"
          >
            <Icon height={18} name="chevron-right" width={18} />
          </button>
          <button
            aria-label={words.groups.on}
            onClick={function goOn() {
              moveWall(1)
            }}
            type="button"
          >
            <Icon height={18} name="chevron-right" width={18} />
          </button>
        </div>
      </div>
    </section>
  )
}
