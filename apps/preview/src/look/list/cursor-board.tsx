import { type PointerEvent, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { docsColors } from '@/docs/docs-colors'

import type { CursorName } from './cursors'

interface CursorTile {
  name: CursorName
  label: string
}

const cursorTiles: CursorTile[] = [
  { name: 'arrow', label: 'Arrow' },
  { name: 'hand', label: 'Press' },
  { name: 'text', label: 'Text' },
  { name: 'open-hand', label: 'Pull me' },
  { name: 'resize-sideways', label: 'Wider' },
  { name: 'resize-up-and-down', label: 'Taller' },
  { name: 'copy', label: 'Copy' },
  { name: 'not-possible', label: 'Locked' },
]

// Places to try every cursor on. Only for this test page.
export function CursorBoard() {
  return (
    <View style={looks.board}>
      {cursorTiles.map(function showTile({ name, label }) {
        if (name == 'open-hand') {
          return <PulledTile key={name} label={label} />
        }

        return (
          <div data-cursor={name} key={name}>
            <View style={looks.tile}>
              <Text style={looks.label}>{label}</Text>
            </View>
          </div>
        )
      })}
    </View>
  )
}

// The open hand closes while it pulls.
function PulledTile({ label }: { label: string }) {
  const [place, setPlace] = useState({ x: 0, y: 0 })

  function takeTile(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function pullTile(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      setPlace({ x: place.x + event.movementX, y: place.y + event.movementY })
    }
  }

  function letGo() {
    setPlace({ x: 0, y: 0 })
  }

  return (
    <div
      data-cursor="open-hand"
      style={{ transform: `translate(${place.x}px, ${place.y}px)` }}
      onPointerCancel={letGo}
      onPointerDown={takeTile}
      onPointerMove={pullTile}
      onPointerUp={letGo}
    >
      <View style={looks.tile}>
        <Text style={looks.label}>{label}</Text>
      </View>
    </div>
  )
}

const looks = StyleSheet.create({
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  tile: {
    width: 92,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
