import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ShareSheet } from 'touchmade/share-sheet'

import copy from '@/copy/share-sheet.json'
import { giveFace } from '@/docs/example-people'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

// The cake's own colors: a photograph keeps them in light and in dark.
const PAINT = {
  wall: '#c9d6cf',
  light: '#dbe5df',
  table: '#efe7da',
  shadow: '#5b4a32',
  plate: '#fffdf8',
  plateEdge: '#d9d1c3',
  crust: '#c98b3a',
  crustShade: '#a96f2a',
  crumb: '#f3cf74',
  hole: '#dfae4e',
  icing: '#fffaf0',
  icingEdge: '#eee3cc',
  rind: '#f0b52a',
  pith: '#fff6d2',
  flesh: '#f9d64f',
  leaf: '#5d7a54',
}

const LEMON_SLICES = [
  { x: 92, y: 66, turn: 10 },
  { x: 113, y: 61, turn: 35 },
  { x: 134, y: 64, turn: 60 },
]

const SEGMENT_TURNS = [0, 45, 90, 135]

const CRUMB_HOLES = [
  { x: 142, y: 92, size: 1.4 },
  { x: 151, y: 102, size: 1 },
  { x: 158, y: 90, size: 1.2 },
  { x: 166, y: 106, size: 1.5 },
  { x: 171, y: 95, size: 0.9 },
  { x: 147, y: 112, size: 1.1 },
]

export function ShareSheetShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  const [sentNames, setSentNames] = useState<string[]>([])

  function openSheet() {
    setIsOpen(true)
  }

  // Stands for the app's own request, which takes a moment.
  function sendTo(name: string) {
    return new Promise<void>(function waitForServer(finish) {
      setTimeout(function arrive() {
        setSentNames(function addName(names) {
          return [...names, name]
        })
        finish()
      }, 700)
    })
  }

  const names = [copy.noa, copy.omar, copy.maya, copy.dad, copy.lior]
  const allNames = [...names, copy.priya, copy.tom]

  const people = allNames.map(function toPerson(name) {
    function send() {
      return sendTo(name)
    }

    return giveFace({ id: name, name, onPress: send })
  })

  return (
    <ShowcaseSheet>
      <View
        accessibilityLabel={copy.cakePicture}
        role="img"
        style={looks.photo}
      >
        <CakePicture />
      </View>

      <View style={looks.words}>
        <Text style={looks.title}>{copy.recipe}</Text>
        <Text style={looks.quiet}>{copy.recipeAbout}</Text>
      </View>

      <View style={looks.sharing}>
        {/* Together, so the closed sheet leaves no gap under the button. */}
        <View>
          <Button entrance="none" label={copy.open} onPress={openSheet} />

          <ShareSheet
            actions={[
              { id: 'save', label: copy.save, icon: 'bookmark' },
              { id: 'list', label: copy.shoppingList, icon: 'cart' },
              { id: 'print', label: copy.print, icon: 'print' },
            ]}
            description={copy.recipeAbout}
            onOpenChange={setIsOpen}
            open={isOpen}
            people={people}
            picture={<CakePicture />}
            targets={[
              { id: 'messages', label: copy.messages, icon: 'chat' },
              { id: 'mail', label: copy.mail, icon: 'mail' },
              { id: 'notes', label: copy.notes, icon: 'file-text' },
            ]}
            title={copy.recipe}
            url={copy.address}
          />
        </View>

        {sentNames.length > 0 && (
          <Text style={[looks.quiet, looks.sent]}>
            {`${copy.sentTo} ${sentNames.join(', ')}`}
          </Text>
        )}
      </View>
    </ShowcaseSheet>
  )
}

