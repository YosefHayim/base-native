import { StyleSheet, View } from 'react-native'
import {
  Flag,
  type FlagShape,
  type FlagSize,
  listFlagCodes,
} from 'touchmade/flag'
import copy from '@/copy/flag.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const FLAG_EXAMPLE_SIDE = 40
const RECTANGLE_EXAMPLE_WIDTH = 60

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
    <ExampleCase key={tile.id} api={tile.api} name={tile.name} span="third">
      <Flag
        code={tile.code}
        entrance="none"
        height={FLAG_EXAMPLE_SIDE}
        shape={tile.shape}
        width={tile.width}
      />
    </ExampleCase>
  )
}

function showSizeTile(tile: SizeTile) {
  return (
    <ExampleCase key={tile.id} api={tile.api} name={tile.name} span="quarter">
      <Flag code="IL" entrance="none" size={tile.size} />
    </ExampleCase>
  )
}

function showCodeFlag(code: string) {
  return <Flag code={code} entrance="none" key={code} />
}

export function FlagExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.shapesNote} title={copy.shapesTitle}>
        {SHAPE_TILES.map(showShapeTile)}
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_TILES.map(showSizeTile)}
      </ExampleGroup>

      <ExampleGroup note={copy.codesNote} title={copy.codesTitle}>
        <ExampleCase api={copy.codesApi} name={copy.codesName} span="full">
          <View style={styles.codes}>{flagCodes.map(showCodeFlag)}</View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const codeGap = 8

const styles = StyleSheet.create({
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
    width: RECTANGLE_EXAMPLE_WIDTH,
  },
  {
    id: 'israel-square',
    name: copy.israelSquareName,
    api: copy.israelSquareApi,
    code: 'IL',
    shape: 'square',
    width: FLAG_EXAMPLE_SIDE,
  },
  {
    id: 'israel-circle',
    name: copy.israelCircleName,
    api: copy.israelCircleApi,
    code: 'IL',
    shape: 'circle',
    width: FLAG_EXAMPLE_SIDE,
  },
  {
    id: 'united-states-rectangle',
    name: copy.unitedStatesRectangleName,
    api: copy.unitedStatesRectangleApi,
    code: 'US',
    shape: 'rectangle',
    width: RECTANGLE_EXAMPLE_WIDTH,
  },
  {
    id: 'united-states-square',
    name: copy.unitedStatesSquareName,
    api: copy.unitedStatesSquareApi,
    code: 'US',
    shape: 'square',
    width: FLAG_EXAMPLE_SIDE,
  },
  {
    id: 'united-states-circle',
    name: copy.unitedStatesCircleName,
    api: copy.unitedStatesCircleApi,
    code: 'US',
    shape: 'circle',
    width: FLAG_EXAMPLE_SIDE,
  },
  {
    id: 'japan-rectangle',
    name: copy.japanRectangleName,
    api: copy.japanRectangleApi,
    code: 'JP',
    shape: 'rectangle',
    width: RECTANGLE_EXAMPLE_WIDTH,
  },
  {
    id: 'japan-square',
    name: copy.japanSquareName,
    api: copy.japanSquareApi,
    code: 'JP',
    shape: 'square',
    width: FLAG_EXAMPLE_SIDE,
  },
  {
    id: 'japan-circle',
    name: copy.japanCircleName,
    api: copy.japanCircleApi,
    code: 'JP',
    shape: 'circle',
    width: FLAG_EXAMPLE_SIDE,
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
