import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { ThumbMenu } from 'base-native/thumb-menu'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import copy from '@/copy/thumb-menu.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type PictureId = 'tram' | 'river' | 'tiles' | 'hills' | 'night' | 'table'

const ALL_PICTURES: PictureId[] = [
  'tram',
  'river',
  'tiles',
  'hills',
  'night',
  'table',
]

// The pictures are drawings with their own colors, the same in light and dark.
const SCENES = {
  tram: {
    sky: '#f3d9b1',
    shapes: [
      { path: 'M0 78H100V100H0Z', color: '#8c7a6b' },
      { path: 'M22 36Q50 28 78 36V76H22Z', color: '#e2a93b' },
      { path: 'M28 42H45V56H28ZM55 42H72V56H55Z', color: '#4a4038' },
      { path: 'M30 76h10v7H30ZM60 76h10v7H60Z', color: '#2f2925' },
    ],
  },
  river: {
    sky: '#f0b7a0',
    shapes: [
      { path: 'M0 58Q30 46 55 56T100 52V64H0Z', color: '#8a5f73' },
      { path: 'M0 62H100V100H0Z', color: '#4f6d8a' },
      { path: 'M58 70h26v2H58ZM64 78h16v2H64Z', color: '#f7d9b8' },
    ],
  },
  tiles: {
    sky: '#eef1f4',
    shapes: [
      {
        path: 'M25 5L45 25L25 45L5 25ZM75 55L95 75L75 95L55 75Z',
        color: '#2d5d9f',
      },
      {
        path: 'M75 5L95 25L75 45L55 25ZM25 55L45 75L25 95L5 75Z',
        color: '#7fa3d1',
      },
      { path: 'M50 36L64 50L50 64L36 50Z', color: '#1d3f70' },
    ],
  },
  hills: {
    sky: '#cfe0df',
    shapes: [
      { path: 'M0 66Q28 28 62 62T100 54V100H0Z', color: '#7c9a82' },
      { path: 'M0 82Q42 50 100 84V100H0Z', color: '#46664f' },
      { path: 'M58 46h12v12H58ZM60 40l4 6h-8Z', color: '#d9764f' },
    ],
  },
  night: {
    sky: '#232a45',
    shapes: [
      {
        path: 'M0 100V60L18 48L36 60V100ZM36 100V52H62V100ZM62 100V64L80 54L100 66V100Z',
        color: '#10142a',
      },
      {
        path: 'M10 68h6v8h-6ZM44 62h6v8h-6ZM44 80h6v8h-6ZM76 72h6v8h-6Z',
        color: '#f2c46b',
      },
    ],
  },
  table: {
    sky: '#b9674a',
    shapes: [
      { path: 'M50 18a32 32 0 1 0 .1 0Z', color: '#f4ece0' },
      { path: 'M50 32a18 18 0 1 0 .1 0Z', color: '#e6d9c4' },
      { path: 'M40 48q10-12 22 0q-10 12-22 0Z', color: '#5f7f4c' },
      { path: 'M9 20h3v60H9ZM88 20h3v60h-3Z', color: '#ddd3c4' },
    ],
  },
}

const ACTIONS = [
  {
    id: 'keep',
    label: copy.keep,
    icon: 'M6 4h12v17l-6-4-6 4Z',
  },
  {
    id: 'share',
    label: copy.share,
    icon: 'M12 15V3m0 0L8 7m4-4 4 4M6 11H5v10h14V11h-1',
  },
  {
    id: 'move',
    label: copy.move,
    icon: 'M4 12h15m0 0-6-6m6 6-6 6',
  },
  {
    id: 'delete',
    label: copy.delete,
    icon: 'M4 7h16M10 7V4h4v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
    destructive: true,
  },
]

export function ThumbMenuShowcase() {
  const [pictures, setPictures] = useState(ALL_PICTURES)
  const [keptPictures, setKeptPictures] = useState<PictureId[]>([])
  const [news, setNews] = useState(copy.showcaseHint)

  function runAction(picture: PictureId, action: string) {
    const name = copy[picture]
    const others = pictures.filter(function isAnotherPicture(shown) {
      return shown != picture
    })

    if (action == 'keep') {
      setKeptPictures([...keptPictures, picture])
      setNews(`${copy.kept} ${name}`)
    }

    if (action == 'share') {
      setNews(`${copy.shared} ${name}`)
    }

    if (action == 'move') {
      setPictures([picture, ...others])
      setNews(`${copy.moved} ${name}`)
    }

    if (action == 'delete') {
      setPictures(others)
      setNews(`${copy.deleted} ${name}`)
    }
  }

  function restore() {
    setPictures(ALL_PICTURES)
    setKeptPictures([])
    setNews(copy.showcaseHint)
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.grid}>
        {pictures.map(function showPicture(picture) {
          return (
            <ThumbMenu
              actions={ACTIONS}
              key={picture}
              label={copy[picture]}
              onAction={function runOnPicture(action) {
                runAction(picture, action)
              }}
              style={looks.cell}
            >
              <Picture
                isKept={keptPictures.includes(picture)}
                picture={picture}
              />
            </ThumbMenu>
          )
        })}

        {pictures.length == 0 && (
          <Text style={looks.news}>{copy.showcaseEmpty}</Text>
        )}
      </View>

      <Text accessibilityLiveRegion="polite" style={looks.news}>
        {news}
      </Text>

      <View style={looks.restore}>
        {(pictures != ALL_PICTURES || keptPictures.length > 0) && (
          <Button
            entrance="none"
            label={copy.showcaseRestore}
            onPress={restore}
            size="sm"
            variant="outline"
          />
        )}
      </View>
    </ShowcaseSheet>
  )
}

interface PictureProps {
  picture: PictureId
  isKept: boolean
}

function Picture({ picture, isKept }: PictureProps) {
  const scene = SCENES[picture]

  return (
    <View style={looks.picture}>
      <Svg height="100%" viewBox="0 0 100 100" width="100%">
        <Rect fill={scene.sky} height={100} width={100} />

        {picture != 'tiles' && picture != 'table' && (
          <Circle cx={74} cy={22} fill="#fbf1d9" r={9} />
        )}

        {scene.shapes.map(function drawShape(shape) {
          return <Path d={shape.path} fill={shape.color} key={shape.path} />
        })}

        {isKept && (
          <Path d="M10 0h18v28l-9-7-9 7Z" fill="#ffffff" stroke="#00000033" />
        )}
      </Svg>
    </View>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    minHeight: 184,
    alignContent: 'flex-start',
  },
  cell: {
    width: '30%',
    flexGrow: 0,
  },
  picture: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  restore: {
    minHeight: 32,
  },
  news: {
    color: design.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
  },
})
