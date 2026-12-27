import { createElement, useEffect, useRef, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Spinner } from 'touchmade/spinner'

import en from '../../en.json'
import { writeDevicePageAddress } from '../device-page'
import type { DevicePieceProps, DeviceWindowProps } from './device-window'
import { adoptValue, packValues, unpackValues } from './sent-values'
import { ShownPiece } from './shown-piece'
import { ScreenGroundContext, type StageState } from './stage-state'

interface SentState extends Omit<StageState, 'changedValues'> {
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

// A window of its own, so the component meets the real width of a phone or a
// tablet, and what opens stays on that screen.
export function DeviceWindow({
  title,
  playground,
  stageState,
}: DeviceWindowProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [isShown, setIsShown] = useState(false)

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
        ...stageState,
        sentValues: packValues(playground, stageState.changedValues),
        onChange: changeFromDevice,
      }
      deviceWindow.touchmadeShown = function showDevice() {
        setIsShown(true)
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
    <View aria-busy={isShown == false} style={looks.device}>
      {isShown == false && (
        <View role="status" style={looks.wait}>
          <Spinner entrance="none" size="lg" />
          <Text style={looks.waitWords}>{en.stageLoading}</Text>
        </View>
      )}

      {createElement('iframe', {
        id: 'device-window',
        ref: frame,
        src: writeDevicePageAddress(),
        style: {
          width: '100%',
          height: '100%',
          border: 0,
          opacity: isShown ? 1 : 0,
        },
        title,
      })}
    </View>
  )
}

// What the window above loads: only the component, on the ground of an app.
export function DevicePiece({ showcase, playground }: DevicePieceProps) {
  const [sentState, setSentState] = useState(readSentState)
  const themeMode = sentState?.themeMode

  useEffect(function followStage() {
    function readAgain() {
      setSentState(readSentState())
    }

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
  const isScreen = playground?.isScreen == true

  const piece = (
    <ShownPiece
      isInDevice={true}
      playground={playground}
      showcase={showcase}
      stageState={{
        ...stageState,
        changedValues: unpackValues(playground, sentValues),
      }}
    />
  )

  if (isScreen) {
    return (
      <ScreenGroundContext value={windowGround}>
        <View style={looks.ground}>{piece}</View>
      </ScreenGroundContext>
    )
  }

  return (
    <ScrollView contentContainerStyle={looks.app} style={looks.ground}>
      {piece}
    </ScrollView>
  )
}

const windowGround = { kind: 'window' } as const

function readSentState() {
  return window.touchmadeStageState
}

const looks = StyleSheet.create({
  device: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: design.background,
  },
  wait: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  waitWords: {
    color: design.mutedForeground,
    fontSize: 15,
  },
  ground: {
    flex: 1,
    backgroundColor: design.background,
  },
  app: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
})
