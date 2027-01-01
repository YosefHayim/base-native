import { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

import {
  DEVICE_WINDOW_NAME,
  writeDevicePageAddress,
} from '@/docs/window/device-page'
import { AppGround } from './app-ground'
import type { DevicePieceProps, DeviceWindowProps } from './device-window'
import { createShownControl } from './first-control'
import { adoptValue, packValues, unpackValues } from './sent-values'
import type { StageState } from './stage-state'

interface SentState extends Omit<StageState, 'changedValues' | 'shownControl'> {
  sentValues: ReturnType<typeof packValues>
}

declare global {
  interface Window {
    // The stage hands its state to the page inside the phone or the tablet.
    touchmadeStageState?: SentState
    // That page tells the stage that the component is there.
    touchmadeShown?: () => void
  }
}

const STAGE_EVENT = 'touchmade-stage'
const DEVICE_READY_EVENT = 'touchmade-device-ready'

// What the screen shows: the component of this page as a picture, then the one
// in the device over it, and then only that one.
type ScreenMoment = 'picture' | 'fading' | 'alive'

// A window of its own, so the component meets the real width of a phone or a
// tablet, and what opens stays on that screen.
export function DeviceWindow({
  title,
  showcase,
  playground,
  stageState,
  isSeen,
}: DeviceWindowProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [moment, setMoment] = useState<ScreenMoment>('picture')
  const [isPageIdle, setIsPageIdle] = useState(false)

  function removePicture() {
    setMoment('alive')
  }

  // The page itself comes first. The windows of its devices load after it, and
  // one that nobody sees doesn't load before it is chosen.
  useEffect(
    function waitForThePage() {
      if (isSeen == false) {
        return
      }

      const task = whenIdle(function openWindow() {
        setIsPageIdle(true)
      })

      return task.cancel
    },
    [isSeen],
  )

  useEffect(function keepDeviceInStep() {
    function changeFromDevice(settingId: string, nextValue: unknown) {
      stageState.onChange(settingId, adoptValue(nextValue))
    }

    function handStateOver() {
      const deviceWindow = frame.current?.contentWindow

      if (deviceWindow == null) {
        return
      }

      deviceWindow.touchmadeStageState = {
        themeMode: stageState.themeMode,
        direction: stageState.direction,
        playCount: stageState.playCount,
        sentValues: packValues(playground, stageState.changedValues),
        onChange: changeFromDevice,
      }
      deviceWindow.touchmadeShown = function showDevice() {
        setMoment(function startFading(currentMoment) {
          if (currentMoment == 'picture') {
            return 'fading'
          }

          return currentMoment
        })
      }
      deviceWindow.dispatchEvent(new Event(STAGE_EVENT))
    }

    handStateOver()
    window.addEventListener(DEVICE_READY_EVENT, handStateOver)

    return function stopListening() {
      window.removeEventListener(DEVICE_READY_EVENT, handStateOver)
    }
  })

  return (
    <View
      aria-busy={moment == 'picture'}
      style={styles.device}
      testID="app-screen"
    >
      {/* It can't be used yet, so nobody loses what they did on it. */}
      {moment != 'alive' && (
        <View aria-hidden inert style={styles.picture}>
          <AppGround
            playground={playground}
            showcase={showcase}
            stageState={stageState}
          />
        </View>
      )}

      {isPageIdle && (
        <iframe
          ref={frame}
          name={DEVICE_WINDOW_NAME}
          src={writeDevicePageAddress()}
          style={{ ...frameLooks, opacity: Number(moment != 'picture') }}
          title={title}
          onTransitionEnd={removePicture}
        />
      )}
    </View>
  )
}

const frameLooks = {
  position: 'relative',
  width: '100%',
  height: '100%',
  border: 0,
  transition: 'opacity .24s',
} as const

const LONGEST_WAIT_FOR_IDLE = 1500

function whenIdle(startTask: () => void) {
  // Safari doesn't have it.
  if (typeof window.requestIdleCallback != 'function') {
    const timer = setTimeout(startTask, LONGEST_WAIT_FOR_IDLE)

    return {
      cancel: function cancel() {
        clearTimeout(timer)
      },
    }
  }

  const task = window.requestIdleCallback(startTask, {
    timeout: LONGEST_WAIT_FOR_IDLE,
  })

  return {
    cancel: function cancel() {
      window.cancelIdleCallback(task)
    },
  }
}

// What the window above loads: only the component, on the ground of an app.
export function DevicePiece({ showcase, playground }: DevicePieceProps) {
  const [sentState, setSentState] = useState(readSentState)
  const [shownControl] = useState(createShownControl)
  const themeMode = sentState?.themeMode

  useEffect(function followStage() {
    function readAgain() {
      setSentState(readSentState())
    }

    // The scrollbars of a browser don't belong on it: see scroll-rules.ts.
    document.documentElement.setAttribute('data-in-device', 'true')
    window.addEventListener(STAGE_EVENT, readAgain)
    window.parent.dispatchEvent(new Event(DEVICE_READY_EVENT))

    return function stopFollowing() {
      window.removeEventListener(STAGE_EVENT, readAgain)
    }
  }, [])

  useEffect(
    function followThemeOfStage() {
      if (themeMode != null) {
        document.documentElement.setAttribute('data-theme', themeMode)
        document.documentElement.style.colorScheme = themeMode
        window.touchmadeShown?.()
      }
    },
    [themeMode],
  )

  if (sentState == null) {
    return null
  }

  const { sentValues, ...stageState } = sentState

  return (
    <AppGround
      playground={playground}
      showcase={showcase}
      stageState={{
        ...stageState,
        shownControl,
        changedValues: unpackValues(playground, sentValues),
      }}
    />
  )
}

function readSentState() {
  return window.touchmadeStageState
}

const styles = StyleSheet.create({
  device: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: design.background,
  },
  picture: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
})
