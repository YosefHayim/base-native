import { type CSSProperties, type RefObject, useEffect, useRef } from 'react'
import type { AppDesign } from 'touchmade/design'
import { useAppDesign } from 'touchmade/design-provider'
import { useDirection } from 'touchmade/direction'
import {
  drawScene,
  placePieces,
  RESTING_PROMISE,
  type ThemeScene,
} from 'touchmade/theme-scene'
import {
  describePiece,
  HIDDEN_PAGE,
  pickBackdrop,
  pickSceneColors,
  writeSceneMarkup,
} from 'touchmade/theme-scene-looks'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import { ThemeScope } from '@/docs/theme-scope'

import { effectClock } from './clock'
import {
  calmDown,
  type EffectMoment,
  HALFWAY_TO_DARK,
  type LeftOutMovement,
  readSceneMoment,
} from './loop'
import { ReadingScreen } from './reading-screen'
import { placeToggle, READING_SCREEN } from './reading-screen-size'
import type { ScenePictureProps } from './scene-picture'

interface SceneDrawing {
  pages: Record<ThemeMode, HTMLElement[]>
  drawing: HTMLElement
  scene: ThemeScene
  moment: EffectMoment
  isRightToLeft: boolean
  appDesign: AppDesign
}

// A figure is about 50 high, so its screen is half as large as the one of the
// effects. The reading app on it is then made half as large too.
const SCENE_SCREEN = {
  width: READING_SCREEN.width / 2,
  height: READING_SCREEN.height / 2,
}

export function ScenePicture({ scene, startTime }: ScenePictureProps) {
  const isMotionReduced = useReducedMotion()
  const direction = useDirection()
  const appDesign = useAppDesign()
  const pictureRef = useRef<HTMLDivElement>(null)
  const lightRef = useRef<HTMLDivElement>(null)
  const darkRef = useRef<HTMLDivElement>(null)
  const drawingRef = useRef<HTMLDivElement>(null)
  const leftOut = useRef<LeftOutMovement>({ newTheme: null })
  const copies = scene.furtherCopies ?? { old: 0, new: 0 }
  const pagesOfEachTheme = Math.max(copies.old, copies.new) + 1

  useEffect(
    function playScene() {
      const picture = pictureRef.current
      const drawing = drawingRef.current

      if (picture == null || drawing == null) {
        return
      }

      const theatre = {
        drawing,
        scene,
        appDesign,
        pages: { light: listPages(lightRef), dark: listPages(darkRef) },
        isRightToLeft: direction == 'rtl',
      }

      if (isMotionReduced) {
        showScene({ ...theatre, moment: HALFWAY_TO_DARK })

        return
      }

      let shownMoment: EffectMoment | null = null

      function drawBox(clockMilliseconds: number, isPagePlaying: boolean) {
        const moment = calmDown(
          readSceneMoment({ clockMilliseconds, startTime, scene }),
          leftOut.current,
          isPagePlaying,
        )
        const isResting =
          shownMoment?.newTheme == moment.newTheme &&
          shownMoment.progress == moment.progress

        if (isResting == false) {
          showScene({ ...theatre, moment })
          shownMoment = moment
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
        { scrollMargin: '80px' },
      )

      observer.observe(picture)

      return function stopScene() {
        observer.disconnect()
        effectClock.leave(drawBox)
      }
    },
    [appDesign, direction, isMotionReduced, scene, startTime],
  )

  return (
    <div aria-hidden ref={pictureRef} style={looks.picture}>
      <div style={looks.screen}>
        <SmallPages count={pagesOfEachTheme} ref={lightRef} themeMode="light" />
        <SmallPages count={pagesOfEachTheme} ref={darkRef} themeMode="dark" />
        <div ref={drawingRef} style={looks.drawing} />
      </div>
    </div>
  )
}

interface SmallPagesProps {
  count: number
  themeMode: ThemeMode
  ref: RefObject<HTMLDivElement | null>
}

function SmallPages({ count, themeMode, ref }: SmallPagesProps) {
  return (
    <div ref={ref} style={looks.pages}>
      {[...Array(count).keys()].map(function showPage(copy) {
        return (
          <div key={copy} style={looks.page}>
            <div style={looks.readingScreen}>
              <ThemeScope themeMode={themeMode}>
                <ReadingScreen hasToggle={false} themeMode={themeMode} />
              </ThemeScope>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function listPages({ current }: RefObject<HTMLDivElement | null>) {
  return [...(current?.querySelectorAll<HTMLElement>(':scope > div') ?? [])]
}

// What the theme toggle does with the whole page, done with small pages.
function showScene({
  pages,
  drawing,
  scene,
  moment,
  isRightToLeft,
  appDesign,
}: SceneDrawing) {
  const { width, height } = SCENE_SCREEN
  const { buttonX, buttonY } = placeToggle(isRightToLeft)
  const isGettingDark = moment.newTheme == 'dark'
  let pagesInScene = { old: pages.dark, new: pages.light }

  if (isGettingDark) {
    pagesInScene = { old: pages.light, new: pages.dark }
  }

  const picture = drawScene(scene, {
    ...SCENE_SCREEN,
    button: { x: buttonX / 2, y: buttonY / 2 },
    isGettingDark,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: moment.progress },
  })

  for (const page of [...pages.light, ...pages.dark]) {
    Object.assign(page.style, HIDDEN_PAGE)
  }

  for (const { piece, copy, place } of placePieces(picture.pieces)) {
    const page = pagesInScene[piece.page][copy]
    const look = describePiece(piece, { width, addressBar: 0, place })

    Object.assign(page?.style ?? {}, look)
  }

  const markup = writeSceneMarkup({
    name: `wall-${scene.name}`,
    picture,
    width,
    height,
    isGettingDark,
    hasBothPages: true,
    colors: {
      light: pickSceneColors(appDesign.light),
      dark: pickSceneColors(appDesign.dark),
    },
  })

  drawing.innerHTML = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">${markup}</svg>`
  drawing.parentElement?.style.setProperty(
    'background',
    pickBackdrop(picture, appDesign) ?? 'none',
  )
}

const WHOLE_SCREEN = {
  ...SCENE_SCREEN,
  position: 'absolute',
  top: 0,
  left: 0,
} as const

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
    ...WHOLE_SCREEN,
    overflow: 'hidden',
    transform: `scale(tan(atan2(100cqw, ${SCENE_SCREEN.width}px)))`,
    transformOrigin: '0 0',
  },
  // Not a layer of its own, so the pages of both themes lie in one order.
  pages: {
    display: 'contents',
  },
  page: {
    ...WHOLE_SCREEN,
    opacity: 0,
  },
  readingScreen: {
    ...WHOLE_SCREEN,
    ...READING_SCREEN,
    transform: 'scale(0.5)',
    transformOrigin: '0 0',
  },
  drawing: {
    ...WHOLE_SCREEN,
    zIndex: 100,
  },
} satisfies Record<string, CSSProperties>
