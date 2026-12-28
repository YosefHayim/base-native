import { Link } from 'expo-router'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { docsColors } from '@/docs/docs-colors'
import { usePageTheme } from '@/docs/use-page-theme'

import type { SignName } from '../list/signs'
import { LoadingControls } from './loading-controls'
import { readNextName } from './loading-room'
import {
  type LoadingRoomMessage,
  loadingWays,
  type RoomListensMessage,
  writeRoomAddress,
} from './loading-ways'
import type { LoadingSpeed } from './slow-pages'

const FIRST_COMPONENT = 'switch'
const FIRST_SPEED = 'slow'

// Every room is a whole page of its own, drawn smaller.
const ROOM_WIDTH = 760
const ROOM_HEIGHT = 1040

export function LoadingComparison() {
  const row = useRef<HTMLDivElement>(null)
  const themeMode = usePageTheme()
  const [name, setName] = useState<SignName>(FIRST_COMPONENT)
  const [speed, setSpeed] = useState<LoadingSpeed>(FIRST_SPEED)

  // A room that is there also follows light and dark.
  useEffect(
    function handThemeOver() {
      for (const room of listRooms(row.current)) {
        const page = room.document.documentElement

        page.setAttribute('data-theme', themeMode)
        page.style.colorScheme = themeMode
      }
    },
    [themeMode],
  )

  const catchRoomUp = useEffectEvent(function catchRoomUp(
    event: MessageEvent<RoomListensMessage>,
  ) {
    const isFromRoom =
      event.origin == window.location.origin &&
      event.data.kind == 'room-listens'

    if (isFromRoom == false) {
      return
    }

    const hasMissedNothing =
      event.data.name == name && event.data.speed == speed

    if (hasMissedNothing) {
      return
    }

    const message: LoadingRoomMessage = { kind: 'load-page', name, speed }

    event.source?.postMessage(message, {
      targetOrigin: window.location.origin,
    })
  })

  useEffect(function listenToRooms() {
    window.addEventListener('message', catchRoomUp)

    return function stopListening() {
      window.removeEventListener('message', catchRoomUp)
    }
  }, [])

  function askAllRooms(nextName: SignName, nextSpeed: LoadingSpeed) {
    const message: LoadingRoomMessage = {
      kind: 'load-page',
      name: nextName,
      speed: nextSpeed,
    }

    for (const room of listRooms(row.current)) {
      room.postMessage(message, window.location.origin)
    }

    setName(nextName)
    setSpeed(nextSpeed)
  }

  return (
    <ScrollView contentContainerStyle={looks.page} style={looks.scroller}>
      <style>{comparisonRules}</style>

      <View style={looks.heading}>
        <Text aria-level={1} role="heading" style={looks.title}>
          Three ways a page can load
        </Text>
        <LoadingControls
          speed={speed}
          onAgain={function loadAgain() {
            askAllRooms(name, speed)
          }}
          onNext={function openNext() {
            askAllRooms(readNextName(name), speed)
          }}
          onSpeedChange={function changeSpeed(nextSpeed) {
            askAllRooms(name, nextSpeed)
          }}
        />
      </View>

      <div id="loading-ways" ref={row}>
        {loadingWays.map(function showWay({ way, title, line }) {
          return (
            <section key={way}>
              <div className="loading-room">
                <iframe
                  src={writeRoomAddress({
                    way,
                    name: FIRST_COMPONENT,
                    speed: FIRST_SPEED,
                  })}
                  title={title}
                />
              </div>
              <Text aria-level={2} role="heading" style={looks.wayTitle}>
                {title}
              </Text>
              <Text style={looks.wayLine}>{line}</Text>
              <Link href={writeRoomAddress({ way, name, speed })}>
                <Text style={looks.fullSize}>Full size, with the list</Text>
              </Link>
            </section>
          )
        })}
      </div>
    </ScrollView>
  )
}

function listRooms(row: HTMLDivElement | null) {
  const rooms: Window[] = []

  for (const frame of row?.querySelectorAll('iframe') ?? []) {
    if (frame.contentWindow != null) {
      rooms.push(frame.contentWindow)
    }
  }

  return rooms
}

const comparisonRules = [
  '#loading-ways{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:28px 20px}',
  '#loading-ways section{display:flex;flex-direction:column;container-type:inline-size;min-width:0}',
  `.loading-room{position:relative;width:100%;aspect-ratio:${ROOM_WIDTH}/${ROOM_HEIGHT};overflow:hidden;border-radius:20px;box-shadow:0 0 0 1px var(--docs-hairline)}`,
  `.loading-room iframe{position:absolute;top:0;left:0;width:${ROOM_WIDTH}px;height:${ROOM_HEIGHT}px;border:0;transform-origin:0 0;transform:scale(calc(100cqw / ${ROOM_WIDTH}px))}`,
].join('')

const looks = StyleSheet.create({
  scroller: {
    flex: 1,
    backgroundColor: docsColors.page,
  },
  page: {
    gap: 24,
    padding: 24,
  },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  title: {
    color: design.foreground,
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -0.7,
    lineHeight: 32,
  },
  wayTitle: {
    marginTop: 16,
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 24,
  },
  wayLine: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  fullSize: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    color: docsColors.accent,
    fontSize: 14,
    fontWeight: '600',
  },
})
