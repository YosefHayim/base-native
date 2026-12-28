import { type CSSProperties, useEffect, useRef } from 'react'
import { useDirection } from 'touchmade/direction'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import { ThemeScope } from '@/docs/theme-scope'

import { effectClock } from './clock'
import { drawEffect } from './draw-effect'
import type { EffectPictureProps } from './effect-picture'
import {
  calmDown,
  type EffectMoment,
  HALFWAY_TO_DARK,
  type LeftOutMovement,
  readEffectMoment,
} from './loop'
import { ReadingScreen } from './reading-screen'
import { READING_SCREEN } from './reading-screen-size'

export function EffectPicture({ spread, startTime }: EffectPictureProps) {
  const isMotionReduced = useReducedMotion()
  const direction = useDirection()
  const pictureRef = useRef<HTMLDivElement>(null)
  const lightRef = useRef<HTMLDivElement>(null)
  const darkRef = useRef<HTMLDivElement>(null)
  const leftOut = useRef<LeftOutMovement>({ newTheme: null })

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
      let shownMoment: EffectMoment | null = null

      function drawMoment(moment: EffectMoment) {
        drawEffect({ pages, spread, moment, isRightToLeft })
        shownMoment = moment
      }

      if (isMotionReduced) {
        drawMoment(HALFWAY_TO_DARK)

        return
      }

      function drawBox(clockMilliseconds: number, isPagePlaying: boolean) {
        const moment = calmDown(
          readEffectMoment(clockMilliseconds, startTime),
          leftOut.current,
          isPagePlaying,
        )
        const isResting =
          shownMoment?.newTheme == moment.newTheme &&
          shownMoment.progress == moment.progress

        if (isResting == false) {
          drawMoment(moment)
        }
      }

      const observer = new IntersectionObserver(
        function moveOnlyWhileSeen(places) {
          if (places.at(-1)?.isIntersecting) {
            effectClock.follow(drawBox)
          } else {
            effectClock.leave(drawBox)
          }
        },
        // A box takes up the clock just before it is seen, so it doesn't change
        // in front of the reader for that.
        { scrollMargin: '80px' },
      )

      observer.observe(picture)

      return function stopEffect() {
        observer.disconnect()
        effectClock.leave(drawBox)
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
