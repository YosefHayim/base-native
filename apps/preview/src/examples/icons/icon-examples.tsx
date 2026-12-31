import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/icon.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { MovingIconBoard } from './moving-icon-board'

interface SizeCase {
  api: string
  name: string
  side: number
}

interface LineCase {
  api: string
  name: string
  strokeWidth: number
}

interface ToneCase {
  api: string
  color: string
  name: string
}

function showSize({ api, name, side }: SizeCase) {
  return (
    <ExampleCase key={name} api={api} name={name} span="third">
      <View style={styles.iconWell}>
        <Icon name="calendar" width={side} />
      </View>
    </ExampleCase>
  )
}

function showLine({ api, name, strokeWidth }: LineCase) {
  return (
    <ExampleCase key={name} api={api} name={name} span="third">
      <View style={styles.iconWell}>
        <Icon name="bell" strokeWidth={strokeWidth} width={32} />
      </View>
    </ExampleCase>
  )
}

function showTone({ api, color, name }: ToneCase) {
  return (
    <ExampleCase key={name} api={api} name={name} span="third">
      <View style={styles.iconWell}>
        <Icon color={color} name="warning" width={32} />
      </View>
    </ExampleCase>
  )
}

export function IconExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.movingNote} title={copy.movingTitle}>
        <ExampleCase
          codeToCopy={copy.movingSample}
          line={copy.movingLine}
          name={copy.movingName}
          span="full"
        >
          <MovingIconBoard />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_CASES.map(showSize)}
      </ExampleGroup>

      <ExampleGroup note={copy.linesNote} title={copy.linesTitle}>
        {LINE_CASES.map(showLine)}
      </ExampleGroup>

      <ExampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_CASES.map(showTone)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  iconWell: {
    width: '100%',
    minHeight: design.controlHeightLarge,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

const SIZE_CASES: readonly SizeCase[] = [
  { api: copy.smallApi, name: copy.small, side: 16 },
  { api: copy.mediumApi, name: copy.medium, side: 24 },
  { api: copy.largeApi, name: copy.large, side: 32 },
]

const LINE_CASES: readonly LineCase[] = [
  { api: copy.regularApi, name: copy.regular, strokeWidth: 1.5 },
  { api: copy.strongApi, name: copy.strong, strokeWidth: 2 },
  { api: copy.heavyApi, name: copy.heavy, strokeWidth: 2.5 },
]

const TONE_CASES: readonly ToneCase[] = [
  { api: copy.foregroundApi, color: 'foreground', name: copy.foreground },
  { api: copy.mutedApi, color: 'mutedForeground', name: copy.muted },
  { api: copy.destructiveApi, color: 'destructive', name: copy.destructive },
]
