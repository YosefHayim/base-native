import { design } from 'base-native/design'
import { Icon } from 'base-native/icon'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/icon.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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
    <SampleCase key={name} api={api} name={name} span="third">
      <View style={looks.iconWell}>
        <Icon name="calendar" width={side} />
      </View>
    </SampleCase>
  )
}

function showLine({ api, name, strokeWidth }: LineCase) {
  return (
    <SampleCase key={name} api={api} name={name} span="third">
      <View style={looks.iconWell}>
        <Icon name="bell" strokeWidth={strokeWidth} width={32} />
      </View>
    </SampleCase>
  )
}

function showTone({ api, color, name }: ToneCase) {
  return (
    <SampleCase key={name} api={api} name={name} span="third">
      <View style={looks.iconWell}>
        <Icon color={color} name="warning" width={32} />
      </View>
    </SampleCase>
  )
}

export function IconPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_CASES.map(showSize)}
      </SampleGroup>

      <SampleGroup note={copy.linesNote} title={copy.linesTitle}>
        {LINE_CASES.map(showLine)}
      </SampleGroup>

      <SampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_CASES.map(showTone)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