// A cake with one piece taken out, seen a little from above.
function CakePicture() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 240 135"
      width="100%"
    >
      <Rect fill={PAINT.wall} height={135} width={240} />
      <Path d="M20 0 H86 L40 92 H-26 Z" fill={PAINT.light} />
      <Path d="M100 0 H122 L76 92 H54 Z" fill={PAINT.light} />
      <Rect fill={PAINT.table} height={43} width={240} y={92} />

      <Lemon />

      <Ellipse
        cx={124}
        cy={119}
        fill={PAINT.shadow}
        opacity={0.16}
        rx={90}
        ry={13}
      />
      <Ellipse cx={120} cy={116} fill={PAINT.plateEdge} rx={86} ry={16} />
      <Ellipse cx={120} cy={114} fill={PAINT.plate} rx={86} ry={16} />
      <Ellipse
        cx={122}
        cy={113}
        fill={PAINT.shadow}
        opacity={0.14}
        rx={68}
        ry={12}
      />

      <CutSide />

      <Path
        d="M58 66 V106 A62 15 0 0 0 136 120.5 V80.5 A62 15 0 0 1 58 66 Z"
        fill={PAINT.crust}
      />
      <Path
        d="M58 66 V106 A62 15 0 0 0 84 118 V78 A62 15 0 0 1 58 66 Z"
        fill={PAINT.crustShade}
        opacity={0.45}
      />

      <Path
        d="M57 65 C57 76 60 82 64 81 C68 80 68 74 72 77 C76 80 74 92 80 92 C86 92 84 81 90 81 C96 81 94 88 99 88 C104 88 103 83 108 84 C114 85 111 99 117 99 C123 99 121 86 127 86 C131 86 132 91 136 90 V78 H57 Z"
        fill={PAINT.icingEdge}
      />
      <Path d="M120 65 L136 79.5 A63 15 0 1 1 179 70 Z" fill={PAINT.icing} />

      {LEMON_SLICES.map(function drawSlice(slice) {
        return (
          <G
            key={slice.x}
            transform={`translate(${slice.x} ${slice.y}) scale(1 0.42)`}
          >
            <Circle cy={3} fill={PAINT.shadow} opacity={0.18} r={14} />
            <Circle fill={PAINT.rind} r={14} />
            <Circle fill={PAINT.pith} r={12.4} />
            <Circle fill={PAINT.flesh} r={10.8} />
            {SEGMENT_TURNS.map(function drawLine(turn) {
              return (
                <Path
                  d="M-11 0 H11"
                  key={turn}
                  stroke={PAINT.pith}
                  strokeWidth={1.6}
                  transform={`rotate(${turn + slice.turn})`}
                />
              )
            })}
          </G>
        )
      })}

      <Path
        d="M112 57 C104 48 106 41 114 38 C119 45 119 52 112 57 Z"
        fill={PAINT.leaf}
      />
      <Path
        d="M113 57 C115 47 122 43 130 45 C129 53 122 58 113 57 Z"
        fill={PAINT.leaf}
        opacity={0.8}
      />
    </Svg>
  )
}

// What shows where the piece was taken: the soft yellow inside.
function CutSide() {
  return (
    <G>
      <Path
        d="M178 71 A62 15 0 0 0 182 66 V106 A62 15 0 0 1 178 111 Z"
        fill={PAINT.crust}
      />
      <Path d="M120 66 L178 71 V111 L120 106 Z" fill={PAINT.crumb} />
      <Path d="M120 102 L178 107 V111 L120 106 Z" fill={PAINT.crust} />
      <Path d="M120 65 L179 70 V75 L120 70 Z" fill={PAINT.icing} />
      <Path d="M120 86 L178 91 V93 L120 88 Z" fill={PAINT.icing} />
      {CRUMB_HOLES.map(function drawHole(hole) {
        return (
          <Circle
            cx={hole.x}
            cy={hole.y}
            fill={PAINT.hole}
            key={hole.x}
            r={hole.size}
          />
        )
      })}
    </G>
  )
}

function Lemon() {
  return (
    <G>
      <Ellipse
        cx={214}
        cy={106}
        fill={PAINT.shadow}
        opacity={0.16}
        rx={18}
        ry={4}
      />
      <Path
        d="M194 95 C196 86 206 81 215 83 C222 84 226 88 229 90 C233 91 233 97 229 98 C225 104 218 108 210 107 C201 106 195 101 194 95 Z"
        fill={PAINT.flesh}
      />
      <Path
        d="M194 95 C195 101 201 106 210 107 C218 108 225 104 229 98 C221 102 205 103 194 95 Z"
        fill={PAINT.rind}
        opacity={0.6}
      />
    </G>
  )
}

const looks = StyleSheet.create({
  photo: {
    height: 164,
    overflow: 'hidden',
    borderRadius: design.radiusLarge,
  },
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  sharing: {
    gap: 12,
  },
  sent: {
    textAlign: 'center',
  },
})
