import {
  Flag,
  type FlagShape,
  type FlagSize,
  listFlagCodes,
} from 'base-native/flag'

import { StyleSheet, View } from 'react-native'
import copy from '@/copy/flag.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const FLAG_SAMPLE_SIDE = 40
const RECTANGLE_SAMPLE_WIDTH = 60

const flagCodes = listFlagCodes()

interface ShapeTile {
  id: string
  name: string
  api: string
  code: string
  shape: FlagShape
  width: number
}

interface SizeTile {
  id: string
  name: string
  api: string
  size: FlagSize
}

function showShapeTile(tile: ShapeTile) {
  return (
    <SampleCase key={tile.id} api={tile.api} name={tile.name} span="third">
      <Flag
        code={tile.code}
        entrance="none"
        height={FLAG_SAMPLE_SIDE}
        shape={tile.shape}
        width={tile.width}
      />
    </SampleCase>
  )
}

function showSizeTile(tile: SizeTile) {
  return (
    <SampleCase key={tile.id} api={tile.api} name={tile.name} span="quarter">
      <Flag code="IL" entrance="none" size={tile.size} />
    </SampleCase>
  )
}

function showCodeFlag(code: string) {
  return <Flag code={code} entrance="none" key={code} />
}

export function FlagPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.shapesNote} title={copy.shapesTitle}>
        {SHAPE_TILES.map(showShapeTile)}
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_TILES.map(showSizeTile)}
      </SampleGroup>

      <SampleGroup note={copy.codesNote} title={copy.codesTitle}>
        <SampleCase api={copy.codesApi} name={copy.codesName} span="full">
          <View style={looks.codes}>{flagCodes.map(showCodeFlag)}</View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const codeGap = 8

const looks = StyleSheet.create({
  codes: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: codeGap,
    width: '100%',
  },
})

const SHAPE_TILES: readonly ShapeTile[] = [
  {
    id: 'israel-rectangle',
    name: copy.israelRectangleName,
    api: copy.israelRectangleApi,
    code: 'IL',
    shape: 'rectangle',
    width: RECTANGLE_SAMPLE_WIDTH,
  },
  {
    id: 'israel-square',
    name: copy.israelSquareName,
    api: copy.israelSquareApi,
    code: 'IL',
    shape: 'square',
    width: FLAG_SAMPLE_SIDE,
  },
  {
    id: 'israel-circle',
    name: copy.israelCircleName,
    api: copy.israelCircleApi,
    code: 'IL',
    shape: 'circle',
    width: FLAG_SAMPLE_SIDE,
  },
  {
    id: 'united-states-rectangle',
    name: copy.unitedStatesRectangleName,
    api: copy.unitedStatesRectangleApi,
    code: 'US',
    shape: 'rectangle',
    width: RECTANGLE_SAMPLE_WIDTH,
  },
  {
    id: 'united-states-square',
    name: copy.unitedStatesSquareName,
    api: copy.unitedStatesSquareApi,
    code: 'US',
    shape: 'square',
    width: FLAG_SAMPLE_SIDE,
  },
  {
    id: 'united-states-circle',
    name: copy.unitedStatesCircleName,
    api: copy.unitedStatesCircleApi,
    code: 'US',
    shape: 'circle',
    width: FLAG_SAMPLE_SIDE,
  },
  {
    id: 'japan-rectangle',
    name: copy.japanRectangleName,
    api: copy.japanRectangleApi,
    code: 'JP',
    shape: 'rectangle',
    width: RECTANGLE_SAMPLE_WIDTH,
  },
  {
    id: 'japan-square',
    name: copy.japanSquareName,
    api: copy.japanSquareApi,
    code: 'JP',
    shape: 'square',
    width: FLAG_SAMPLE_SIDE,
  },
  {
    id: 'japan-circle',
    name: copy.japanCircleName,
    api: copy.japanCircleApi,
    code: 'JP',
    shape: 'circle',
    width: FLAG_SAMPLE_SIDE,
  },
]

const SIZE_TILES: readonly SizeTile[] = [
  {
    id: 's',
    name: copy.small,
    api: copy.smallApi,
    size: 'sm',
  },
  {
    id: 'm',
    name: copy.medium,
    api: copy.mediumApi,
    size: 'md',
  },
  {
    id: 'l',
    name: copy.large,
    api: copy.largeApi,
    size: 'lg',
  },
  {
    id: 'xl',
    name: copy.extraLarge,
    api: copy.extraLargeApi,
    size: 'xl',
  },
]
