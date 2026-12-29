import { type CSSProperties, useEffect, useRef } from 'react'
import { useDirection } from 'touchmade/direction'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import { ThemeScope } from '@/docs/theme/theme-scope'

import { effectClock } from './clock'
import { drawEffect } from './draw-effect'
import type { EffectPictureProps } from './effect-picture'
import { type EffectMoment, HALFWAY_TO_DARK, readEffectMoment } from './loop'
import { ReadingScreen } from './reading-screen'
import { READING_SCREEN } from './reading-screen-size'
import { createSmallBox } from './small-box'

export function EffectPicture({ spread, startTime }: EffectPictureProps) {
  const isMotionReduced = useReducedMotion()
  const direction = useDirection()
  const pictureRef = useRef<HTMLDivElement>(null)
  const lightRef = useRef<HTMLDivElement>(null)
  const darkRef = useRef<HTMLDivElement>(null)

  useEffect(
    function playEffect() {
      const picture = pictureRef.current
      const light = lightRef.current
      const dark = darkRef.current

      if (picture == null || light == null || dark == null) {
        return
      }

      const pages = { light, dark }
      const isRightToLeft = direction == 'rtl'

      function drawMoment(moment: EffectMoment) {
        drawEffect({ pages, spread, moment, isRightToLeft })
      }

      if (isMotionReduced) {
        drawMoment(HALFWAY_TO_DARK)

        return
      }

      const box = createSmallBox({
        readMoment(clockMilliseconds) {
          return readEffectMoment(clockMilliseconds, startTime)
        },
        show: drawMoment,
      })

      const observer = new IntersectionObserver(
        function moveOnlyWhileSeen(places) {
          if (places.at(-1)?.isIntersecting) {
            effectClock.follow(box.drawAt)
          } else {
            effectClock.leave(box.drawAt)
            box.rest()
          }
        },
        // A box takes up the clock just before it is seen, so it doesn't change
        // in front of the reader for that.
        { scrollMargin: '80px' },
      )

      observer.observe(picture)

      return function stopEffect() {
        observer.disconnect()
        effectClock.leave(box.drawAt)
      }
    },
    [direction, isMotionReduced, spread, startTime],
  )

  return (
    <div aria-hidden ref={pictureRef} style={looks.picture}>
      <div style={looks.screen}>
        <div ref={lightRef} style={looks.firstPage}>
          <ThemeScope themeMode="light">
            <ReadingScreen themeMode="light" />
          </ThemeScope>
        </div>
        <div ref={darkRef} style={looks.hiddenPage}>
          <ThemeScope themeMode="dark">
            <ReadingScreen themeMode="dark" />
          </ThemeScope>
        </div>
      </div>
    </div>
  )
}

// The width of the box divided by the width of the screen. Not every browser can
// divide two lengths yet, but all of them know the angle between them.
const SCALE_TO_BOX = `scale(tan(atan2(100cqw, ${READING_SCREEN.width}px)))`

const looks = {
  picture: {
    containerType: 'inline-size',
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    contain: 'strict',
    pointerEvents: 'none',
  },
  screen: {
    ...READING_SCREEN,
    position: 'absolute',
    top: 0,
    left: 0,
    transform: SCALE_TO_BOX,
    transformOrigin: '0 0',
  },
  firstPage: {
    ...READING_SCREEN,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  hiddenPage: {
    ...READING_SCREEN,
    position: 'absolute',
    top: 0,
    left: 0,
    visibility: 'hidden',
  },
} satisfies Record<string, CSSProperties>
