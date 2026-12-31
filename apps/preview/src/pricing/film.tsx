import { useEffect, useRef, useState } from 'react'

import { LIVE_DEMO_HOST, readFilmAddresses } from './film-address'

export const PHONE_WINDOW = '(max-width: 700px)'

interface FilmProps {
  slug: string
  title: string
  // 'screen' has its own smaller film for a phone, 'phone' is one already.
  shape: 'screen' | 'phone'
  canMove: boolean
  // Its picture is in sight at once, so it doesn't wait to load.
  onFirstScreen?: boolean
  // Without it the film starts again by itself.
  onEnd?: (() => void) | undefined
}

// A muted film of a part at work. It loads and plays only while it is seen.
export function Film({
  slug,
  title,
  shape,
  canMove,
  onFirstScreen,
  onEnd,
}: FilmProps) {
  const [isSeen, setIsSeen] = useState(false)
  const [isNarrow, setIsNarrow] = useState(false)
  const frame = useRef<HTMLDivElement>(null)

  const addresses = readFilmAddresses(slug)
  const hasPhoneFilm = shape == 'screen'

  useEffect(function followWindowWidth() {
    const narrowWindow = window.matchMedia(PHONE_WINDOW)

    function readWidth() {
      setIsNarrow(narrowWindow.matches)
    }

    readWidth()
    narrowWindow.addEventListener('change', readWidth)

    return function stopFollowing() {
      narrowWindow.removeEventListener('change', readWidth)
    }
  }, [])

  useEffect(function followVisibility() {
    const watcher = new IntersectionObserver(
      function readSight([sight]) {
        setIsSeen(sight?.isIntersecting == true)
      },
      { threshold: 0.35 },
    )

    if (frame.current != null) {
      watcher.observe(frame.current)
    }

    return function stopWatching() {
      watcher.disconnect()
    }
  }, [])

  let filmAddress = addresses.film

  if (hasPhoneFilm && isNarrow) {
    filmAddress = addresses.phoneFilm
  }

  let pictureLoading: 'eager' | 'lazy' = 'lazy'

  if (onFirstScreen) {
    pictureLoading = 'eager'
  }

  const isLive = LIVE_DEMO_HOST != ''

  return (
    <div className="film" data-shape={shape} ref={frame}>
      {isLive && isSeen && <iframe src={addresses.liveDemo} title={title} />}
      {isLive == false && (
        <picture>
          {hasPhoneFilm && (
            <source media={PHONE_WINDOW} srcSet={addresses.phonePoster} />
          )}
          <img
            alt={title}
            decoding="async"
            loading={pictureLoading}
            src={addresses.poster}
          />
        </picture>
      )}
      {isLive == false && isSeen && canMove && (
        <video
          autoPlay={true}
          key={filmAddress}
          loop={onEnd == null}
          muted={true}
          playsInline={true}
          src={filmAddress}
          onEnded={onEnd}
        />
      )}
    </div>
  )
}
