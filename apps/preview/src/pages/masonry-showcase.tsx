import { Button, type ButtonVariant } from 'base-native/button'
import { design } from 'base-native/design'
import { Masonry } from 'base-native/masonry'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

import copy from '@/copy/masonry.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type Work = (typeof copy.works)[number]

// The florist's own colors: a photograph keeps them in light and in dark.
const SCHEMES: Record<string, Scheme> = {
  blush: { wall: '#f1dcd5', bloom: '#d9707c', light: '#f6b9bb' },
  sage: { wall: '#cdd5c4', bloom: '#fbf7ee', light: '#e9e2cf' },
  plum: { wall: '#4a2f42', bloom: '#e79a8d', light: '#f7cfc0' },
  butter: { wall: '#f3e6bd', bloom: '#e2673f', light: '#f29a64' },
  sky: { wall: '#c3d3dd', bloom: '#fffaf3', light: '#f3cfd0' },
  clay: { wall: '#c98a6c', bloom: '#f8e3cf', light: '#fff4e6' },
  cream: { wall: '#ebe4d6', bloom: '#8d7bb5', light: '#c4b4dd' },
}

interface Scheme {
  wall: string
  bloom: string
  light: string
}

// Where the heads of a bunch sit, from the back to the front.
const HEADS = [
  { x: 50, y: 30, size: 13 },
  { x: 28, y: 44, size: 12 },
  { x: 73, y: 41, size: 12 },
  { x: 39, y: 57, size: 15 },
  { x: 64, y: 59, size: 14 },
  { x: 18, y: 63, size: 9 },
  { x: 83, y: 61, size: 9 },
  { x: 52, y: 46, size: 11 },
  { x: 51, y: 70, size: 10 },
]

const PETAL_TURNS: Record<string, number[]> = {
  peony: [0, 45, 90, 135, 180, 225, 270, 315],
  daisy: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330],
  rose: [0, 72, 144, 216, 288],
  tulip: [-32, 0, 32],
}

// A vase for bouquets, a low bowl for tables, a tied ribbon for weddings.
const VASE = {
  shape: 'M37 82 H63 C66 92 64 104 58 108 H42 C36 104 34 92 37 82 Z',
  shade: 'M55 82 H63 C66 92 64 104 58 108 H53 C58 101 59 92 55 82 Z',
  color: '#f7f3ec',
}

const VESSELS: Record<string, typeof VASE> = {
  table: {
    shape:
      'M28 88 H72 C71 99 62 103 55 103 L57 108 H43 L45 103 C38 103 29 99 28 88 Z',
    shade:
      'M62 88 H72 C71 99 62 103 55 103 L57 108 H52 L51 102 C58 101 62 96 62 88 Z',
    color: '#efe6d6',
  },
  wedding: {
    shape: 'M42 82 H58 L55 93 L63 108 L55 104 L50 108 L47 96 L40 107 L43 92 Z',
    shade: 'M42 82 H58 L56.5 88 H43 Z',
    color: '#f3e7dc',
  },
}

export function MasonryShowcase() {
  const [kind, setKind] = useState('all')
  const [chosenTitle, setChosenTitle] = useState(copy.showcaseLine)

  const shownWorks = copy.works.filter(function isOfKind(work) {
    return kind == 'all' || work.kind == kind
  })
  const filters = [{ id: 'all', label: copy.all }, ...copy.filters]

  function renderWork(work: Work) {
    function showTitle() {
      setChosenTitle(work.title)
    }

    return (
      <Pressable
        accessibilityLabel={work.title}
        accessibilityRole="button"
        style={looks.work}
        onPress={showTitle}
      >
        <Bunch work={work} />
      </Pressable>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text aria-live="polite" style={looks.line}>
          {chosenTitle}
        </Text>
      </View>

      <View style={looks.filters}>
        {filters.map(function drawFilter(filter) {
          let variant: ButtonVariant = 'ghost'

          if (filter.id == kind) {
            variant = 'secondary'
          }

          function showKind() {
            setKind(filter.id)
          }

          return (
            <Button
              entrance="none"
              key={filter.id}
              label={filter.label}
              size="xs"
              variant={variant}
              onPress={showKind}
            />
          )
        })}
      </View>

      <Masonry
        columns={2}
        defaultWidth={290}
        gap={8}
        items={shownWorks}
        label={copy.listLabel}
        renderItem={renderWork}
        scrollHeight={380}
        style={looks.board}
      />
    </ShowcaseSheet>
  )
}

export function Bunch({ work }: { work: Work }) {
  const scheme = SCHEMES[work.scheme]
  const turns = PETAL_TURNS[work.flower]

  if (scheme == null || turns == null) {
    return null
  }

  const viewHeight = 100 / work.ratio
  const heads = HEADS.slice(0, work.count)
  // A low picture shrinks the bunch, so no flower is cut at the top.
  const scale = Math.min(1, (viewHeight - 12) / 104)
  const across = 50 * (1 - scale)
  const down = viewHeight - 8 - 108 * scale
  const tableTop = viewHeight - 14
  const vessel = VESSELS[work.kind] ?? VASE

  return (
    <Svg height="100%" viewBox={`0 0 100 ${viewHeight}`} width="100%">
      <Rect fill={scheme.wall} height={viewHeight} width={100} />
      <Rect fill="#000000" height={14} opacity={0.1} width={100} y={tableTop} />
      <Ellipse
        cx={56}
        cy={viewHeight - 9}
        fill="#000000"
        opacity={0.14}
        rx={24}
        ry={3}
      />
      <G transform={`translate(${across} ${down}) scale(${scale})`}>
        {heads.map(function drawStem(head) {
          return (
            <G key={`stem-${head.x}-${head.y}`}>
              <Path
                d={`M50 98 Q ${(head.x + 50) / 2} 80 ${head.x} ${head.y}`}
                fill="none"
                stroke="#56704e"
                strokeWidth={1.1}
              />
              <Ellipse
                cx={(head.x + 50) / 2}
                cy={(head.y + 84) / 2}
                fill="#6f8a62"
                rx={3}
                ry={8}
                transform={`rotate(${head.x - 50} ${(head.x + 50) / 2} ${(head.y + 84) / 2})`}
              />
            </G>
          )
        })}

        {heads.map(function drawHead(head) {
          return (
            <G
              key={`head-${head.x}-${head.y}`}
              transform={`translate(${head.x} ${head.y}) scale(${head.size / 12})`}
            >
              {turns.map(function drawPetal(turn) {
                return (
                  <Ellipse
                    cx={0}
                    cy={-6.5}
                    fill={scheme.bloom}
                    key={turn}
                    rx={4.6}
                    ry={7}
                    stroke={scheme.light}
                    strokeWidth={0.6}
                    transform={`rotate(${turn})`}
                  />
                )
              })}
              <Circle fill={scheme.light} r={4.8} />
              <Circle fill="#e3a93c" r={2} />
            </G>
          )
        })}

        <Path d={vessel.shape} fill={vessel.color} />
        <Path d={vessel.shade} fill="#000000" opacity={0.1} />
      </G>
    </Svg>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginStart: -8,
    marginEnd: -8,
  },
  board: {
    borderRadius: 12,
  },
  work: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 12,
  },
})
