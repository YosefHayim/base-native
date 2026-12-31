import { useState } from 'react'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import words from '@/copy/pricing.json'

import { Film } from './film'
import { pickPlace } from './pick-place'

const copy = words.shelf
const STAGE_ID = 'pricing-shelf-stage'

const businessParts = copy.groups.flatMap(function listParts(group) {
  return group.parts
})

// The names on each side of the screen, so all of them are in sight at once.
const SIDES = [
  { id: 'before', groupIds: ['run', 'ai'] },
  { id: 'after', groupIds: ['plan', 'account'] },
]

interface ShelfProps {
  canMove: boolean
  isPaused: boolean
  // Then every film is a still picture, so there is nothing to pause.
  wantsLessMotion: boolean
  onPauseToggle: () => void
}

// Every business component by name, around the one screen that plays them.
export function Shelf({
  canMove,
  isPaused,
  wantsLessMotion,
  onPauseToggle,
}: ShelfProps) {
  const firstPart = pickPlace(businessParts, 0)
  const [shownSlug, setShownSlug] = useState(firstPart.slug)
  const [isChosen, setIsChosen] = useState(false)

  const shownPlace = businessParts.findIndex(function isShown(part) {
    return part.slug == shownSlug
  })
  const shownPart = pickPlace(businessParts, shownPlace)

  function handleChoose(slug: string) {
    setShownSlug(slug)
    setIsChosen(true)
  }

  // Until somebody chooses, the screen goes through them all by itself.
  function handleFilmEnd() {
    const nextPlace = (shownPlace + 1) % businessParts.length
    const nextPart = pickPlace(businessParts, nextPlace)

    setShownSlug(nextPart.slug)
  }

  let pauseLabel = copy.pause
  let pauseIcon: 'pause' | 'play' = 'pause'

  if (isPaused) {
    pauseLabel = copy.play
    pauseIcon = 'play'
  }

  let onFilmEnd: (() => void) | undefined

  if (isChosen == false) {
    onFilmEnd = handleFilmEnd
  }

  return (
    <section aria-labelledby="pricing-shelf-title" id="pricing-shelf">
      <header>
        <h2 id="pricing-shelf-title">{copy.title}</h2>
        <p>{copy.line}</p>
      </header>

      <div id="pricing-shelf-room">
        <figure id={STAGE_ID}>
          <Film
            canMove={canMove}
            key={shownPart.slug}
            onFirstScreen={true}
            shape="screen"
            slug={shownPart.slug}
            title={`${shownPart.name}: ${shownPart.line}`}
            onEnd={onFilmEnd}
          />
          <figcaption>
            <p>
              <b>{shownPart.name}</b>
              <span>{shownPart.line}</span>
            </p>
            {wantsLessMotion == false && (
              <button
                aria-label={pauseLabel}
                type="button"
                onClick={onPauseToggle}
              >
                <Icon
                  color={design.foreground}
                  height={18}
                  name={pauseIcon}
                  width={18}
                />
              </button>
            )}
          </figcaption>
        </figure>

        {SIDES.map(function showSide(side) {
          const groups = copy.groups.filter(function isOnSide(group) {
            return side.groupIds.includes(group.id)
          })

          return (
            <div className="shelf-side" data-side={side.id} key={side.id}>
              {groups.map(function showGroup(group) {
                return (
                  <div key={group.id}>
                    <h3>{group.title}</h3>
                    <ul>
                      {group.parts.map(function showName({ slug, name }) {
                        return (
                          <li key={slug}>
                            <button
                              aria-controls={STAGE_ID}
                              aria-pressed={slug == shownSlug}
                              type="button"
                              onClick={function choosePart() {
                                handleChoose(slug)
                              }}
                            >
                              {name}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </section>
  )
}
