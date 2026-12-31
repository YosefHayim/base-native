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

// How far below or above the screen a film starts to load.
const NEAR_MARGIN = '300px 0px'

// A muted film of a part at work. Its picture loads when the reader comes near,
// and the film plays only while it is seen.
export function Film({
  slug,
  title,
  shape,
  canMove,
  onFirstScreen,
  onEnd,
}: FilmProps) {
  const [isSeen, setIsSeen] = useState(false)
  const [isNear, setIsNear] = useState(false)
  const [isPageLoaded, setIsPageLoaded] = useState(false)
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

  useEffect(function waitForThePage() {
    function markLoaded() {
      setIsPageLoaded(true)
    }

    if (document.readyState == 'complete') {
      markLoaded()
    }

    window.addEventListener('load', markLoaded)

    return function stopWaiting() {
      window.removeEventListener('load', markLoaded)
    }
  }, [])

  useEffect(function followNearness() {
    const watcher = new IntersectionObserver(
      function readNearness([sight]) {
        if (sight?.isIntersecting) {
          setIsNear(true)
        }
      },
      {
        root: document.getElementById('docs-scroller'),
        rootMargin: NEAR_MARGIN,
      },
    )

    if (frame.current != null) {
      watcher.observe(frame.current)
    }

    return function stopWatching() {
      watcher.disconnect()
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

  const showsPicture = onFirstScreen == true || isNear

  let pictureUrgency: 'high' | 'auto' = 'auto'

  if (onFirstScreen) {
    pictureUrgency = 'high'
  }

  const isLive = LIVE_DEMO_HOST != ''

  return (
    <div className="film" data-shape={shape} ref={frame}>
      {isLive && isSeen && <iframe src={addresses.liveDemo} title={title} />}
      {isLive == false && showsPicture && (
        <picture>
          {hasPhoneFilm && (
            <source media={PHONE_WINDOW} srcSet={addresses.phonePoster} />
          )}
          <img
            alt={title}
            decoding="async"
            fetchPriority={pictureUrgency}
            src={addresses.poster}
          />
        </picture>
      )}
      {isLive == false && isSeen && isPageLoaded && canMove && (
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
